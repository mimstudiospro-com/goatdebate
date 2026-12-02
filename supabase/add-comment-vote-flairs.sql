-- GOAT Debate: comment vote flairs ("Voted for Messi" / "Voted for Ronaldo")
-- ---------------------------------------------------------------------------
-- Extends get_comments so each comment carries the author's vote on that
-- debate (voted_contender_id) — the "Voted for X" flair on the thread.
-- The value is a contender id only: it exposes NO voter token and NO
-- email. An author who has not voted on this debate gets NULL.
-- A fan who voted in several browsers could hold more than one vote row
-- for a debate (votes are keyed by browser token); max() on the text
-- form picks one deterministically (Postgres has no max(uuid), so the
-- uuid is cast to text for the max and back to uuid).
--
-- Run this in the Supabase SQL editor (main project). It is also folded
-- into supabase/schema.sql and supabase/migrate-to-main-project.sql
-- (section 6g) so the repo and the live database agree. The client
-- renders flairs from the RPC field when present, and falls back to
-- your own current vote for your own comments, so it is safe to deploy
-- the client before or after this SQL runs.

-- Drop the existing 1-arg version first: CREATE OR REPLACE cannot change
-- a function's return type, and this version adds voted_contender_id.
drop function if exists public.get_comments(uuid);

create or replace function public.get_comments(_debate uuid)
returns table (
  id uuid,
  debate_id uuid,
  user_id uuid,
  author_name text,
  body text,
  created_at timestamptz,
  is_mine boolean,
  like_count bigint,
  liked_by_me boolean,
  voted_contender_id uuid
)
language sql
security definer
set search_path = ''
as $$
  select
    c.id,
    c.debate_id,
    c.user_id,
    c.author_name,
    c.body,
    c.created_at,
    (c.user_id is not null and c.user_id = auth.uid()) as is_mine,
    count(l.user_id)::bigint as like_count,
    coalesce(bool_or(l.user_id = auth.uid()), false) as liked_by_me,
    max(v.contender_id::text)::uuid as voted_contender_id
  from public.comments c
  left join public.comment_likes l on l.comment_id = c.id
  left join public.votes v on v.user_id = c.user_id and v.debate_id = c.debate_id
  where c.debate_id = _debate
  group by c.id, c.debate_id, c.user_id, c.author_name, c.body, c.created_at
  order by c.created_at desc;
$$;

revoke all on function public.get_comments(uuid) from public, anon;
grant execute on function public.get_comments(uuid) to anon, authenticated;
