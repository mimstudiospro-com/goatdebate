import { computePercentages, formatVotes, leaderId } from "../lib/votes";
import type { DebateWithTally } from "../lib/api";
import { shortName, sportCategory, sportIcon } from "../lib/debates";

export default function DebateCard({ item }: { item: DebateWithTally }) {
  const { debate, tally } = item;
  const [a, b] = debate.contenders;
  const leader = leaderId(tally, [a.id, b.id]);
  const leaderName = leader === a.id ? a.name : leader === b.id ? b.name : null;
  const pcts = computePercentages(tally, [a.id, b.id]);
  const category = sportCategory(debate.sport);
  const leaderColor = leader === a.id ? "#d946ef" : leader === b.id ? "#22d3ee" : "#d946ef";

  return (
    <a
      href={`#/debate/${debate.slug}`}
      className="rise group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.05]"
    >
      {/* Radial spotlight behind the leader. */}
      {leader && (
        <div
          aria-hidden="true"
          className="arena-spotlight pointer-events-none absolute inset-0"
          style={{ ["--spot-color" as string]: leaderColor }}
        />
      )}

      <div className="relative flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-200">
          {sportIcon(category)} {debate.sport}
        </span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {formatVotes(tally.total)} votes
        </span>
      </div>

      <div className="relative mb-5 mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3">
        <div className="min-w-0">
          <div className="min-h-[3.5rem] font-display text-xl font-semibold leading-tight tracking-wide sm:min-h-[3.75rem] sm:text-2xl">
            {a.name}
          </div>
          <div className="mt-1 truncate text-sm text-zinc-400">{a.tagline}</div>
          {leader === a.id && (
            <span className="mt-2 inline-block rounded-full bg-rival-a px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              👑 Leads
            </span>
          )}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-full border border-white/15 bg-black/40 font-display text-xs font-bold text-fuchsia-400">
          VS
        </div>
        <div className="min-w-0 text-right">
          <div className="min-h-[3.5rem] font-display text-xl font-semibold leading-tight tracking-wide sm:min-h-[3.75rem] sm:text-2xl">
            {b.name}
          </div>
          <div className="mt-1 truncate text-sm text-zinc-400">{b.tagline}</div>
          {leader === b.id && (
            <span className="mt-2 inline-block rounded-full bg-rival-b px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              👑 Leads
            </span>
          )}
        </div>
      </div>

      {/* Live split bar — Contender A gold, Contender B cyan. */}
      <div className="relative mt-auto flex h-2.5 overflow-hidden rounded-full bg-white/10 shadow-[0_0_12px_rgba(217,70,239,0.15)]">
        <div
          className="result-bar h-full bg-rival-a shadow-[0_0_10px_rgba(217,70,239,0.55)]"
          style={{ width: `${pcts[0].percent}%` }}
        />
        <div
          className="result-bar h-full bg-rival-b shadow-[0_0_10px_rgba(34,211,238,0.55)]"
          style={{ width: `${pcts[1].percent}%` }}
        />
      </div>
      <div className="relative mt-2 flex justify-between text-xs font-bold">
        <span className={leader === a.id ? "text-rival-a" : "text-zinc-500"}>
          {pcts[0].percent}% {shortName(a.name)}
        </span>
        <span className={leader === b.id ? "text-rival-b" : "text-zinc-500"}>
          {pcts[1].percent}% {shortName(b.name)}
        </span>
      </div>

      <div className="relative mt-4 border-t border-white/10 pt-3 text-sm">
        {tally.total === 0 ? (
          <span className="text-zinc-400">No votes yet — the floor is yours. End this argument.</span>
        ) : leaderName ? (
          <span>
            <span className="font-bold text-white">{leaderName}</span> leads ·{" "}
            <span className="font-bold text-fuchsia-400">Vote now →</span>
          </span>
        ) : (
          <span>
            Dead even · <span className="font-bold text-fuchsia-400">Your vote breaks it →</span>
          </span>
        )}
      </div>
    </a>
  );
}
