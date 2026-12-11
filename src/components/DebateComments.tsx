import { useCallback, useEffect, useRef, useState } from "react";
import { fetchComments, likeComment, postComment, unlikeComment } from "../lib/api";
import { getDisplayName, useSession } from "../lib/auth";
import {
  MAX_AUTHOR_NAME_LENGTH,
  MAX_COMMENT_LENGTH,
  formatCommentDate,
  validateComment,
} from "../lib/comments";
import type { Comment } from "../lib/comments";
import {
  MANAGE_SUBSCRIPTION_URL,
  PLANS,
  fetchMySubscription,
  isActiveSubscription,
  subscribeUrl,
} from "../lib/subscriptions";
import type { Subscription } from "../lib/subscriptions";
import { earnedLocalBadges, localFanStats, recordComment } from "../lib/engagement";
import { shortName } from "../lib/debates";
import { formatVotes } from "../lib/votes";

/**
 * The thread under a debate. Anyone can read it — but posting takes a
 * sign-in AND a $1/month subscription, and so does liking need a
 * sign-in. Voting stays open to everyone, signed in or not. A signed-in
 * fan's comments carry their display name and feed their GOAT of
 * Criteria points (2 per comment, plus 1 per like the comment gets).
 * Liking stays free for signed-in fans.
 *
 * Vote flairs: a comment shows "Voted for X" when the author's vote on
 * this debate is known — from the get_comments RPC's
 * voted_contender_id (once the vote-flair SQL has run), or, for your
 * own comments, from your current vote passed in as myVote.
 */
