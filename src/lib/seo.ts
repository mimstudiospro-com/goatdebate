/** Per-route SEO: title, description, canonical URL and Open Graph
 * tags, updated in place as the user navigates. The static HTML in
 * index.html carries the home-page tags for crawlers and link
 * previews that do not run JavaScript; this keeps them in sync
 * once the app is running. */

import { SEED_DEBATES } from "./debates";
import type { Route } from "./routes";
import { routePath } from "./routes";

export const SITE_URL = "https://goatdebate.mimstudiospro.com";
// The generated 1200×630 share card (public/og-image.png) is staged
// locally but cannot be pushed through the text-only push route; it
// goes live via a web-UI upload, and this switches to /og-image.png
// then. Until then the goat mark is the share image.
export const OG_IMAGE = `${SITE_URL}/goat-mark.svg`;

const HOME_TITLE = "GOAT Debate — Settle it. Vote for your GOAT.";
const HOME_DESCRIPTION =
  "The Greatest GOAT Debate Website of All Time. Vote for your GOAT: Messi vs Ronaldo, Jordan vs LeBron, Beyoncé vs Taylor Swift, and more.";

function upsertMeta(key: string, value: string, attr: "name" | "property") {
  const selector = `meta[${attr}="${key}"]`;
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function upsertCanonical(url: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", url);
}

function upsertRobots(value: string | null) {
  const el = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (value === null) {
    el?.remove();
    return;
  }
  if (!el) {
    const created = document.createElement("meta");
    created.setAttribute("name", "robots");
    created.setAttribute("content", value);
    document.head.appendChild(created);
    return;
  }
  el.setAttribute("content", value);
}

function debateTitle(slug: string): string {
  return SEED_DEBATES.find((d) => d.slug === slug)?.title ?? slug;
}

/** Apply the route's title, description, canonical and OG tags. */
export function applyRouteMeta(route: Route) {
  let title = HOME_TITLE;
  let description = HOME_DESCRIPTION;
  let noindex = false;

  switch (route.view) {
    case "debate": {
      const name = debateTitle(route.slug);
      title = `${name} — GOAT Debate`;
      description = `Vote for your GOAT: ${name}. One vote per browser — make it count.`;
      break;
    }
    case "criteria":
      title = "GOAT of Criteria — GOAT Debate";
      description =
        "The monthly GOAT of Criteria contest: subscribe, comment, climb the leaderboard.";
      break;
    case "articles":
      title = "Articles — GOAT Debate";
      description = "The case for each GOAT, argued in full.";
      break;
    case "article":
      title = "Article — GOAT Debate";
      description = "The case for a GOAT, argued in full.";
      break;
    case "privacy":
      title = "Privacy — GOAT Debate";
      description = "How GOAT Debate handles votes, comments, accounts, and subscriptions.";
      break;
    case "terms":
      title = "Terms — GOAT Debate";
      description = "The terms for voting, commenting, and subscribing on GOAT Debate.";
      break;
    case "reset-password":
      title = "Reset password — GOAT Debate";
      description = HOME_DESCRIPTION;
      noindex = true;
      break;
    case "signin":
      title = "Sign in — GOAT Debate";
      description = HOME_DESCRIPTION;
      noindex = true;
      break;
    case "write":
    case "write-edit":
      title = "Write — GOAT Debate";
      description = HOME_DESCRIPTION;
      noindex = true;
      break;
    default:
      break;
  }

  const url = `${SITE_URL}${routePath(route)}`;
  document.title = title;
  upsertMeta("description", description, "name");
  upsertCanonical(url);
  upsertMeta("og:url", url, "property");
  upsertMeta("og:title", title, "property");
  upsertMeta("og:description", description, "property");
  upsertMeta("og:image", OG_IMAGE, "property");
  upsertMeta("twitter:title", title, "name");
  upsertMeta("twitter:description", description, "name");
  upsertMeta("twitter:image", OG_IMAGE, "name");
  upsertRobots(noindex ? "noindex, nofollow" : null);
}
