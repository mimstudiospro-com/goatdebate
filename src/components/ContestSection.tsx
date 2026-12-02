import { useEffect, useState } from "react";
import { debateBySlug } from "../lib/debates";
import { contestForMonth, formatCountdown, monthEndCountdown } from "../lib/contests";
import { monthLabel } from "../lib/criteria";

/**
 * This month's contest on the Criteria page: the theme, the twist,
 * the featured debates, and the countdown to month end. Featured
 * debates resolve from the seed list (which mirrors the database
 * exactly), so the section works even before the database is up.
 */
export default function ContestSection({ month }: { month: string }) {
  const contest = contestForMonth(month);
  const [countdown, setCountdown] = useState(() => monthEndCountdown());

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(monthEndCountdown()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const featured =
    contest.featured === "all"
      ? null
      : contest.featured
          .map((slug) => debateBySlug(slug))
          .filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <section className="rounded-2xl border border-gold/40 bg-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-black tracking-tight">
          This month: <span className="text-gold">{contest.name}</span>
        </h2>
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
          {monthLabel(month)}
        </span>
      </div>
      <p className="mt-2 text-sm text-zinc-400">{contest.twist}</p>

      {featured ? (
        <ul className="mt-4 space-y-2">
          {featured.map((debate) => (
            <li key={debate.slug}>
              <a
                href={`#/debate/${debate.slug}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel-2 px-4 py-3 text-sm font-bold text-zinc-100 transition-colors hover:border-gold/60"
              >
                <span>{debate.title}</span>
                <span className="shrink-0 text-xs font-bold text-gold">Vote →</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm font-bold text-zinc-200">
          Every debate counts — all 22 are in play.
        </p>
      )}

      <p className="mt-4 text-center text-sm font-black uppercase tracking-[0.18em] text-gold">
        ⏳ {formatCountdown(countdown)}
      </p>
      <p className="mt-1 text-center text-xs text-zinc-500">
        until the crown is decided. Climb the board while there is time.
      </p>
    </section>
  );
}
