import { describe, expect, it } from "vitest";
import {
  SEED_DEBATES,
  SPORT_FILTERS,
  sportCategory,
  sportIcon,
} from "../lib/debates";

describe("Championship Arena sport filter pills", () => {
  it("offers the plan's exact pill set", () => {
    expect(SPORT_FILTERS).toEqual(["All", "Football", "Basketball", "Tennis", "F1", "Combat"]);
  });

  it("maps each debate's sport to a pill (or Other)", () => {
    const categories = new Map<string, number>();
    for (const d of SEED_DEBATES) {
      const c = sportCategory(d.sport);
      categories.set(c, (categories.get(c) ?? 0) + 1);
    }
    // Football (soccer) is its own pill; the women's sports fold into
    // their parent pill; F1 and Combat are their own pills.
    expect(categories.get("Football")).toBe(2); // Messi/Ronaldo + Pelé/Maradona
    expect(categories.get("Basketball")).toBe(5); // Jordan/LeBron, Curry/Magic, Kobe/LeBron, Wilt/Russell + Taurasi/Bird
    expect(categories.get("Tennis")).toBe(3); // Federer/Nadal, Djokovic/Nadal + Serena/Graf
    expect(categories.get("F1")).toBe(2); // Hamilton/Schumacher + Verstappen/Senna
    expect(categories.get("Combat")).toBe(2); // Ali/Tyson + Mayweather/Pacquiao
    expect(categories.get("Other")).toBe(8); // the rest only show under All
    expect(categories.size).toBe(6);
    expect(SEED_DEBATES.length).toBe(22);
  });

  it("maps the women's sports to their parent pill", () => {
    expect(sportCategory("Women's Basketball")).toBe("Basketball");
    expect(sportCategory("Women's Tennis")).toBe("Tennis");
  });

  it("gives each pill a micro-icon", () => {
    expect(sportIcon("Football")).toBe("⚽");
    expect(sportIcon("Basketball")).toBe("🏀");
    expect(sportIcon("Tennis")).toBe("🎾");
    expect(sportIcon("F1")).toBe("🏎️");
    expect(sportIcon("Combat")).toBe("🥊");
    expect(sportIcon("All")).toBe("🏆");
  });

  it("filters the debate list by pill", () => {
    const football = SEED_DEBATES.filter((d) => sportCategory(d.sport) === "Football");
    expect(football.map((d) => d.slug)).toEqual(["messi-vs-ronaldo", "pele-vs-maradona"]);
    const combat = SEED_DEBATES.filter((d) => sportCategory(d.sport) === "Combat");
    expect(combat.map((d) => d.slug)).toEqual(["ali-vs-tyson", "mayweather-vs-pacquiao"]);
  });
});
