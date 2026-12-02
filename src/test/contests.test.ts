import { describe, expect, it } from "vitest";
import {
  contestForMonth,
  contestMultiplierForSport,
  formatCountdown,
  monthEndCountdown,
} from "../lib/contests";

describe("contestForMonth", () => {
  it("keeps December 2026 as the GOAT of Criteria, no twist", () => {
    const contest = contestForMonth("2026-12");
    expect(contest.name).toBe("GOAT of Criteria");
    expect(contest.doubleSport).toBeNull();
    expect(contest.featured).toBe("all");
  });

  it("names every 2027 month's contest and twist", () => {
    expect(contestForMonth("2027-01").name).toBe("New Year, New GOAT");
    expect(contestForMonth("2027-02").name).toBe("Super Bowl Showdown");
    expect(contestForMonth("2027-03").name).toBe("March Madness");
    expect(contestForMonth("2027-04").name).toBe("Kings of Clay");
    expect(contestForMonth("2027-05").name).toBe("The Greatest Race");
    expect(contestForMonth("2027-06").name).toBe("Finals Week");
    expect(contestForMonth("2027-07").name).toBe("Summer of Speed");
    expect(contestForMonth("2027-08").name).toBe("The Diamond");
    expect(contestForMonth("2027-09").name).toBe("Kickoff Clash");
    expect(contestForMonth("2027-10").name).toBe("Fall Classic");
    expect(contestForMonth("2027-11").name).toBe("The Rumble");
    expect(contestForMonth("2027-12").name).toBe("GOAT of the Year");
  });

  it("features the right debates per month", () => {
    expect(contestForMonth("2027-02").featured).toEqual(["brady-vs-montana"]);
    expect(contestForMonth("2027-03").featured).toEqual([
      "jordan-vs-lebron",
      "kobe-vs-lebron",
      "curry-vs-magic",
      "wilt-vs-russell",
    ]);
    expect(contestForMonth("2027-04").featured).toEqual([
      "djokovic-vs-nadal",
      "federer-vs-nadal",
    ]);
    expect(contestForMonth("2027-05").featured).toEqual([
      "hamilton-vs-schumacher",
      "verstappen-vs-senna",
    ]);
    expect(contestForMonth("2027-07").featured).toEqual(["phelps-vs-bolt"]);
    expect(contestForMonth("2027-11").featured).toEqual([
      "ali-vs-tyson",
      "mayweather-vs-pacquiao",
    ]);
    expect(contestForMonth("2027-01").featured).toBe("all");
    expect(contestForMonth("2027-12").featured).toBe("all");
  });

  it("falls back to the plain monthly contest outside the calendar", () => {
    const contest = contestForMonth("2028-03");
    expect(contest.name).toBe("GOAT of Criteria");
    expect(contest.doubleSport).toBeNull();
    expect(contest.featured).toBe("all");
  });
});

describe("contestMultiplierForSport", () => {
  it("doubles the featured sport and only that sport", () => {
    expect(contestMultiplierForSport("2027-02", "American Football")).toBe(2);
    expect(contestMultiplierForSport("2027-02", "Football")).toBe(1);
    expect(contestMultiplierForSport("2027-04", "Tennis")).toBe(2);
    expect(contestMultiplierForSport("2027-04", "Boxing")).toBe(1);
    expect(contestMultiplierForSport("2027-05", "Formula 1")).toBe(2);
    expect(contestMultiplierForSport("2027-07", "Olympics")).toBe(2);
    expect(contestMultiplierForSport("2027-08", "Baseball")).toBe(2);
    expect(contestMultiplierForSport("2027-09", "American Football")).toBe(2);
    expect(contestMultiplierForSport("2027-11", "Boxing")).toBe(2);
  });

  it("scores 1 everywhere in months with no double-points twist", () => {
    for (const month of ["2026-12", "2027-01", "2027-03", "2027-06", "2027-10", "2027-12"]) {
      expect(contestMultiplierForSport(month, "Tennis")).toBe(1);
      expect(contestMultiplierForSport(month, "Boxing")).toBe(1);
    }
  });
});

describe("monthEndCountdown", () => {
  it("counts down to the end of the UTC month", () => {
    // Mid-month: 16 whole days left in a 31-day January.
    expect(monthEndCountdown(new Date("2027-01-15T12:00:00Z"))).toEqual({
      days: 16,
      hours: 12,
      minutes: 0,
    });
    // Last minute of the month: nothing left.
    expect(monthEndCountdown(new Date("2027-02-28T23:59:00Z"))).toEqual({
      days: 0,
      hours: 0,
      minutes: 1,
    });
    // Leap-year February has 29 days.
    expect(monthEndCountdown(new Date("2028-02-01T00:00:00Z"))).toEqual({
      days: 29,
      hours: 0,
      minutes: 0,
    });
  });

  it("never goes negative past month end", () => {
    expect(monthEndCountdown(new Date("2027-01-31T23:59:59Z"))).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
    });
  });

  it("formats the countdown the way the UI shows it", () => {
    expect(formatCountdown({ days: 3, hours: 4, minutes: 12 })).toBe("3d 4h 12m left");
    expect(formatCountdown({ days: 0, hours: 2, minutes: 5 })).toBe("2h 5m left");
  });
});
