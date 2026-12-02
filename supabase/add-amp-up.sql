-- ================= GOAT Debate — amp-up (section 8) =====================
--
-- Run ONCE in the MAIN mimstudiospro project's SQL editor (Lovable Cloud:
-- Database > Manage > SQL editor). Do NOT run this on the retiring GOAT
-- project. Idempotent: safe to run again (CREATE OR REPLACE, DROP POLICY
-- IF EXISTS).
--
-- What this does:
--   * Monthly contest multipliers (8a): public.goat_contest_multiplier
--     returns 2 for the month's featured sport, 1 otherwise — the SQL
--     twin of contestMultiplierForSport in src/lib/contests.ts. Keep the
--     two in sync.
--   * Monthly scoring with multipliers (8b): goat_month_scores_as_of
--     scores a "YYYY-MM" month as of a cutoff, and goat_month_scores
--     (redefined here, replacing 6j) scores the whole month. Vote,
--     comment, and like points on a debate of the month's featured
--     sport count double. Counts on the board (votes, comments, likes
--     received) stay unmultiplied — only points double.
--   * All-time board (8c): get_leaderboard_all_time ranks subscribers
--     by total points across all months (multipliers applied per event
--     month), so long-time fans have a board that never resets.
--   * Per-debate board (8d): get_debate_leaderboard ranks subscribers
--     by points earned on one debate only, all-time.
--   * Your rank (8e): get_my_rank returns the signed-in fan's points
--     and rank this month, plus their points and rank as of the end of
--     yesterday (UTC) — the Your Rank card's arrow.
--   * Commenting now needs a subscription (8f): the comments insert
--     policy requires an active subscription (goat_is_subscriber), so
--     past_due pauses commenting until the payment succeeds and a
--     lapsed subscription turns it off at period end. Voting and liking
--     are untouched.
--
-- What this does NOT do:
--   * It does NOT seed the 12 new debates — run
--     supabase/add-debates-11-to-22.sql for those.
--   * It does NOT seed the 4 articles — run
--     supabase/add-articles-amp-up.sql for those.
--   * It does NOT create Stripe products, prices, or Payment Links —
--     those already exist (see src/lib/stripe-config.ts).
--   * No email address and no live voter_token may ever appear in it.
--
-- The statements below are mirrored verbatim in supabase/schema.sql and
-- supabase/migrate-to-main-project.sql (section 8) — the repo test
-- asserts the three files' section-8 bodies are identical.
-- Every function pins SET search_path = '' and its body is fully
-- schema-qualified — never relax this.

