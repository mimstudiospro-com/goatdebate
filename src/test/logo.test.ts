import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const appTsx = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const faviconSvg = readFileSync(new URL("../../public/favicon.svg", import.meta.url), "utf8");

describe("GOAT Debate logo mark", () => {
  it("the favicon is the Golden Crowned Horns & Shield SVG", () => {
    expect(indexHtml).toMatch(/<link rel="icon" type="image\/svg\+xml" href="\/goat-mark\.svg" \/>/);
    expect(indexHtml).not.toMatch(/goat-mark\.webp/);
  });

  it("the favicon file exists and is the crowned-horns shield", () => {
    expect(existsSync(new URL("../../public/favicon.svg", import.meta.url))).toBe(true);
    expect(faviconSvg).toContain('id="goatGold"');
    expect(faviconSvg).toContain("M22 20 L27 25 L32 17 L37 25 L42 20 L40 28 L24 28 Z");
    expect(faviconSvg).toContain("M27 33 L32 49 L37 33 Z");
  });

  it("the old line-art goat mark is gone", () => {
    expect(existsSync(new URL("../../public/goat-mark.webp", import.meta.url))).toBe(false);
    expect(appTsx).not.toMatch(/goat-mark\.webp/);
  });

  it("the header renders the mark next to the GOAT DEBATE wordmark", () => {
    expect(appTsx).toMatch(/src="\/goat-mark\.svg"\s+alt="GOAT Debate"/);
    expect(appTsx).toMatch(/<span className="text-gradient">GOAT<\/span> DEBATE/);
  });

  it("the footer renders the mark next to the GOAT Debate name", () => {
    expect(appTsx).toMatch(/<img src="\/goat-mark\.svg" alt="" aria-hidden="true" className="h-5 w-5" \/>/);
  });
});
