import { beforeEach, describe, expect, it } from "vitest";
import {
  currentStreak,
  dayKey,
  earnedLocalBadges,
  nextBadge,
  sharePickText,
  shareUrls,
  voteOfTheDay,
} from "../lib/engagement";
import type { FanStats } from "../lib/engagement";

function stats(overrides: Partial<FanStats> = {}): FanStats {
  return { votes: 0, comments: 0, streakDays: 0, debateStarter: false, ...overrides };
}

describe("dayKey", () => {
  it("keys a UTC calendar day", () => {
    expect(dayKey(new Date("2026-12-02T23:30:00Z"))).toBe("2026-12-02");
    expect(dayKey(new Date("2026-12-03T00:30:00Z"))).toBe("2026-12-03");
  });
});

describe("currentStreak", () => {
  const now = new Date("2026-12-10T12:00:00Z");

  it("counts consecutive days ending today", () => {
    expect(
      currentStreak(["2026-12-08", "2026-12-09", "2026-12-10"], now),
    ).toBe(3);
  });

  it("stays alive when today has no vote yet but yesterday does", () => {
    expect(currentStreak(["2026-12-08", "2026-12-09"], now)).toBe(2);
  });

  it("breaks on a missed day", () => {
    expect(
      currentStreak(["2026-12-05", "2026-12-06", "2026-12-08", "2026-12-09"], now),
    ).toBe(2);
  });

  it("is 0 with no recent vote days", () => {
    expect(currentStreak(["2026-11-01"], now)).toBe(0);
    expect(currentStreak([], now)).toBe(0);
  });

  it("ignores unordered and duplicate days", () => {
    expect(
      currentStreak(["2026-12-10", "2026-12-08", "2026-12-09", "2026-12-09"], now),
    ).toBe(3);
  });
});

describe("badges", () => {
  it("earns First Vote and First Comment at one each", () => {
    const earned = earnedLocalBadges(stats({ votes: 1, comments: 1 }));
    expect(earned.map((b) => b.id)).toEqual(["first-vote", "first-comment"]);
  });

  it("earns streak badges at 3, 7, 14 and 30 days", () => {
    expect(earnedLocalBadges(stats({ streakDays: 3 })).map((b) => b.id)).toContain("streak-3");
    expect(earnedLocalBadges(stats({ streakDays: 7 })).map((b) => b.id)).toEqual(
      expect.arrayContaining(["streak-3", "streak-7"]),
    );
    expect(earnedLocalBadges(stats({ streakDays: 30 })).map((b) => b.id)).toEqual(
      expect.arrayContaining(["streak-3", "streak-7", "streak-14", "streak-30"]),
    );
    expect(earnedLocalBadges(stats({ streakDays: 2 })).map((b) => b.id)).not.toContain("streak-3");
  });

  it("earns Debate Starter for a first comment on a debate", () => {
    expect(earnedLocalBadges(stats({ debateStarter: true })).map((b) => b.id)).toContain(
      "debate-starter",
    );
    expect(earnedLocalBadges(stats()).map((b) => b.id)).not.toContain("debate-starter");
  });

  it("points at the next badge with a plain-language label", () => {
    expect(nextBadge(stats())?.badge.id).toBe("first-vote");
    expect(nextBadge(stats())?.label).toBe("1 vote to your next badge");
    expect(nextBadge(stats({ votes: 1 }))?.badge.id).toBe("first-comment");
    expect(nextBadge(stats({ votes: 1, comments: 1 }))?.badge.id).toBe("streak-3");
    expect(nextBadge(stats({ votes: 1, comments: 1, streakDays: 2 }))?.label).toBe(
      "1 day to your next badge",
    );
    expect(nextBadge(stats({ votes: 5, comments: 3, streakDays: 30, debateStarter: true }))).toBeNull();
  });
});

describe("voteOfTheDay", () => {
  it("rotates through every debate in order", () => {
    const items = ["a", "b", "c"];
    expect(voteOfTheDay(items, new Date("2027-01-01T12:00:00Z"))).toBe("a");
    expect(voteOfTheDay(items, new Date("2027-01-02T12:00:00Z"))).toBe("b");
    expect(voteOfTheDay(items, new Date("2027-01-03T12:00:00Z"))).toBe("c");
    expect(voteOfTheDay(items, new Date("2027-01-04T12:00:00Z"))).toBe("a");
  });

  it("is the same debate all day, whatever the hour", () => {
    const items = ["a", "b", "c"];
    expect(voteOfTheDay(items, new Date("2027-01-02T00:00:00Z"))).toBe(
      voteOfTheDay(items, new Date("2027-01-02T23:59:00Z")),
    );
  });

  it("returns null with nothing to feature", () => {
    expect(voteOfTheDay([], new Date())).toBeNull();
  });
});

describe("share your pick", () => {
  it("writes the pick line with the live score", () => {
    expect(sharePickText("Michael Jordan", 62)).toBe(
      "I backed Jordan — 62% agree. What's your pick?",
    );
    expect(sharePickText("LeBron James", 50)).toBe(
      "I backed James — 50% agree. What's your pick?",
    );
  });

  it("builds share links carrying the text and the debate URL", () => {
    const urls = shareUrls("https://goatdebate.mimstudiospro.com/#/debate/jordan-vs-lebron", "I backed Jordan — 62% agree. What's your pick?");
    expect(urls.x).toContain("twitter.com/intent/tweet");
    expect(urls.x).toContain(encodeURIComponent("I backed Jordan"));
    expect(urls.facebook).toContain("facebook.com/sharer/sharer.php");
    expect(urls.whatsapp).toContain("wa.me/?text=");
    expect(urls.url).toBe("https://goatdebate.mimstudiospro.com/#/debate/jordan-vs-lebron");
  });
});

describe("localStorage-backed activity", () => {
  beforeEach(() => {
    // The node test environment has no window.localStorage; the
    // storage helpers degrade silently, so these assertions pin the
    // pure fallbacks instead of the browser behaviour.
    expect(typeof window).toBe("undefined");
  });

  it("treats missing storage as an empty activity record", async () => {
    const { localActivity, localFanStats } = await import("../lib/engagement");
    expect(localActivity()).toEqual({ votes: 0, comments: 0, debateStarter: false });
    expect(localFanStats()).toEqual({ votes: 0, comments: 0, streakDays: 0, debateStarter: false });
  });
});
