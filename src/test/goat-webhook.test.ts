import { describe, expect, it, vi } from "vitest";
import { handleGoatSubscriptionEvent, mapGoatPlan, mapGoatStatus, parseGoatEvent, selectGoatWebhookKey, verifyStripeSignature, type GoatDeps, type GoatRow, type StripeSub } from "../../api/_lib/goat-subscriptions";

const sub = (over: Partial<StripeSub> = {}): StripeSub => ({ id: "sub_1", customer: "cus_1", status: "active", current_period_end: 1893456000, items: { data: [{ price: { recurring: { interval: "month" } } }] }, ...over });
function deps(over: Partial<GoatDeps> = {}): { deps: GoatDeps; rows: GoatRow[] } {
  const rows: GoatRow[] = [];
  return { rows, deps: {
    stripeGet: vi.fn(async (_k: string, path: string) => path.startsWith("subscriptions/") ? sub() : path.startsWith("customers/") ? { id: "cus_1", email: "fan@example.com" } : path.startsWith("checkout/") ? { subscription: "sub_1", customer: "cus_1", client_reference_id: "not-a-uuid", customer_details: { email: "fan@example.com" } } : { customer: "cus_1", parent: { subscription_details: { subscription: "sub_1" } } }),
    findUserBySubOrCustomer: vi.fn(async () => null),
    findUserByEmail: vi.fn(async () => "user-1"),
    upsert: vi.fn(async (r: GoatRow) => { rows.push(r); }),
    ...over,
  } };
}
async function sign(body: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`));
  return `t=${t},v1=${[...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

describe("signature + key isolation", () => {
  it("verifies valid, rejects stale/forged", async () => {
    const body = "{}";
    expect(await verifyStripeSignature(body, await sign(body, "whsec_live"), "whsec_live")).toBe(true);
    expect(await verifyStripeSignature(body, await sign(body, "whsec_live", Math.floor(Date.now() / 1000) - 3600), "whsec_live")).toBe(false);
    expect(await verifyStripeSignature(body, await sign(body, "other"), "whsec_live")).toBe(false);
  });
  it("test event selects test key only", async () => {
    const body = "{}";
    const env = { STRIPE_GOAT_WEBHOOK_SECRET: "whsec_live", STRIPE_LIVE_API_KEY: "sk_live", STRIPE_GOAT_WEBHOOK_TEST_SECRET: "whsec_test", STRIPE_TEST_API_KEY: "sk_test" };
    expect(await selectGoatWebhookKey(body, await sign(body, "whsec_test"), verifyStripeSignature, env)).toEqual({ key: "sk_test", mode: "test" });
    expect(await selectGoatWebhookKey(body, await sign(body, "whsec_live"), verifyStripeSignature, env)).toEqual({ key: "sk_live", mode: "live" });
    expect(await selectGoatWebhookKey(body, await sign(body, "nope"), verifyStripeSignature, env)).toBeNull();
  });
});

describe("mapping", () => {
  it("plan from interval only, status allowlist", () => {
    expect(mapGoatPlan(sub())).toBe("monthly");
    expect(mapGoatPlan(sub({ items: { data: [{ price: { recurring: { interval: "year" } } }] } }))).toBe("yearly");
    expect(mapGoatPlan(sub({ items: { data: [] } }))).toBeNull();
    expect(mapGoatStatus("incomplete_expired")).toBe("canceled");
    expect(mapGoatStatus("paused")).toBeNull();
    expect(parseGoatEvent({ id: "evt_1", type: "x", data: { object: { id: "sub_1" } } })).not.toBeNull();
    expect(parseGoatEvent({ id: "nope" })).toBeNull();
  });
});

describe("events", () => {
  it("checkout falls back to email user resolution", async () => {
    const { deps: d, rows } = deps();
    expect(await handleGoatSubscriptionEvent({ id: "evt_1", type: "checkout.session.completed", data: { object: { id: "cs_1" } } }, "sk_test", d)).toBe("handled");
    expect(rows[0]).toMatchObject({ user_id: "user-1", plan: "monthly", status: "active" });
  });
  it("deleted forces canceled, payment_failed forces past_due", async () => {
    const a = deps();
    await handleGoatSubscriptionEvent({ id: "evt_2", type: "customer.subscription.deleted", data: { object: { id: "sub_1" } } }, "k", a.deps);
    expect(a.rows[0].status).toBe("canceled");
    const b = deps();
    await handleGoatSubscriptionEvent({ id: "evt_3", type: "invoice.payment_failed", data: { object: { id: "in_1" } } }, "k", b.deps);
    expect(b.rows[0].status).toBe("past_due");
  });
  it("unknown event ignored, no write", async () => {
    const { deps: d, rows } = deps();
    expect(await handleGoatSubscriptionEvent({ id: "evt_4", type: "charge.succeeded", data: { object: { id: "ch_1" } } }, "k", d)).toBe("ignored");
    expect(rows).toHaveLength(0);
  });
});
