// Public POST /api/stripe-goat-subscriptions — GoatDebate's own Stripe
// subscription webhook (Vercel serverless function; this SPA has no
// TanStack server routes). Bypasses browser auth; trust comes from the
// Stripe signature + fresh Stripe re-reads in _lib/goat-subscriptions.
// Secrets (project settings, never committed): STRIPE_GOAT_WEBHOOK_SECRET,
// STRIPE_LIVE_API_KEY, optionally STRIPE_GOAT_WEBHOOK_TEST_SECRET,
// STRIPE_TEST_API_KEY, plus SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
// (server-side admin client for public.subscriptions).
import { createClient } from "@supabase/supabase-js";
import { handleGoatSubscriptionEvent, parseGoatEvent, selectGoatWebhookKey, verifyStripeSignature, type GoatDeps, type GoatRow } from "./_lib/goat-subscriptions.js";

export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  const selected = await selectGoatWebhookKey(body, request.headers.get("stripe-signature"), verifyStripeSignature, process.env);
  if (!selected) {
    const anySecret = process.env["STRIPE_GOAT_WEBHOOK_SECRET"] || process.env["STRIPE_GOAT_WEBHOOK_TEST_SECRET"];
    if (!anySecret) return new Response("Subscription notifications unavailable", { status: 503 });
    return new Response("Invalid signature", { status: 400 });
  }
  let event;
  try { event = parseGoatEvent(JSON.parse(body)); } catch { event = null; }
  if (!event) return new Response("Invalid event", { status: 400 });
  try {
    await handleGoatSubscriptionEvent(event, selected.key, liveDeps());
    return Response.json({ received: true });
  } catch (error) {
    console.error("GOAT subscription notification deferred", event.id, error instanceof Error ? error.message : "unknown");
    return new Response("Please retry notification", { status: 503, headers: { "Retry-After": "60" } });
  }
}

function liveDeps(): GoatDeps {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) throw new Error("Billing temporarily unavailable");
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  return {
    stripeGet: async (key, path) => {
      const res = await fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${key}` } });
      if (!res.ok) throw new Error("Billing temporarily unavailable");
      return res.json();
    },
    findUserBySubOrCustomer: async (subscriptionId, customerId) => {
      for (const [column, value] of [["stripe_subscription_id", subscriptionId], ["stripe_customer_id", customerId]] as const) {
        if (!value) continue;
        const { data, error } = await admin.from("subscriptions").select("user_id").eq(column, value).maybeSingle();
        if (error) throw new Error("Billing temporarily unavailable");
        if (data) return (data as { user_id: string }).user_id;
      }
      return null;
    },
    findUserByEmail: async (email) => {
      const { data, error } = await (admin.auth.admin as unknown as { getUserByEmail: (e: string) => Promise<{ data: { user: { id: string } | null }; error: unknown }> }).getUserByEmail(email);
      return !error && data.user ? data.user.id : null;
    },
    upsert: async (row: GoatRow) => {
      const { error } = await admin.from("subscriptions").upsert(row, { onConflict: "user_id" });
      if (error) throw new Error("Billing temporarily unavailable");
    },
  };
}
