/**
 * GOAT of Criteria — the fans' contest. A monthly leaderboard that ranks
 * signed-in fans by their picks and arguments. The scoring below is the
 * whole rulebook, and it is mirrored by the SQL in
 * supabase/add-criteria.sql (goat_month_scores) — keep the two in sync:
 *   1 point per debate voted in that month (at most 22 — one per debate)
 *   2 points per comment posted that month
 *   1 point per like received on your comments that month
 *   Some months double the points on one featured sport — see
 *   src/lib/contests.ts (contestMultiplierForSport), mirrored by
 *   public.goat_contest_multiplier in the SQL.
 * Ties break by earliest scoring activity. Only paying subscribers are
 * ranked — the server filters the board to subscribers; this module
 * scores whatever events it is given, so it stays testable in isolation.
 *
 * Months are UTC calendar months ("YYYY-MM"), matching date_trunc('month')
 * on timestamptz in the database.
 */

export const POINTS_PER_VOTE_DEBATE = 1;
export const POINTS_PER_COMMENT = 2;
export const POINTS_PER_LIKE_RECEIVED = 1;
/** One point per debate, twenty-two debates — the most vote points in a month. */
export const MAX_VOTE_POINTS_PER_MONTH = 22;

export type ScoreEventKind = "vote" | "comment" | "like";

export interface ScoreEvent {
  userId: string;
  displayName: string;
  kind: ScoreEventKind;
  /** Debate id, for votes — one point per distinct debate, not per vote. */
  debateId?: string;
  /** The debate's sport, for monthly double-points months — events
   * without a sport score at the plain 1 / 2 / 1 rate. */
  sport?: string;
  /** ISO timestamp of the event. */
  at: string;
}

export interface Standing {
  userId: string;
  displayName: string;
  points: number;
  /** Distinct debates voted in. */
  votes: number;
  comments: number;
  likesReceived: number;
  /** ISO timestamp of the fan's earliest scoring event this month. */
  firstScoredAt: string;
}

/** "YYYY-MM" for a date, in UTC (matching the database's month buckets). */
export function monthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/** The current month's key, e.g. "2026-11". */
export function currentMonthKey(now = new Date()): string {
  return monthKey(now);
}

/** "November 2026" for a "YYYY-MM" key; the key itself back on bad input. */
export function monthLabel(key: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (!match) return key;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  if (Number.isNaN(date.getTime())) return key;
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Rank fans from their scoring events. Votes count once per distinct
 * debate; comments and likes count per event. Sorted by points desc,
 * then earliest first scoring event. Fans with no scoring events do
 * not appear.
 *
 * `opts.month` + `opts.multiplierForSport` apply a month's twist: every
 * event on a debate of the featured sport scores double (or whatever
 * the multiplier says). Without them, the plain 1 / 2 / 1 rulebook
 * applies — that is the behaviour the existing tests pin.
 */
export function computeStandings(
  events: ScoreEvent[],
  opts?: {
    month?: string;
    multiplierForSport?: (month: string, sport: string) => number;
  },
): Standing[] {
  const byUser = new Map<
    string,
    {
      displayName: string;
      debates: Map<string, number>;
      commentCount: number;
      commentPoints: number;
      likeCount: number;
      likePoints: number;
      firstAt: string;
    }
  >();
  const multiplier = (event: ScoreEvent): number => {
    if (!opts?.month || !opts.multiplierForSport || !event.sport) return 1;
    return opts.multiplierForSport(opts.month, event.sport);
  };
  for (const event of events) {
    let row = byUser.get(event.userId);
    if (!row) {
      row = {
        displayName: event.displayName,
        debates: new Map<string, number>(),
        commentCount: 0,
        commentPoints: 0,
        likeCount: 0,
        likePoints: 0,
        firstAt: event.at,
      };
      byUser.set(event.userId, row);
    }
    if (event.at < row.firstAt) row.firstAt = event.at;
    if (event.kind === "vote") {
      // One entry per distinct debate; the multiplier is fixed by the
      // debate's sport, so a changed vote never double-counts.
      if (event.debateId && !row.debates.has(event.debateId)) {
        row.debates.set(event.debateId, multiplier(event));
      }
    } else if (event.kind === "comment") {
      row.commentCount += 1;
      row.commentPoints += POINTS_PER_COMMENT * multiplier(event);
    } else if (event.kind === "like") {
      row.likeCount += 1;
      row.likePoints += POINTS_PER_LIKE_RECEIVED * multiplier(event);
    }
  }
  return [...byUser.entries()]
    .map(([userId, row]) => {
      const votePoints = [...row.debates.values()].reduce(
        (sum, m) => sum + POINTS_PER_VOTE_DEBATE * m,
        0,
      );
      return {
        userId,
        displayName: row.displayName,
        votes: row.debates.size,
        comments: row.commentCount,
        likesReceived: row.likeCount,
        points: votePoints + row.commentPoints + row.likePoints,
        firstScoredAt: row.firstAt,
      };
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        (a.firstScoredAt < b.firstScoredAt
          ? -1
          : a.firstScoredAt > b.firstScoredAt
            ? 1
            : 0),
    );
}

/** The scoring rulebook, in the exact words the UI shows. */
export const SCORING_RULES: string[] = [
  `${POINTS_PER_VOTE_DEBATE} point per debate you vote in — up to ${MAX_VOTE_POINTS_PER_MONTH} a month, one per debate.`,
  `${POINTS_PER_COMMENT} points per comment you post.`,
  `${POINTS_PER_LIKE_RECEIVED} point per like your comments get from other fans.`,
  "Some months double the points on the featured sport — check this month's contest.",
  "Ties go to whoever scored first.",
  "Only subscribers are ranked — the contest is the subscription.",
];