-- 8a. Monthly contest multiplier ------------------------------------------
-- The month's featured sport scores double; everything else scores 1.
-- Mirrors contestMultiplierForSport in src/lib/contests.ts — keep the
-- two in sync. IMMUTABLE: a pure lookup, no database reads.
create or replace function public.goat_contest_multiplier(_month text, _sport text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when _month in ('2027-02', '2027-09') and _sport = 'American Football' then 2
    when _month = '2027-04' and _sport = 'Tennis' then 2
    when _month = '2027-05' and _sport = 'Formula 1' then 2
    when _month = '2027-07' and _sport = 'Olympics' then 2
    when _month = '2027-08' and _sport = 'Baseball' then 2
    when _month = '2027-11' and _sport = 'Boxing' then 2
    else 1
  end;
$$;

-- No execute grant: only the SECURITY DEFINER scoring functions call
-- this, as the owner. Browsers never call it directly.
revoke all on function public.goat_contest_multiplier(text, text) from public, anon;

-- 8b. Monthly scoring with multipliers (replaces 6j) ----------------------
-- Same rulebook as 6j, plus the month's twist: points earned on a
-- debate of the featured sport count double. The as-of variant scores
-- only events before the cutoff, so get_my_rank can show where a fan
-- stood at the end of yesterday. Mirrors computeStandings in
-- src/lib/criteria.ts — keep the two in sync.
create or replace function public.goat_month_scores_as_of(_month text, _as_of timestamptz)
returns table (
  user_id uuid,
  points bigint,
  votes bigint,
  comments bigint,
  likes_received bigint,
  first_scored_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  with bounds as (
    select ((_month || '-01')::timestamp at time zone 'UTC') as start_day,
           least(((_month || '-01')::date + interval '1 month')::timestamp at time zone 'UTC', _as_of) as end_day
  ),
  vote_points as (
    select v.user_id, count(*)::bigint as debates,
           sum(public.goat_contest_multiplier(_month, v.sport))::bigint as pts,
           min(v.first_at) as first_at
    from (
      select v2.user_id, coalesce(d.sport, '') as sport, min(v2.created_at) as first_at
      from public.votes v2
      left join public.debates d on d.id = v2.debate_id, bounds b
      where v2.user_id is not null
        and v2.created_at >= b.start_day
        and v2.created_at < b.end_day
      group by v2.user_id, v2.debate_id, d.sport
    ) v
    group by v.user_id
  ),
  comment_points as (
    select c.user_id, count(*)::bigint as n,
           sum(2 * public.goat_contest_multiplier(_month, coalesce(d.sport, '')))::bigint as pts,
           min(c.created_at) as first_at
    from public.comments c
    left join public.debates d on d.id = c.debate_id, bounds b
    where c.user_id is not null
      and c.created_at >= b.start_day
      and c.created_at < b.end_day
    group by c.user_id
  ),
  like_points as (
    select c.user_id, count(*)::bigint as n,
           sum(public.goat_contest_multiplier(_month, coalesce(d.sport, '')))::bigint as pts,
           min(l.created_at) as first_at
    from public.comment_likes l
    join public.comments c on c.id = l.comment_id
    left join public.debates d on d.id = c.debate_id, bounds b
    where c.user_id is not null
      and l.created_at >= b.start_day
      and l.created_at < b.end_day
    group by c.user_id
  ),
  scored as (
    select u.user_id,
           coalesce(vp.debates, 0) as debates,
           coalesce(cp.n, 0) as comments,
           coalesce(lp.n, 0) as likes_received,
           (coalesce(vp.pts, 0)
             + coalesce(cp.pts, 0)
             + coalesce(lp.pts, 0)) as points,
           least(
             coalesce(vp.first_at, 'infinity'::timestamptz),
             coalesce(cp.first_at, 'infinity'::timestamptz),
             coalesce(lp.first_at, 'infinity'::timestamptz)
           ) as first_at
    from (
      select user_id from vote_points
      union select user_id from comment_points
      union select user_id from like_points
    ) u
    left join vote_points vp on vp.user_id = u.user_id
    left join comment_points cp on cp.user_id = u.user_id
    left join like_points lp on lp.user_id = u.user_id
  )
  select s.user_id, s.points, s.debates, s.comments, s.likes_received, s.first_at
  from scored s;
$$;

-- No execute grant: only the SECURITY DEFINER board functions call this,
-- as the owner. Browsers never call it directly.
revoke all on function public.goat_month_scores_as_of(text, timestamptz) from public, anon;

-- goat_month_scores is now a thin wrapper over the as-of scorer, so
-- the monthly board and past winners automatically get the multipliers.
-- This CREATE OR REPLACE supersedes the 6j definition; the grants on
-- it are unchanged (no execute grant — board functions only).
create or replace function public.goat_month_scores(_month text)
returns table (
  user_id uuid,
  points bigint,
  votes bigint,
  comments bigint,
  likes_received bigint,
  first_scored_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  select * from public.goat_month_scores_as_of(
    _month,
    (((_month || '-01')::date + interval '1 month')::timestamp at time zone 'UTC')
  );
$$;

revoke all on function public.goat_month_scores(text) from public, anon;

-- 8c. The all-time board — subscribers only -------------------------------
create or replace function public.get_leaderboard_all_time()
returns table (
  user_id uuid,
  display_name text,
  points bigint,
  votes bigint,
  comments bigint,
  likes_received bigint,
  first_scored_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  with vote_points as (
    select v.user_id, count(*)::bigint as debates,
           sum(public.goat_contest_multiplier(to_char(v.first_at, 'YYYY-MM'), v.sport))::bigint as pts,
           min(v.first_at) as first_at
    from (
      select v2.user_id, coalesce(d.sport, '') as sport, min(v2.created_at) as first_at
      from public.votes v2
      left join public.debates d on d.id = v2.debate_id
      where v2.user_id is not null
      group by v2.user_id, v2.debate_id, d.sport
    ) v
    group by v.user_id
  ),
  comment_points as (
    select c.user_id, count(*)::bigint as n,
           sum(2 * public.goat_contest_multiplier(to_char(c.created_at, 'YYYY-MM'), coalesce(d.sport, '')))::bigint as pts,
           min(c.created_at) as first_at
    from public.comments c
    left join public.debates d on d.id = c.debate_id
    where c.user_id is not null
    group by c.user_id
  ),
  like_points as (
    select c.user_id, count(*)::bigint as n,
           sum(public.goat_contest_multiplier(to_char(l.created_at, 'YYYY-MM'), coalesce(d.sport, '')))::bigint as pts,
           min(l.created_at) as first_at
    from public.comment_likes l
    join public.comments c on c.id = l.comment_id
    left join public.debates d on d.id = c.debate_id
    where c.user_id is not null
    group by c.user_id
  ),
  scored as (
    select u.user_id,
           coalesce(vp.debates, 0) as debates,
           coalesce(cp.n, 0) as comments,
           coalesce(lp.n, 0) as likes_received,
           (coalesce(vp.pts, 0)
             + coalesce(cp.pts, 0)
             + coalesce(lp.pts, 0)) as points,
           least(
             coalesce(vp.first_at, 'infinity'::timestamptz),
             coalesce(cp.first_at, 'infinity'::timestamptz),
             coalesce(lp.first_at, 'infinity'::timestamptz)
           ) as first_at
    from (
      select user_id from vote_points
      union select user_id from comment_points
      union select user_id from like_points
    ) u
    left join vote_points vp on vp.user_id = u.user_id
    left join comment_points cp on cp.user_id = u.user_id
    left join like_points lp on lp.user_id = u.user_id
  )
  select s.user_id,
         coalesce(p.display_name, 'Fan') as display_name,
         s.points, s.debates, s.comments, s.likes_received, s.first_at
  from scored s
  left join public.goat_profiles p on p.user_id = s.user_id
  where public.goat_is_subscriber(s.user_id)
  order by s.points desc, s.first_at asc;
$$;

revoke all on function public.get_leaderboard_all_time() from public, anon;
grant execute on function public.get_leaderboard_all_time() to anon, authenticated;

-- 8d. The top fans of one debate — subscribers only -----------------------
create or replace function public.get_debate_leaderboard(_debate uuid)
returns table (
  user_id uuid,
  display_name text,
  points bigint,
  votes bigint,
  comments bigint,
  likes_received bigint,
  first_scored_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  with vote_points as (
    select v.user_id, 1::bigint as debates,
           sum(public.goat_contest_multiplier(to_char(v.first_at, 'YYYY-MM'), v.sport))::bigint as pts,
           min(v.first_at) as first_at
    from (
      select v2.user_id, coalesce(d.sport, '') as sport, min(v2.created_at) as first_at
      from public.votes v2
      left join public.debates d on d.id = v2.debate_id
      where v2.user_id is not null
        and v2.debate_id = _debate
      group by v2.user_id, d.sport
    ) v
    group by v.user_id
  ),
  comment_points as (
    select c.user_id, count(*)::bigint as n,
           sum(2 * public.goat_contest_multiplier(to_char(c.created_at, 'YYYY-MM'), coalesce(d.sport, '')))::bigint as pts,
           min(c.created_at) as first_at
    from public.comments c
    left join public.debates d on d.id = c.debate_id
    where c.user_id is not null
      and c.debate_id = _debate
    group by c.user_id
  ),
  like_points as (
    select c.user_id, count(*)::bigint as n,
           sum(public.goat_contest_multiplier(to_char(l.created_at, 'YYYY-MM'), coalesce(d.sport, '')))::bigint as pts,
           min(l.created_at) as first_at
    from public.comment_likes l
    join public.comments c on c.id = l.comment_id
    left join public.debates d on d.id = c.debate_id
    where c.user_id is not null
      and c.debate_id = _debate
    group by c.user_id
  ),
  scored as (
    select u.user_id,
           coalesce(vp.debates, 0) as debates,
           coalesce(cp.n, 0) as comments,
           coalesce(lp.n, 0) as likes_received,
           (coalesce(vp.pts, 0)
             + coalesce(cp.pts, 0)
             + coalesce(lp.pts, 0)) as points,
           least(
             coalesce(vp.first_at, 'infinity'::timestamptz),
             coalesce(cp.first_at, 'infinity'::timestamptz),
             coalesce(lp.first_at, 'infinity'::timestamptz)
           ) as first_at
    from (
      select user_id from vote_points
      union select user_id from comment_points
      union select user_id from like_points
    ) u
    left join vote_points vp on vp.user_id = u.user_id
    left join comment_points cp on cp.user_id = u.user_id
    left join like_points lp on lp.user_id = u.user_id
  )
  select s.user_id,
         coalesce(p.display_name, 'Fan') as display_name,
         s.points, s.debates, s.comments, s.likes_received, s.first_at
  from scored s
  left join public.goat_profiles p on p.user_id = s.user_id
  where public.goat_is_subscriber(s.user_id)
  order by s.points desc, s.first_at asc;
$$;

revoke all on function public.get_debate_leaderboard(uuid) from public, anon;
grant execute on function public.get_debate_leaderboard(uuid) to anon, authenticated;

-- 8e. The signed-in fan's own rank, now and at the end of yesterday ------
-- Yesterday means the end of yesterday in UTC: the arrow on the Your
-- Rank card moves once a day, not with every vote.
create or replace function public.get_my_rank(_month text)
returns table (
  points bigint,
  rank bigint,
  points_yesterday bigint,
  rank_yesterday bigint
)
language sql
security definer
set search_path = ''
as $$
  with now_scores as (
    select s.user_id, s.points,
           row_number() over (order by s.points desc, s.first_scored_at asc) as rnk
    from public.goat_month_scores(_month) s
    where public.goat_is_subscriber(s.user_id)
  ),
  yesterday_scores as (
    select s.user_id, s.points,
           row_number() over (order by s.points desc, s.first_scored_at asc) as rnk
    from public.goat_month_scores_as_of(
      _month,
      (date_trunc('day', now() at time zone 'UTC') at time zone 'UTC')
    ) s
    where public.goat_is_subscriber(s.user_id)
  )
  select coalesce(n.points, 0), n.rnk, coalesce(y.points, 0), y.rnk
  from (select auth.uid() as user_id) me
  left join now_scores n on n.user_id = me.user_id
  left join yesterday_scores y on y.user_id = me.user_id;
$$;

revoke all on function public.get_my_rank(text) from public, anon;
grant execute on function public.get_my_rank(text) to authenticated;

-- 8f. Commenting needs an active subscription ------------------------------
-- Replaces the 6b policy: the row must belong to the caller AND the
-- caller must be a subscriber (goat_is_subscriber mirrors
-- isActiveSubscription in src/lib/subscriptions.ts). past_due pauses
-- commenting until the payment succeeds; canceled turns it off at the
-- end of the paid period. Voting and liking are untouched.
drop policy if exists "comments_auth_insert" on public.comments;
create policy "comments_auth_insert" on public.comments
  for insert to authenticated
  with check (auth.uid() = user_id and public.goat_is_subscriber(auth.uid()));

-- Verification (run one at a time in the SQL editor):
-- select public.goat_contest_multiplier('2027-02', 'American Football'); -- expect 2
-- select public.goat_contest_multiplier('2027-02', 'Football');          -- expect 1
-- select public.goat_contest_multiplier('2027-04', 'Tennis');            -- expect 2
-- select public.goat_contest_multiplier('2026-12', 'Boxing');            -- expect 1
-- select public.get_leaderboard_all_time(); -- expect 0 rows until a subscriber scores
-- select public.get_my_rank(to_char(now(), 'YYYY-MM')); -- expect one row, all zeros when signed out
-- select policyname from pg_catalog.pg_policies where tablename = 'comments';
--   -- expect: comments_public_read, comments_auth_insert
-- select proname, prosecdef, proconfig from pg_catalog.pg_proc
--   where proname in ('goat_contest_multiplier', 'goat_month_scores_as_of',
--     'goat_month_scores', 'get_leaderboard_all_time', 'get_debate_leaderboard',
--     'get_my_rank');
--   -- expect 6 rows, all prosecdef true, proconfig ["search_path=\"\""]
