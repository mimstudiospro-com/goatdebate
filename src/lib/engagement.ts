/**
 * The addicting layer: daily streaks, badges, Vote of the Day, and
 * share-your-pick cards. Everything here is per-browser (localStorage)
 * — votes are anonymous by design and there is no server-side streak
 * table, so a streak lives on the device that built it. The two
 * server-side badges (Top 10 Fan, Monthly Champion) are computed by
 * the Criteria page from the leaderboard, not here.
 *
 * Dates are UTC calendar days ("YYYY-MM-DD"), matching the server's
 * UTC month buckets. Every function takes an optional `now` so tests
 * can pin the clock.
 */

export interface Badge {
  id: string;
  name: string;
  description: string;
  /** One-character mark shown on the badge chip. */
  mark: string;
}

export const BADGES: Badge[] = [
  { id: "first-vote", name: "First Vote", description: "Cast your first vote", mark: "✓" },
  { id: "first-comment", name: "First Comment", description: "Post your first take", mark: "✎" },
  { id: "streak-3", name: "3-Day Streak", description: "Vote 3 days in a row", mark: "🔥" },
  { id: "streak-7", name: "7-Day Streak", description: "Vote 7 days in a row", mark: "🔥" },
  { id: "streak-14", name: "14-Day Streak", description: "Vote 14 days in a row", mark: "🔥" },
  { id: "streak-30", name: "30-Day Streak", description: "Vote 30 days in a row", mark: "🔥" },
  {
    id: "debate-starter",
    name: "Debate Starter",
    description: "First comment on a debate",
    mark: "★",
  },
  { id: "top-10", name: "Top 10 Fan", description: "Finish a month in the top 10", mark: "▲" },
  {
    id: "monthly-champion",
    name: "Monthly Champion",
    description: "Take the crown at month end",
    mark: "♛",
  },
];

export const STREAK_BADGE_DAYS = [3, 7, 14, 30] as const;

function badgeById(id: string): Badge {
  const badge = BADGES.find((b) => b.id === id);
  if (!badge) throw new Error(`Unknown badge: ${id}`);
  return badge;
}

const VOTE_DAYS_KEY = "goatdebate:vote-days";
const ACTIVITY_KEY = "goatdebate:activity";
const BADGES_KEY = "goatdebate:badges";
const MAX_STORED_DAYS = 400;

/** UTC "YYYY-MM-DD" for a date. */
export function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function readDays(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((d): d is string => typeof d === "string");
  } catch {
    return [];
  }
}

function writeDays(key: string, days: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(days.slice(-MAX_STORED_DAYS)));
  } catch {
    // Private mode / storage unavailable: the streak just does not persist.
  }
}

/** Record that this browser voted today. Idempotent per day. */
export function recordVoteDay(now = new Date()): void {
  const days = readDays(VOTE_DAYS_KEY);
  const today = dayKey(now);
  if (!days.includes(today)) writeDays(VOTE_DAYS_KEY, [...days, today]);
}

/** The vote days this browser has recorded, oldest first. */
export function voteDays(): string[] {
  return readDays(VOTE_DAYS_KEY).sort();
}

/** Per-browser activity counts, for the local badges. */
export interface LocalActivity {
  votes: number;
  comments: number;
  debateStarter: boolean;
}

export function localActivity(): LocalActivity {
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return { votes: 0, comments: 0, debateStarter: false };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { votes: 0, comments: 0, debateStarter: false };
    }
    const p = parsed as Partial<LocalActivity>;
    return {
      votes: typeof p.votes === "number" ? p.votes : 0,
      comments: typeof p.comments === "number" ? p.comments : 0,
      debateStarter: p.debateStarter === true,
    };
  } catch {
    return { votes: 0, comments: 0, debateStarter: false };
  }
}

function writeActivity(activity: LocalActivity): void {
  try {
    window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
  } catch {
    // Private mode: counts just do not persist.
  }
}

/** Record a successful vote: counts toward First Vote and the streak. */
export function recordVote(now = new Date()): void {
  const activity = localActivity();
  writeActivity({ ...activity, votes: activity.votes + 1 });
  recordVoteDay(now);
}

/** Record a successful comment. `debateStarter` is true when the thread was empty. */
export function recordComment(debateStarter: boolean): void {
  const activity = localActivity();
  writeActivity({
    ...activity,
    comments: activity.comments + 1,
    debateStarter: activity.debateStarter || debateStarter,
  });
}

/** The fan's local stats, for badges and the progress bar. */
export function localFanStats(now = new Date()): FanStats {
  const activity = localActivity();
  return {
    votes: activity.votes,
    comments: activity.comments,
    streakDays: currentStreak(voteDays(), now),
    debateStarter: activity.debateStarter,
  };
}

