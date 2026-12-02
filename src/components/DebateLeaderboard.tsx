import { useEffect, useState } from "react";
import { fetchDebateLeaderboard } from "../lib/api";
import type { LeaderboardEntry } from "../lib/api";
import { formatVotes } from "../lib/votes";

/**
 * The top fans of one debate, on its debate page — points earned on
 * that debate only (votes, comments, and likes on comments there),
 * all-time, subscribers only. Best-effort: while the amp-up SQL has
 * not run, the section says so instead of showing a fake empty board.
 */
export default function DebateLeaderboard({ debateId }: { debateId: string }) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [notReady, setNotReady] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchDebateLeaderboard(debateId)
      .then((rows) => {
        if (!cancelled) setEntries(rows);
      })
      .catch(() => {
        if (!cancelled) setNotReady(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debateId]);

  if (loading) {
    return (
      <p className="py-6 text-center text-sm text-zinc-400">Loading this debate's board…</p>
    );
  }

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="text-2xl font-black tracking-tight">
        Top fans <span className="text-base font-bold text-gold">of this debate</span>
      </h2>
      {notReady ? (
        <p className="py-6 text-center text-sm text-zinc-400">
          This debate's board opens once the amp-up update is live.
        </p>
      ) : entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-400">
          No fans on this debate's board yet — be the first.
        </p>
      ) : (
        <ol className="mt-6 space-y-3">
          {entries.slice(0, 5).map((entry, i) => (
            <li
              key={entry.user_id}
              className="flex items-center gap-3 rounded-2xl border border-line bg-panel px-4 py-3"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                  i === 0 ? "bg-gold text-black" : "bg-panel-2 text-zinc-300"
                }`}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-white">
                  {entry.display_name}
                </span>
                <span className="block text-xs text-zinc-500">
                  {formatVotes(entry.votes)} {entry.votes === 1 ? "pick" : "picks"} ·{" "}
                  {formatVotes(entry.comments)} {entry.comments === 1 ? "comment" : "comments"} ·{" "}
                  {formatVotes(entry.likes_received)} {entry.likes_received === 1 ? "like" : "likes"}{" "}
                  received
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-lg font-black text-gold">{formatVotes(entry.points)}</span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  {entry.points === 1 ? "point" : "points"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {entries.length > 5 && (
        <p className="mt-3 text-center text-xs text-zinc-500">
          …and {entries.length - 5} more fans on this debate's board.
        </p>
      )}
    </section>
  );
}
