// GoatDebate-owned Stripe subscription webhook logic.
// Mirrors the main-site handler (mimstudiospro.com
// src/routes/api/public/stripe-goat-subscriptions.ts +
// src/lib/goat-subscriptions.server.ts): signature first, every object
// re-read fresh from Stripe with the matched live/test key, writes only
// through the server-side Supabase admin client. No table changes here.

export type GoatPlan = "monthly" | "yearly";
export type GoatStatus = "active" | "past_due" | "canceled" | "incomplete" | "trialing" | "unpaid";
export interface GoatRow { user_id: string; stripe_customer_id: string; stripe_subscription_id: string; plan: GoatPlan; status: GoatStatus; current_period_end: string | null; }
export interface StripeSub { id: string; customer: string; status: string; current_period_end?: number | null; items?: { data: Array<{ price: { recurring?: { interval: string } | null } }> }; }
export interface GoatEvent { id: string; type: string; data: { object: { id: string } & Record<string, unknown> }; }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function verifyStripeSignature(body: string, header: string | null, secret: string, now = Date.now()): Promise<boolean> {
  if (!header) return false;
  const parts = header.split(",").map((p) => p.split("="));
  const timestamp = parts.find(([k]) => k === "t")?.[1];
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const data = new TextEncoder().encode(`${timestamp}.${body}`);
  for (const [name, value] of parts) {
    if (name !== "v1" || !value || !/^[a-f0-9]{64}$/.test(value)) continue;
    const bytes = Uint8Array.from(value.match(/../g) ?? [], (h) => parseInt(h, 16));
    if (await crypto.subtle.verify("HMAC", key, bytes, data)) return true;
  }
  return false;
}

export async function selectGoatWebhookKey(body: string, signature: string | null, verify: typeof verifyStripeSignature, env: Record<string, string | undefined>): Promise<{ key: string; mode: "live" | "test" } | null> {
  const liveSecret = env["STRIPE_GOAT_WEBHOOK_SECRET"], liveKey = env["STRIPE_LIVE_API_KEY"];
  if (liveSecret && liveKey && (await verify(body, signature, liveSecret))) return { key: liveKey, mode: "live" };
  const testSecret = env["STRIPE_GOAT_WEBHOOK_TEST_SECRET"], testKey = env["STRIPE_TEST_API_KEY"];
  if (testSecret && testKey && (await verify(body, signature, testSecret))) return { key: testKey, mode: "test" };
  return null;
}

export function mapGoatPlan(sub: StripeSub): GoatPlan | null {
  const interval = sub.items?.data[0]?.price.recurring?.interval ?? null;
  return interval === "month" ? "monthly" : interval === "year" ? "yearly" : null;
}
export function mapGoatStatus(status: string): GoatStatus | null {
  if (["active", "past_due", "canceled", "incomplete", "trialing", "unpaid"].includes(status)) return status as GoatStatus;
  return status === "incomplete_expired" ? "canceled" : null;
}
export function parseGoatEvent(raw: unknown): GoatEvent | null {
  const e = raw as GoatEvent;
  if (!e || typeof e.id !== "string" || !/^evt_/.test(e.id) || typeof e.type !== "string" || typeof e.data?.object?.id !== "string") return null;
  return e;
}

export interface GoatDeps {
  stripeGet: (key: string, path: string) => Promise<unknown>;
  findUserBySubOrCustomer: (subscriptionId: string, customerId: string) => Promise<string | null>;
  findUserByEmail: (email: string) => Promise<string | null>;
  upsert: (row: GoatRow) => Promise<void>;
}

function row(userId: string, sub: StripeSub, statusOverride?: GoatStatus): GoatRow | null {
  const plan = mapGoatPlan(sub), status = statusOverride ?? mapGoatStatus(sub.status);
  if (!plan || !status || typeof sub.customer !== "string") return null;
  return { user_id: userId, stripe_customer_id: sub.customer, stripe_subscription_id: sub.id, plan, status, current_period_end: typeof sub.current_period_end === "number" ? new Date(sub.current_period_end * 1000).toISOString() : null };
}
async function readSub(deps: GoatDeps, key: string, id: string): Promise<StripeSub> {
  const sub = (await deps.stripeGet(key, `subscriptions/${encodeURIComponent(id)}`)) as StripeSub;
  if (!sub?.id || typeof sub.customer !== "string") throw new Error("Billing temporarily unavailable");
  return sub;
}
async function userByCustomerEmail(deps: GoatDeps, key: string, customerId: string): Promise<string | null> {
  const customer = (await deps.stripeGet(key, `customers/${encodeURIComponent(customerId)}`)) as { email?: string | null };
  return customer?.email ? deps.findUserByEmail(customer.email) : null;
}
async function resolveUser(deps: GoatDeps, key: string, sub: StripeSub): Promise<string | null> {
  return (await deps.findUserBySubOrCustomer(sub.id, sub.customer)) ?? (await userByCustomerEmail(deps, key, sub.customer));
}

export async function handleGoatSubscriptionEvent(event: GoatEvent, key: string, deps: GoatDeps): Promise<"handled" | "ignored"> {
  const objectId = event.data.object.id;
  if (event.type === "checkout.session.completed") {
    const session = (await deps.stripeGet(key, `checkout/sessions/${encodeURIComponent(objectId)}`)) as { subscription?: string | null; customer?: string | null; client_reference_id?: string | null; customer_details?: { email?: string | null } | null };
    if (!session.subscription || !session.customer) return "ignored";
    let userId: string | null = null;
    if (session.client_reference_id && UUID_RE.test(session.client_reference_id)) userId = session.client_reference_id;
    else if (session.customer_details?.email) userId = await deps.findUserByEmail(session.customer_details.email);
    if (!userId) return "ignored";
    const r = row(userId, await readSub(deps, key, session.subscription));
    if (!r) return "ignored";
    await deps.upsert(r); return "handled";
  }
  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    const sub = await readSub(deps, key, objectId);
    const userId = await resolveUser(deps, key, sub);
    const r = userId ? row(userId, sub) : null;
    if (!r) return "ignored";
    await deps.upsert(r); return "handled";
  }
  if (event.type === "customer.subscription.deleted") {
    let sub: StripeSub;
    try { sub = await readSub(deps, key, objectId); }
    catch { sub = event.data.object as unknown as StripeSub; if (!sub?.id || typeof sub.customer !== "string") return "ignored"; }
    const userId = await resolveUser(deps, key, sub);
    const r = userId ? row(userId, sub, "canceled") : null;
    if (!r) return "ignored";
    await deps.upsert(r); return "handled";
  }
  if (event.type === "invoice.payment_succeeded" || event.type === "invoice.payment_failed") {
    const invoice = (await deps.stripeGet(key, `invoices/${encodeURIComponent(objectId)}`)) as { customer?: string | null; subscription?: string | null; parent?: { subscription_details?: { subscription?: string | { id: string } | null } | null } | null };
    const raw = invoice.subscription ?? invoice.parent?.subscription_details?.subscription ?? null;
    const subscriptionId = typeof raw === "string" ? raw : raw?.id ?? null;
    if (!subscriptionId) return "ignored";
    const sub = await readSub(deps, key, subscriptionId);
    const userId = (await deps.findUserBySubOrCustomer(sub.id, invoice.customer ?? sub.customer)) ?? (await userByCustomerEmail(deps, key, sub.customer));
    const r = userId ? row(userId, sub, event.type === "invoice.payment_failed" ? "past_due" : undefined) : null;
    if (!r) return "ignored";
    await deps.upsert(r); return "handled";
  }
  return "ignored";
}
