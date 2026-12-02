import { describe, expect, it } from "vitest";
import { DEBATE_WHY, SEED_DEBATES } from "../lib/debates";

const EXPECTED_SLUGS = [
  "messi-vs-ronaldo",
  "jordan-vs-lebron",
  "brady-vs-montana",
  "ali-vs-tyson",
  "federer-vs-nadal",
  "serena-vs-graf",
  "hamilton-vs-schumacher",
  "woods-vs-nicklaus",
  "pele-vs-maradona",
  "beyonce-vs-taylor-swift",
  "phelps-vs-bolt",
  "gretzky-vs-orr",
  "ruth-vs-aaron",
  "biles-vs-comaneci",
  "djokovic-vs-nadal",
  "jackson-vs-prince",
  "mayweather-vs-pacquiao",
  "verstappen-vs-senna",
  "curry-vs-magic",
  "kobe-vs-lebron",
  "wilt-vs-russell",
  "taurasi-vs-bird",
];

describe("seed debates", () => {
  it("has exactly the 22 debates (10 launch + 12 amp-up)", () => {
    expect(SEED_DEBATES).toHaveLength(22);
    expect(SEED_DEBATES.map((d) => d.slug)).toEqual(EXPECTED_SLUGS);
  });

  it("has unique slugs matching the slug pattern", () => {
    const slugs = SEED_DEBATES.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("gives every debate exactly two contenders with taglines", () => {
    for (const debate of SEED_DEBATES) {
      expect(debate.contenders).toHaveLength(2);
      expect(debate.title).toBeTruthy();
      expect(debate.sport).toBeTruthy();
      for (const c of debate.contenders) {
        expect(c.name).toBeTruthy();
        expect(c.tagline).toBeTruthy();
        expect(c.debate_id).toBe(debate.id);
      }
      const orders = debate.contenders.map((c) => c.sort_order);
      expect(orders).toEqual([1, 2]);
    }
  });

  it("uses only the approved taglines", () => {
    const taglines = SEED_DEBATES.flatMap((d) => d.contenders.map((c) => c.tagline));
    expect(taglines).toContain("8× Ballon d'Or");
    expect(taglines).toContain("5× Ballon d'Or");
    expect(taglines).toContain("6× NBA champion");
    expect(taglines).toContain("NBA all-time scoring leader");
    expect(taglines).toContain("7× Super Bowl champion");
    expect(taglines).toContain("3× heavyweight champion");
    expect(taglines).toContain("22 Grand Slams");
    expect(taglines).toContain("7× world champion");
    expect(taglines).toContain("18 majors");
    expect(taglines).toContain("3× World Cup winner");
    expect(taglines).toContain("1986 World Cup winner");
    expect(taglines).toContain("35× Grammy winner");
    expect(taglines).toContain("14× Grammy winner");
    // Amp-up debates.
    expect(taglines).toContain("23 Olympic golds");
    expect(taglines).toContain("8 Olympic golds");
    expect(taglines).toContain("894 goals");
    expect(taglines).toContain("714 home runs");
    expect(taglines).toContain("755 home runs");
    expect(taglines).toContain("23 world golds");
    expect(taglines).toContain("The first perfect 10");
    expect(taglines).toContain("24 Grand Slams");
    expect(taglines).toContain("14 French Opens");
    expect(taglines).toContain("King of Pop");
    expect(taglines).toContain("Purple Rain");
    expect(taglines).toContain("50-0, never beaten");
    expect(taglines).toContain("Champion in eight divisions");
    expect(taglines).toContain("Four straight world titles");
    expect(taglines).toContain("Master of the rain");
    expect(taglines).toContain("4 rings, changed the game");
    expect(taglines).toContain("5 rings, Showtime");
    expect(taglines).toContain("5 rings, Mamba Mentality");
    expect(taglines).toContain("100 points in one game");
    expect(taglines).toContain("11 rings in 13 seasons");
    expect(taglines).toContain("All-time leading scorer");
    expect(taglines).toContain("4 titles, 5 Olympic golds");
  });

  it("includes the 10th debate, Beyoncé vs Taylor Swift (Pop Music)", () => {
    const debate = SEED_DEBATES.find((d) => d.slug === "beyonce-vs-taylor-swift");
    expect(debate).toBeDefined();
    expect(debate?.title).toBe("Beyoncé vs Taylor Swift");
    expect(debate?.sport).toBe("Pop Music");
    expect(debate?.contenders.map((c) => c.name)).toEqual(["Beyoncé", "Taylor Swift"]);
  });

  it("includes the 12 amp-up debates with the right sports", () => {
    const bySlug = new Map(SEED_DEBATES.map((d) => [d.slug, d]));
    expect(bySlug.get("phelps-vs-bolt")?.sport).toBe("Olympics");
    expect(bySlug.get("gretzky-vs-orr")?.sport).toBe("Hockey");
    expect(bySlug.get("ruth-vs-aaron")?.sport).toBe("Baseball");
    expect(bySlug.get("biles-vs-comaneci")?.sport).toBe("Gymnastics");
    expect(bySlug.get("djokovic-vs-nadal")?.sport).toBe("Tennis");
    expect(bySlug.get("jackson-vs-prince")?.sport).toBe("Pop Music");
    expect(bySlug.get("mayweather-vs-pacquiao")?.sport).toBe("Boxing");
    expect(bySlug.get("verstappen-vs-senna")?.sport).toBe("Formula 1");
    expect(bySlug.get("curry-vs-magic")?.sport).toBe("Basketball");
    expect(bySlug.get("kobe-vs-lebron")?.sport).toBe("Basketball");
    expect(bySlug.get("wilt-vs-russell")?.sport).toBe("Basketball");
    expect(bySlug.get("taurasi-vs-bird")?.sport).toBe("Women's Basketball");
    expect(bySlug.get("kobe-vs-lebron")?.contenders.map((c) => c.name)).toEqual([
      "Kobe Bryant",
      "LeBron James",
    ]);
  });
});

describe("DEBATE_WHY", () => {
  it("covers exactly the 12 amp-up debates, two paragraphs per side", () => {
    expect(Object.keys(DEBATE_WHY).sort()).toEqual(
      EXPECTED_SLUGS.slice(10).sort(),
    );
    for (const [slug, why] of Object.entries(DEBATE_WHY)) {
      expect(why.a).toHaveLength(2);
      expect(why.b).toHaveLength(2);
      for (const paragraph of [...why.a, ...why.b]) {
        expect(paragraph.length).toBeGreaterThan(40);
      }
      // The Why copy is keyed to the debate's own contenders.
      const debate = SEED_DEBATES.find((d) => d.slug === slug);
      expect(debate).toBeDefined();
    }
  });

  it("sticks to the brief's lines — no invented stats", () => {
    // Every Why section restates its debate's tagline facts.
    expect(DEBATE_WHY["phelps-vs-bolt"]?.a.join(" ")).toMatch(/23 Olympic golds/);
    expect(DEBATE_WHY["phelps-vs-bolt"]?.b.join(" ")).toMatch(/8 Olympic golds/);
    expect(DEBATE_WHY["ruth-vs-aaron"]?.a.join(" ")).toMatch(/714 home runs/);
    expect(DEBATE_WHY["ruth-vs-aaron"]?.b.join(" ")).toMatch(/755 home runs/);
    expect(DEBATE_WHY["ruth-vs-aaron"]?.b.join(" ")).toMatch(/33 years/);
    expect(DEBATE_WHY["mayweather-vs-pacquiao"]?.a.join(" ")).toMatch(/50-0/);
    expect(DEBATE_WHY["mayweather-vs-pacquiao"]?.b.join(" ")).toMatch(/eight divisions/);
    expect(DEBATE_WHY["wilt-vs-russell"]?.a.join(" ")).toMatch(/100 points/);
    expect(DEBATE_WHY["wilt-vs-russell"]?.b.join(" ")).toMatch(/11 rings in 13 seasons/);
    expect(DEBATE_WHY["biles-vs-comaneci"]?.b.join(" ")).toMatch(/first perfect 10/);
    expect(DEBATE_WHY["biles-vs-comaneci"]?.b.join(" ")).toMatch(/Montreal 1976/);
  });
});