/**
 * Current streak in days: consecutive UTC days with a vote, ending
 * today — or yesterday, when today has no vote yet (the streak is
 * still alive until the day ends). 0 when neither today nor yesterday
 * has a vote.
 */
export function currentStreak(days: string[], now = new Date()): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000));
  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;
  let streak = 0;
  let cursorDate = new Date(`${cursor}T00:00:00Z`);
  while (set.has(dayKey(cursorDate))) {
    streak += 1;
    cursorDate = new Date(cursorDate.getTime() - 86_400_000);
  }
  return streak;
}

/** The locally-earned badges for a fan's stats. */
export interface FanStats {
  votes: number;
  comments: number;
  streakDays: number;
  debateStarter: boolean;
}

export function earnedLocalBadges(stats: FanStats): Badge[] {
  const earned: Badge[] = [];
  if (stats.votes >= 1) earned.push(badgeById("first-vote"));
  if (stats.comments >= 1) earned.push(badgeById("first-comment"));
  for (const days of STREAK_BADGE_DAYS) {
    if (stats.streakDays >= days) {
      earned.push(badgeById(`streak-${days}`));
    }
  }
  if (stats.debateStarter) {
    earned.push(badgeById("debate-starter"));
  }
  return earned;
}

export interface NextBadge {
  badge: Badge;
  /** Progress toward it, in its own unit (votes, comments, or days). */
  have: number;
  need: number;
  /** "3 votes to your next badge" — the progress bar's label. */
  label: string;
}

/**
 * The next unearned local badge and how far along the fan is. Returns
 * null when every local badge is earned. Order: first vote, first
 * comment, then the streak rungs, then Debate Starter.
 */
export function nextBadge(stats: FanStats): NextBadge | null {
  const earned = new Set(earnedLocalBadges(stats).map((b) => b.id));
  const candidates: Array<{ badge: Badge; have: number; need: number; unit: string }> = [
    { badge: badgeById("first-vote"), have: stats.votes, need: 1, unit: "vote" },
    { badge: badgeById("first-comment"), have: stats.comments, need: 1, unit: "comment" },
    ...STREAK_BADGE_DAYS.map((days) => ({
      badge: badgeById(`streak-${days}`),
      have: stats.streakDays,
      need: days,
      unit: "day",
    })),
    { badge: badgeById("debate-starter"), have: stats.debateStarter ? 1 : 0, need: 1, unit: "first comment" },
  ];
  for (const c of candidates) {
    if (earned.has(c.badge.id)) continue;
    const remaining = c.need - c.have;
    const unit = remaining === 1 ? c.unit : `${c.unit}s`;
    return {
      badge: c.badge,
      have: Math.min(c.have, c.need),
      need: c.need,
      label: `${remaining} ${unit} to your next badge`,
    };
  }
  return null;
}

/** Badge ids this browser has earned (local badges only). */
export function storedBadges(): string[] {
  try {
    const raw = window.localStorage.getItem(BADGES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((d): d is string => typeof d === "string");
  } catch {
    return [];
  }
}

/** Persist newly-earned local badge ids (union with what is stored). */
export function storeBadges(ids: string[]): void {
  try {
    const merged = [...new Set([...storedBadges(), ...ids])];
    window.localStorage.setItem(BADGES_KEY, JSON.stringify(merged));
  } catch {
    // Private mode: badges just do not persist.
  }
}

/**
 * Vote of the Day: one featured debate per day, rotating through all
 * of them in order. Deterministic from the UTC day-of-year, so every
 * visitor sees the same debate on the same day.
 */
export function voteOfTheDay<T>(items: T[], now = new Date()): T | null {
  if (items.length === 0) return null;
  const start = Date.UTC(now.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - start) / 86_400_000);
  return items[dayOfYear % items.length] ?? null;
}

/** "I backed Jordan — 62% agree. What's your pick?" */
export function sharePickText(pickedName: string, percent: number): string {
  const lastName = pickedName.split(" ").pop() ?? pickedName;
  return `I backed ${lastName} — ${percent}% agree. What's your pick?`;
}

export interface ShareUrls {
  x: string;
  facebook: string;
  whatsapp: string;
  url: string;
}

/** Share links for a debate page, with the pick text attached. */
export function shareUrls(debateUrl: string, text: string): ShareUrls {
  const encodedUrl = encodeURIComponent(debateUrl);
  const encodedText = encodeURIComponent(text);
  return {
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    url: debateUrl,
  };
}
