-- ============ GOAT Debate — SECURITY DEFINER function hardening ============
--
-- Re-asserts the linter-compliant state for the three voting RPCs:
--   cast_vote, get_vote_counts, get_my_votes
--
-- What this does, per function:
--   1. Pins search_path to '' (empty). The repo's established convention
--      (schema.sql, migrate-to-main-project.sql, add-amp-up.sql) — the
--      strictest value, and linter-compliant. Hiram's plan says
--      "SET search_path = public"; '' is already in place everywhere and
--      is stronger than 'public', so this file keeps '' rather than
--      weakening the pin. If 'public' is ever wanted literally, change
--      the '' below to 'public' — but do not do that without also
--      updating the repo SQL files and the schema tests, which assert ''.
--   2. REVOKE ALL ... FROM public, anon, then GRANT EXECUTE ... TO anon,
--      authenticated. That removes the PUBLIC pseudo-role execute grant
--      the linter flags, and re-grants it only to the two roles the app
--      actually uses. (Matches the repo's existing REVOKE/GRANT lines.)
--
-- Run ONCE in the MAIN mimstudiospro project (freqksgnswajwhfbubec) — the
-- live DB. Idempotent: safe to run again. Do NOT run on the retiring
-- GOAT project (kawpqwfucxubjtpsgfcq).
--
-- Note on cast_vote: the live signature is the 4-argument one
-- (uuid, uuid, text, uuid) from schema.sql section 6f, which dropped
-- the 3-argument version. The 3-argument form is already gone, so
-- there is no guard for it here (an "ALTER FUNCTION IF EXISTS ... SET"
-- line was removed — the Lovable SQL editor rejects it with a syntax
-- error).
--
-- Verification (run one at a time in the SQL editor):
--   select proname, prosecdef, proconfig from pg_proc
--     join pg_namespace on pg_namespace.oid = pg_proc.pronamespace
--     where pg_namespace.nspname = 'public'
--       and proname in ('cast_vote', 'get_vote_counts', 'get_my_votes');
--     -- expect prosecdef true and proconfig {"search_path="""} on each row
--   select grantee, privilege_type from information_schema.routine_privileges
--     where routine_schema = 'public'
--       and routine_name in ('cast_vote', 'get_vote_counts', 'get_my_votes');
--     -- expect only anon + authenticated with EXECUTE (no PUBLIC row)

-- cast_vote (4-arg, the live signature)
alter function public.cast_vote(uuid, uuid, text, uuid) set search_path = '';
revoke all on function public.cast_vote(uuid, uuid, text, uuid) from public, anon;
grant execute on function public.cast_vote(uuid, uuid, text, uuid) to anon, authenticated;

-- cast_vote (3-arg, superseded — section 6f dropped it; nothing to alter.
-- The IF EXISTS guard was removed: the Lovable SQL editor rejects
-- "ALTER FUNCTION IF EXISTS ... SET" with a syntax error, and the
-- 3-arg form is already gone, so there is nothing for this line to do.)

-- get_vote_counts
alter function public.get_vote_counts() set search_path = '';
revoke all on function public.get_vote_counts() from public, anon;
grant execute on function public.get_vote_counts() to anon, authenticated;

-- get_my_votes
alter function public.get_my_votes(text) set search_path = '';
revoke all on function public.get_my_votes(text) from public, anon;
grant execute on function public.get_my_votes(text) to anon, authenticated;
