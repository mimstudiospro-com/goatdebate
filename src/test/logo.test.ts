import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const appTsx = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");

describe("GOAT Debate logo mark", () => {
  it("the favicon is the refined goat mark, not the generic gold-G", () => {
    expect(indexHtml).toMatch(/<link rel="icon" type="image\/webp" href="\/goat-mark\.webp" \/>/);
    expect(indexHtml).not.toMatch(/favicon\.svg/);
  });

  it("the mark file exists in public/", () => {
    expect(existsSync(new URL("../../public/goat-mark.webp", import.meta.url))).toBe(true);
  });

  it("the header renders the mark next to the GOAT DEBATE wordmark", () => {
    expect(appTsx).toMatch(/<img\s+src="\/goat-mark\.webp"\s+alt="GOAT Debate"/);
    expect(appTsx).toMatch(/<span className="text-gold">GOAT<\/span> DEBATE/);
  });
});
