# GOAT Debate

Settle it. Vote for your GOAT.

A mobile-first voting app: 22 debates (the 10 launch debates plus 12
more — Phelps vs Bolt, Gretzky vs Orr, Ruth vs Aaron, Biles vs
Comaneci, Djokovic vs Nadal, Jackson vs Prince, Mayweather vs
Pacquiao, Verstappen vs Senna, Curry vs Magic, Kobe vs LeBron, Wilt vs
Russell, Taurasi vs Bird). One vote per browser per debate — change
your mind anytime. Live results, percentages, and a share link per
debate.

Voting is free for everyone. Commenting takes a $1/month subscription
($10/year) via Stripe Payment Links; the GOAT of Criteria is a monthly
subscriber contest with a different theme every month, plus all-time
and per-debate boards. English only.

## Stack

Vite + React 19 + TypeScript + Tailwind v4 (plain Vite SPA, hash routing).
Votes live in Supabase (Lovable Cloud) via the `cast_vote` RPC.

## Run

```sh
npm install
npm run dev
```

## Database

Apply `supabase/schema.sql` once in the Lovable Cloud SQL editor. It creates
`debates`, `contenders`, `votes`, the RLS policies, the `cast_vote` RPC
(SECURITY DEFINER, `SET search_path = ''`), and seeds the 22 debates.
The amp-up SQL lives in `supabase/add-amp-up.sql` (monthly contest
multipliers, all-time / per-debate / my-rank boards, subscription-gated
comments), with `supabase/add-debates-11-to-22.sql` and
`supabase/add-articles-amp-up.sql` for the new debates and articles —
run all three once in the main project's SQL editor.

## Configure

Copy `.env.example` to `.env` and fill in the Lovable Cloud values:

```sh
VITE_SUPABASE_URL=https://your-project.lovable.cloud
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

Without them the app still runs and shows the debates, with voting disabled
and a plain line saying voting opens once the database is connected.

## Test

```sh
npm test
```