export default function DebateComments({
  debateId,
  commentsEnabled,
  myVote,
  contenders,
}: {
  debateId: string;
  commentsEnabled: boolean;
  myVote?: string | null;
  contenders?: { id: string; name: string }[];
}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);
  const [likingId, setLikingId] = useState<string | null>(null);

  const { user } = useSession();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [subLoading, setSubLoading] = useState(true);
  const [myBadges] = useState(() => earnedLocalBadges(localFanStats()));

  const loadSeq = useRef(0);
  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    try {
      const rows = await fetchComments(debateId);
      if (seq !== loadSeq.current) return;
      setComments(rows);
      setLoadError(null);
    } catch (e) {
      if (seq !== loadSeq.current) return;
      setLoadError(e instanceof Error ? e.message : "Failed to load comments");
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, [debateId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep the thread fresh while the page is open.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 15_000);
    return () => window.clearInterval(id);
  }, [load]);

  // Prefill the name with the fan's display name — still editable.
  useEffect(() => {
    if (user && !name) setName(getDisplayName(user));
  }, [user, name]);

  // Commenting needs a subscription: check the fan's status so the
  // form can be swapped for the join card. Signed-out fans skip this
  // (fetchMySubscription returns null) and get the sign-in card.
  useEffect(() => {
    let cancelled = false;
    // Reset while the new status loads, so a subscriber signing in
    // never flashes the join card. (Same setState-in-effect pattern
    // the rest of the codebase uses; oxlint warns, it does not fail.)
    setSubLoading(true);
    void fetchMySubscription()
      .then((sub) => {
        if (!cancelled) setSubscription(sub);
      })
      .catch(() => {
        if (!cancelled) setSubscription(null);
      })
      .finally(() => {
        if (!cancelled) setSubLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function submit() {
    if (!commentsEnabled || posting || !user) return;
    const validation = validateComment(body, name);
    if (!validation.ok) {
      setPostError(validation.error);
      return;
    }
    setPosting(true);
    setPostError(null);
    setPosted(false);
    try {
      const wasFirst = comments.length === 0;
      await postComment(debateId, validation.authorName, validation.body, user.id);
      // A successful comment feeds the First Comment / Debate Starter badges.
      recordComment(wasFirst);
      setBody("");
      setPosted(true);
      await load();
    } catch (e) {
      setPostError(e instanceof Error ? e.message : "Your comment did not go through — try again.");
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(comment: Comment) {
    if (!user || likingId) return;
    setLikingId(comment.id);
    try {
      if (comment.liked_by_me) {
        await unlikeComment(comment.id);
      } else {
        await likeComment(comment.id);
      }
      await load();
    } catch {
      // A failed like leaves the old state; the next refresh shows the truth.
    } finally {
      setLikingId(null);
    }
  }

  return (
    <section className="mt-12 border-t border-line pt-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="shrink-0 whitespace-nowrap text-2xl font-black tracking-tight">
          Comments{" "}
          <span className="text-base font-bold text-gold">
            ({formatVotes(comments.length)})
          </span>
        </h2>
        <span className="text-right text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Commenting is $1/month · Be decent
        </span>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-zinc-400">Loading the thread…</p>
      ) : loadError ? (
        <p role="alert" className="py-8 text-center text-sm text-red-300">
          {loadError}
        </p>
      ) : comments.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400">
          No comments yet — say the quiet part out loud.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {comments.map((c) => {
            // Vote flair: the RPC's voted_contender_id when the server
            // knows it; for your own comments, your current vote.
            const votedId = c.voted_contender_id ?? (c.is_mine ? myVote : null) ?? null;
            const votedFor = contenders?.find((ct) => ct.id === votedId) ?? null;
            const isContenderA = contenders?.[0]?.id === votedId;
            return (
            <li key={c.id} className="rounded-2xl border border-line bg-panel p-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-white">
                  {c.author_name}
                  {c.is_mine && (
                    <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
                      You
                    </span>
                  )}
                  {votedFor && (
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black ${
                        isContenderA ? "bg-rival-a" : "bg-rival-b"
                      }`}
                    >
                      Voted for {shortName(votedFor.name)}
                    </span>
                  )}
                  {c.is_mine &&
                    myBadges.map((badge) => (
                      <span
                        key={badge.id}
                        title={badge.name}
                        className="ml-1 rounded-full border border-gold/40 bg-panel-2 px-2 py-0.5 text-[10px] font-bold text-gold"
                      >
                        {badge.mark} {badge.name}
                      </span>
                    ))}
                </span>
                <span className="shrink-0 text-xs text-zinc-500">{formatCommentDate(c.created_at)}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                {c.body}
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  disabled={!user || likingId === c.id}
                  onClick={() => void toggleLike(c)}
                  title={user ? (c.liked_by_me ? "Take your like back" : "Like this take") : "Sign in to like"}
                  aria-pressed={c.liked_by_me}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    c.liked_by_me
                      ? "border-gold bg-gold/10 text-gold"
                      : "border-line bg-panel-2 text-zinc-300 hover:border-gold/60"
                  }`}
                >
                  ♥ {formatVotes(c.like_count)}
                  {c.liked_by_me ? " · Liked" : ""}
                </button>
              </div>
            </li>
            );
          })}
        </ul>
      )}

      {!user ? (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-4 text-center sm:p-5">
          <p className="text-sm font-bold text-zinc-100">Sign in to join the argument</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">
            Commenting takes a $1/month subscription — it also puts you in
            the running for the GOAT of Criteria. Voting stays open to
            everyone, free account or not.
          </p>
          <a
            href="#/signin"
            className="mt-4 inline-block rounded-full bg-gold px-6 py-2.5 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep"
          >
            Sign in — it&apos;s free
          </a>
        </div>
      ) : subLoading ? (
        <p className="mt-8 py-4 text-center text-sm text-zinc-400">
          Checking your subscription…
        </p>
      ) : !isActiveSubscription(subscription) ? (
        <div className="mt-8 rounded-2xl border border-gold/40 bg-panel p-4 text-center sm:p-5">
          {subscription?.status === "past_due" ? (
            <>
              <p className="text-sm font-bold text-zinc-100">
                Your subscription is past due
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">
                Commenting pauses until the payment succeeds — your votes are
                untouched. Update payment in the portal to jump back in.
              </p>
              {MANAGE_SUBSCRIPTION_URL && (
                <a
                  href={MANAGE_SUBSCRIPTION_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block rounded-full bg-gold px-6 py-2.5 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep"
                >
                  Manage subscription
                </a>
              )}
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-zinc-100">
                Join for $1/month to join the debate
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">
                Commenting takes a subscription — voting stays free, and your
                votes are untouched either way.
              </p>
              <div className="mx-auto mt-4 flex max-w-sm flex-col gap-2 sm:flex-row">
                {PLANS.map((plan) => (
                  <a
                    key={plan.id}
                    href={subscribeUrl(plan, user.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-full bg-gold px-6 py-2.5 text-center text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep"
                  >
                    Join — {plan.price} {plan.interval}
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <form
          className="mt-8 rounded-2xl border border-line bg-panel p-4 sm:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label className="block text-xs font-bold uppercase tracking-[0.18em] text-zinc-400" htmlFor="comment-name">
            Name
          </label>
          <input
            id="comment-name"
            type="text"
            value={name}
            maxLength={MAX_AUTHOR_NAME_LENGTH}
            disabled={!commentsEnabled || posting}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            className="mt-2 w-full rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-gold focus:outline-none disabled:opacity-50"
          />

          <label className="mt-4 block text-xs font-bold uppercase tracking-[0.18em] text-zinc-400" htmlFor="comment-body">
            Your take
          </label>
          <textarea
            id="comment-body"
            value={body}
            maxLength={MAX_COMMENT_LENGTH}
            rows={3}
            disabled={!commentsEnabled || posting}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Settle it in the comments…"
            className="mt-2 w-full resize-y rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-gold focus:outline-none disabled:opacity-50"
          />
          <div className="mt-1 text-right text-xs text-zinc-500">
            {body.length}/{MAX_COMMENT_LENGTH}
          </div>

          {postError && (
            <p role="alert" className="mt-3 rounded-xl border border-red-500/50 bg-red-950 px-3 py-2 text-sm text-red-200">
              {postError}
            </p>
          )}
          {posted && !postError && (
            <p className="mt-3 text-sm text-gold">Posted — your take is on the board.</p>
          )}

          <button
            type="submit"
            disabled={!commentsEnabled || posting}
            className="mt-4 w-full rounded-full bg-gold py-3 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-8"
          >
            {posting ? "Posting…" : "Post comment"}
          </button>
          {!commentsEnabled && (
            <p className="mt-3 text-center text-xs text-zinc-500 sm:text-left">
              Comments open once the database is connected.
            </p>
          )}
        </form>
      )}
    </section>
  );
}
