import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const card = readFileSync(new URL("../components/DebateCard.tsx", import.meta.url), "utf8");
const page = readFileSync(new URL("../components/DebatePage.tsx", import.meta.url), "utf8");
const comments = readFileSync(new URL("../components/DebateComments.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const schema = readFileSync(new URL("../../supabase/schema.sql", import.meta.url), "utf8");
const flairSql = readFileSync(
  new URL("../../supabase/add-comment-vote-flairs.sql", import.meta.url),
  "utf8",
);

describe("Championship Arena styling", () => {
  it("uses the violet canvas + fuchsia-vs-cyan system", () => {
    expect(css).toMatch(/--color-canvas: #150f2e/);
    expect(css).toMatch(/--color-rival-a: #d946ef/);
    expect(css).toMatch(/--color-rival-b: #22d3ee/);
    expect(card).toMatch(/bg-rival-a/);
    expect(card).toMatch(/bg-rival-b/);
    expect(page).toMatch(/bg-rival-a/);
    expect(page).toMatch(/bg-rival-b/);
  });

  it("uses a condensed athletic headline face", () => {
    expect(css).toMatch(/--font-display: "Oswald"/);
    expect(page).toMatch(/font-display/);
    expect(card).toMatch(/font-display/);
  });

  it("gives duel cards the glassmorphic treatment", () => {
    expect(card).toMatch(/border-white\/10/);
    expect(card).toMatch(/backdrop-blur-md/);
    expect(card).toMatch(/bg-white\/\[0\.03\]/);
  });

  it("spots the leader with a radial spotlight and a badge", () => {
    expect(css).toMatch(/\.arena-spotlight/);
    expect(card).toMatch(/arena-spotlight/);
    expect(card).toMatch(/👑 Leads/);
    expect(page).toMatch(/arena-spotlight/);
    expect(page).toMatch(/👑 Leads/);
  });

  it("marks the live feed with a pulsing LIVE dot", () => {
    expect(css).toMatch(/@keyframes live-dot/);
    expect(css).toMatch(/\.live-dot/);
    expect(card).toMatch(/live-dot/);
  });
});

describe("Tale of the Tape", () => {
  it("exists on the debate page and surfaces only the established facts", () => {
    expect(page).toMatch(/Tale of the Tape/);
    // Each contender's headline is the tagline already in the data.
    expect(page).toMatch(/contender\.tagline/);
    // The amp-up "Why" case is folded in — no new stats are invented.
    expect(page).toMatch(/DEBATE_WHY/);
    expect(page).not.toMatch(/14,?820/);
  });

  it("keeps the breadcrumb (Home / debate title)", () => {
    expect(page).toMatch(/aria-label="Breadcrumb"/);
    expect(page).toMatch(/href="#\/"/);
  });
});

describe("vote confetti + animated counter", () => {
  it("fires a confetti burst on a successful vote", () => {
    expect(existsSync(new URL("../components/ConfettiBurst.tsx", import.meta.url))).toBe(true);
    expect(page).toMatch(/ConfettiBurst/);
    expect(page).toMatch(/setShowConfetti\(true\)/);
    expect(css).toMatch(/@keyframes confetti-burst/);
  });

  it("animates the vote counts and percentages instead of jumping", () => {
    expect(existsSync(new URL("../components/AnimatedNumber.tsx", import.meta.url))).toBe(true);
    expect(page).toMatch(/AnimatedNumber/);
    expect(page).toMatch(/<AnimatedNumber value=\{pct\?\.(votes|percent)/);
  });
});

describe("comment vote flairs", () => {
  it("shows a 'Voted for X' flair in the contender's colour", () => {
    expect(comments).toMatch(/Voted for \{shortName\(votedFor\.name\)\}/);
    expect(comments).toMatch(/voted_contender_id/);
    expect(comments).toMatch(/myVote/);
    expect(comments).toMatch(/bg-rival-a/);
    expect(comments).toMatch(/bg-rival-b/);
  });

  it("the flair SQL extends get_comments with a contender id only (no token)", () => {
    expect(flairSql).toMatch(/voted_contender_id uuid/);
    expect(flairSql).toMatch(/max\(v\.contender_id::text\)::uuid as voted_contender_id/);
    expect(flairSql).toMatch(/left join public\.votes v on v\.user_id = c\.user_id/);
    expect(flairSql).not.toMatch(/voter_token/);
    expect(flairSql).toMatch(/set search_path = ''/);
    expect(flairSql).toMatch(/revoke all on function public\.get_comments\(uuid\) from public, anon/);
    expect(flairSql).toMatch(/grant execute on function public\.get_comments\(uuid\) to anon, authenticated/);
    // The repo's canonical schema carries the same definition.
    expect(schema).toMatch(/voted_contender_id uuid/);
    expect(schema).toMatch(/max\(v\.contender_id::text\)::uuid as voted_contender_id/);
  });
});
