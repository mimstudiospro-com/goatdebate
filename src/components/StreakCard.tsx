import { useState } from "react";
import {
  BADGES,
  earnedLocalBadges,
  localFanStats,
  nextBadge,
} from "../lib/engagement";

/**
 * The streak card: a flame with the day count, a progress bar to the
 * next badge, and the fan's earned badges. Per-browser — streaks and
 * badge counts live on the device that built them. Shown on the home
 * page and the Criteria page.
 */
export default function StreakCard() {
  const [stats] = useState(() => localFanStats());
  const earned = earnedLocalBadges(stats);
  const next = nextBadge(stats);
  const progress = next ? Math.round((next.have / next.need) * 100) : 100;

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-black tracking-tight">
          <span aria-hidden="true">🔥</span> {stats.streakDays}{" "}
          <span className="text-base font-bold text-zinc-400">
            day{stats.streakDays === 1 ? "" : "s"} in a row
          </span>
        </h2>
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
          Your streak
        </span>
      </div>
      <p className="mt-1 text-sm text-zinc-400">
        {stats.streakDays === 0
          ? "Vote today to start your streak — come back tomorrow to keep it alive."
          : "Vote again tomorrow to keep it burning."}
      </p>

      {next ? (
        <div className="mt-4">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-zinc-300">{next.label}</span>
            <span className="text-gold">{next.badge.name}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-panel-2">
            <div
              className="result-bar h-full bg-gold"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm font-bold text-gold">
          Every local badge earned — now chase the top 10 and the crown.
        </p>
      )}

      {earned.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {earned.map((badge) => (
            <li
              key={badge.id}
              title={badge.description}
              className="rounded-full border border-gold/40 bg-panel-2 px-3 py-1 text-xs font-bold text-zinc-100"
            >
              <span aria-hidden="true">{badge.mark}</span> {badge.name}
            </li>
          ))}
        </ul>
      )}
      {earned.length === 0 && (
        <p className="mt-4 text-xs text-zinc-500">
          Badges: {BADGES.filter((b) => b.id !== "top-10" && b.id !== "monthly-champion")
            .map((b) => b.name)
            .join(" · ")}
          . Your first vote earns the first one.
        </p>
      )}
    </section>
  );
}
