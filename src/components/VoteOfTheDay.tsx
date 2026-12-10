import type { DebateWithTally } from "../lib/api";
import { voteOfTheDay } from "../lib/engagement";
import DebateCard from "./DebateCard";

/**
 * Vote of the Day on the home page: one featured debate a day,
 * rotating through all 22 in order. The same debate shows for every
 * visitor on the same day.
 */
export default function VoteOfTheDay({ items }: { items: DebateWithTally[] }) {
  const pick = voteOfTheDay(items);
  if (!pick) return null;

  return (
    <section className="mt-10">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="shrink-0 whitespace-nowrap text-2xl font-black tracking-tight">
          Vote of the <span className="text-gold">Day</span>
        </h2>
        <span className="text-right text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">
          Today's featured debate
        </span>
      </div>
      <div className="mt-4">
        <DebateCard item={pick} />
      </div>
    </section>
  );
}
