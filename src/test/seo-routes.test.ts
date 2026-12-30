import { describe, expect, it } from "vitest";
import { parseHash, parsePathname, parseRoutePath, routePath } from "../lib/routes";

describe("parseRoutePath", () => {
  it("parses debate, criteria and articles paths", () => {
    expect(parseRoutePath("debate/jordan-vs-lebron")).toEqual({
      view: "debate",
      slug: "jordan-vs-lebron",
    });
    expect(parseRoutePath("criteria")).toEqual({ view: "criteria" });
    expect(parseRoutePath("articles")).toEqual({ view: "articles" });
  });

  it("falls back to home for unknown paths", () => {
    expect(parseRoutePath("nope")).toEqual({ view: "home" });
    expect(parseRoutePath("")).toEqual({ view: "home" });
  });
});

describe("parseHash", () => {
  it("still parses hash routes exactly as before", () => {
    expect(parseHash("#/debate/messi-vs-ronaldo")).toEqual({
      view: "debate",
      slug: "messi-vs-ronaldo",
    });
    expect(parseHash("#/criteria")).toEqual({ view: "criteria" });
    expect(parseHash("#/signin")).toEqual({ view: "signin" });
    expect(parseHash("#/reset-password")).toEqual({ view: "reset-password" });
    expect(parseHash("#/privacy")).toEqual({ view: "privacy" });
    expect(parseHash("#/terms")).toEqual({ view: "terms" });
    expect(parseHash("")).toEqual({ view: "home" });
  });
});

describe("parsePathname", () => {
  it("parses clean paths", () => {
    expect(parsePathname("/debate/jordan-vs-lebron")).toEqual({
      view: "debate",
      slug: "jordan-vs-lebron",
    });
    expect(parsePathname("/criteria")).toEqual({ view: "criteria" });
    expect(parsePathname("/articles")).toEqual({ view: "articles" });
  });

  it("returns null for the home path and unknown paths", () => {
    expect(parsePathname("/")).toBeNull();
    expect(parsePathname("/index.html")).toBeNull();
    expect(parsePathname("/nope")).toBeNull();
  });
});

describe("routePath", () => {
  it("gives the canonical clean path for each route", () => {
    expect(routePath({ view: "home" })).toBe("/");
    expect(routePath({ view: "debate", slug: "jordan-vs-lebron" })).toBe(
      "/debate/jordan-vs-lebron",
    );
    expect(routePath({ view: "criteria" })).toBe("/criteria");
    expect(routePath({ view: "articles" })).toBe("/articles");
    expect(routePath({ view: "privacy" })).toBe("/privacy");
    expect(routePath({ view: "terms" })).toBe("/terms");
    expect(routePath({ view: "reset-password" })).toBe("/reset-password");
  });
});
