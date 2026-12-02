import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatVotes } from "../lib/votes";
import type { DebateWithTally } from "../lib/api";

const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");

/**
 * The live total-votes counter is computed from the REAL tally RPC
 * data — the sum of every debate's tally.total. The plan's mockup
 * numbers ("14,820 votes", "58% / 42%", "Messi leads by 840") are
 * illustrative only and must never be hardcoded anywhere.
 */
function totalVotes(items: DebateWithTally[]): number {
  return items.reduce((sum, it) => sum + it.tally.total, 0);
}

describe("live total-votes counter (real data only)", () => {
  it("sums every debate's tally.total — the live figure", () => {
    const items: DebateWithTally[] = [
      {
        debate: { id: "d1", slug: "messi-vs-ronaldo", title: "Messi vs Ronaldo", sport: "Football", contenders: [] } as never,
        tally: { total: 1, counts: {} },
        myVote: null,
      },
      {
        debate: { id: "d2", slug: "serena-vs-graf", title: "Serena vs Graf", sport: "Women's Tennis", contenders: [] } as never,
        tally: { total: 1, counts: {} },
        myVote: null,
      },
      {
        debate: { id: "d3", slug: "jordan-vs-lebron", title: "Jordan vs LeBron", sport: "Basketball", contenders: [] } as never,
        tally: { total: 0, counts: {} },
        myVote: null,
      },
    ];
    // The live site's real total (verified Dec 2): 2 votes — Ronaldo 1,
    // Serena 1 — not the mockup's 14,820.
    expect(totalVotes(items)).toBe(2);
    expect(formatVotes(totalVotes(items))).toBe("2");
  });

  it("is zero when no debate has a vote", () => {
    expect(totalVotes([])).toBe(0);
  });

  it("the hero computes the total from the fetched items, never a literal", () => {
    expect(app).toMatch(/items\.reduce\(\(sum, it\) => sum \+ it\.tally\.total, 0\)/);
    expect(app).toMatch(/LIVE ·/);
  });

  it("no mockup number is hardcoded in the app or the card", () => {
    const card = readFileSync(new URL("../components/DebateCard.tsx", import.meta.url), "utf8");
    const page = readFileSync(new URL("../components/DebatePage.tsx", import.meta.url), "utf8");
    for (const source of [app, card, page]) {
      expect(source).not.toMatch(/14,?820/);
      expect(source).not.toMatch(/58%/);
      expect(source).not.toMatch(/leads by 840/);
    }
  });
});
