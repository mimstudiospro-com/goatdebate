/**
 * Monthly contests — a different contest every month. December 2026
 * stays as it is ("GOAT of Criteria"); from January 2027 each month
 * has a theme, featured debates, and one twist. This is the client
 * mirror of public.goat_contest_multiplier in supabase/add-amp-up.sql
 * (section 8) — keep the two in sync: the SQL decides the points, this
 * module decides what the UI shows.
 *
 * Sports use the exact `sport` strings from src/lib/debates.ts, so the
 * multiplier lookup and the SQL CASE agree. Note "American Football"
 * (Brady vs Montana) is a different sport from "Football" (Messi,
 * Pelé) — the February and September twists are American Football.
 */

export interface MonthlyContest {
  /** "YYYY-MM" key. */
  month: string;
  /** Contest name, e.g. "Super Bowl Showdown". */
  name: string;
  /** The twist, in the UI's words. */
  twist: string;
  /** Featured debate slugs, or "all" for every debate. */
  featured: "all" | string[];
  /** Sport whose points double this month, or null for no twist. */
  doubleSport: string | null;
}

const CONTESTS: Record<string, MonthlyContest> = {
  "2026-12": {
    month: "2026-12",
    name: "GOAT of Criteria",
    twist: "Top fan at the end of the month takes the crown.",
    featured: "all",
    doubleSport: null,
  },
  "2027-01": {
    month: "2027-01",
    name: "New Year, New GOAT",
    twist: "Most votes overall wins — every debate counts.",
    featured: "all",
    doubleSport: null,
  },
  "2027-02": {
    month: "2027-02",
    name: "Super Bowl Showdown",
    twist: "Double points on football debates all month.",
    featured: ["brady-vs-montana"],
    doubleSport: "American Football",
  },
  "2027-03": {
    month: "2027-03",
    name: "March Madness",
    twist: "Basketball bracket — vote your champion through four rounds.",
    featured: ["jordan-vs-lebron", "kobe-vs-lebron", "curry-vs-magic", "wilt-vs-russell"],
    doubleSport: null,
  },
  "2027-04": {
    month: "2027-04",
    name: "Kings of Clay",
    twist: "Tennis debates worth double points.",
    featured: ["djokovic-vs-nadal", "federer-vs-nadal"],
    doubleSport: "Tennis",
  },
  "2027-05": {
    month: "2027-05",
    name: "The Greatest Race",
    twist: "F1 debates worth double points.",
    featured: ["hamilton-vs-schumacher", "verstappen-vs-senna"],
    doubleSport: "Formula 1",
  },
  "2027-06": {
    month: "2027-06",
    name: "Finals Week",
    twist: "One new basketball debate drops mid-month.",
    featured: ["jordan-vs-lebron", "kobe-vs-lebron", "curry-vs-magic", "wilt-vs-russell"],
    doubleSport: null,
  },
  "2027-07": {
    month: "2027-07",
    name: "Summer of Speed",
    twist: "Olympic debates worth double points.",
    featured: ["phelps-vs-bolt"],
    doubleSport: "Olympics",
  },
  "2027-08": {
    month: "2027-08",
    name: "The Diamond",
    twist: "Baseball debates worth double points.",
    featured: ["ruth-vs-aaron"],
    doubleSport: "Baseball",
  },
  "2027-09": {
    month: "2027-09",
    name: "Kickoff Clash",
    twist: "Football debates worth double points.",
    featured: ["brady-vs-montana"],
    doubleSport: "American Football",
  },
  "2027-10": {
    month: "2027-10",
    name: "Fall Classic",
    twist: "One new baseball debate drops mid-month.",
    featured: ["ruth-vs-aaron"],
    doubleSport: null,
  },
  "2027-11": {
    month: "2027-11",
    name: "The Rumble",
    twist: "Boxing debates worth double points.",
    featured: ["ali-vs-tyson", "mayweather-vs-pacquiao"],
    doubleSport: "Boxing",
  },
  "2027-12": {
    month: "2027-12",
    name: "GOAT of the Year",
    twist: "The year's monthly champions face off; overall crown.",
    featured: "all",
    doubleSport: null,
  },
};

/**
 * The contest for a month. Months outside the calendar (2028 and
 * beyond) get the plain monthly contest — the board still runs, there
 * is just no theme yet.
 */
export function contestForMonth(month: string): MonthlyContest {
  const contest = CONTESTS[month];
  if (contest) return contest;
  return {
    month,
    name: "GOAT of Criteria",
    twist: "Top fan at the end of the month takes the crown.",
    featured: "all",
    doubleSport: null,
  };
}

/**
 * The points multiplier for an event's sport in a month: 2 on the
 * month's featured sport, 1 everywhere else. This is what
 * computeStandings (src/lib/criteria.ts) calls; the SQL twin is
 * public.goat_contest_multiplier.
 */
export function contestMultiplierForSport(month: string, sport: string): number {
  const contest = contestForMonth(month);
  if (contest.doubleSport && contest.doubleSport === sport) return 2;
  return 1;
}

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
}

/**
 * Time left until the end of the current UTC month — the countdown on
 * the Criteria page. Days are whole days; hours and minutes are the
 * remainder. At the last minute of the month this reads 0 days, 0
 * hours, 0 minutes.
 */
export function monthEndCountdown(now = new Date()): Countdown {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));
  const ms = Math.max(0, end.getTime() - now.getTime());
  const totalMinutes = Math.floor(ms / 60_000);
  return {
    days: Math.floor(totalMinutes / (24 * 60)),
    hours: Math.floor(totalMinutes / 60) % 24,
    minutes: totalMinutes % 60,
  };
}

/** "3d 4h 12m left" for the countdown, in the UI's words. */
export function formatCountdown(countdown: Countdown): string {
  const parts: string[] = [];
  if (countdown.days > 0) parts.push(`${countdown.days}d`);
  parts.push(`${countdown.hours}h`);
  parts.push(`${countdown.minutes}m`);
  return `${parts.join(" ")} left`;
}
