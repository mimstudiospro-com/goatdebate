import { useEffect, useState } from "react";
import { fetchMyRank } from "../lib/api";
import type { MyRank } from "../lib/api";
import { formatVotes } from "../lib/votes";

/**
 * Your Rank card (signed-in fans, on the Criteria page): your points,
 * your rank, and an arrow showing whether you climbed or fell since
 * yesterday. Ranks compare against the end of yesterday (UTC), so the
 * arrow moves once a day, not with every vote.
 */
export default function YourRankCard({ month }: { month: string }) {
  const [rank, setRank] = useState<MyRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMyRank(month)
      .then((row) => {
        if (!cancelled) setRank(row);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [month]);

  if (loading) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-panel p-4 text-center text-sm text-zinc-400">
        Checking where you stand…
      </div>
    );
  }
  // The rank RPC lives in the amp-up SQL: while it has not run, the
  // board above is the source of truth and this card stays out of the way.
  if (failed || !rank) return null;

  const moved =
    rank.rank !== null && rank.rank_yesterday !== null
      ? rank.rank_yesterday - rank.rank
      : null;

  return (
    <div className="mt-6 rounded-2xl border border-gold/40 bg-panel p-4 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-400">Your rank</p>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <span className="text-2xl font-black tracking-tight text-white">
          {rank.rank !== null ? (
            <>
              #{rank.rank} <span className="text-base font-bold text-zinc-400">this month</span>
            </>
          ) : (
            "Not on the board yet"
          )}
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-lg font-black text-gold">{formatVotes(rank.points)}</span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            {rank.points === 1 ? "point" : "points"}
          </span>
        </span>
      </div>
      <p className="mt-2 text-sm text-zinc-400">
        {rank.rank === null ? (
          "Vote or comment on a debate to get on the board."
        ) : moved === null ? (
          "New on the board — welcome to the race."
        ) : moved > 0 ? (
          <>
            <span className="font-black text-gold">▲ Climbed {moved} {moved === 1 ? "spot" : "spots"}</span> since
            yesterday.
          </>
        ) : moved < 0 ? (
          <>
            <span className="font-black text-red-300">▼ Fell {Math.abs(moved)} {Math.abs(moved) === 1 ? "spot" : "spots"}</span>{" "}
            since yesterday. Time to argue back.
          </>
        ) : (
          "Holding steady since yesterday."
        )}
      </p>
    </div>
  );
}
