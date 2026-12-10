/** postbuild: serve clean paths on GitHub Pages.
 *
 * GitHub Pages serves only static files, so a clean path like
 * /debate/jordan-vs-lebron needs a real file there. This copies the
 * built index.html to every indexable route — all 22 debate pages,
 * /criteria and /articles — so each URL serves the app directly.
 * The app then normalizes the clean path to its hash form on load.
 *
 * Each copy gets that route's own title, description, canonical URL
 * and Open Graph/Twitter tags (the same strings src/lib/seo.ts
 * applies at runtime), so crawlers and link previews that do not
 * run JavaScript do not see the home page's tags on every route.
 *
 * Slugs and titles are read from src/lib/debates.ts (the same source
 * the app renders from), so a new debate gets its page automatically.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const indexHtml = join(dist, "index.html");
const SITE_URL = "https://goatdebate.mimstudiospro.com";

let index;
try {
  index = readFileSync(indexHtml, "utf8");
} catch {
  console.error("copy-routes: dist/index.html not found — run vite build first");
  process.exit(1);
}

const debatesSource = readFileSync(join(root, "src/lib/debates.ts"), "utf8");
const debates = [
  ...debatesSource.matchAll(/slug:\s*"([a-z0-9-]+)",\s*\n\s*title:\s*"([^"]+)"/g),
].map((m) => ({ slug: m[1], title: m[2] }));
const uniqueDebates = [...new Map(debates.map((d) => [d.slug, d])).values()];
if (uniqueDebates.length === 0) {
  console.error("copy-routes: no debate slugs found in src/lib/debates.ts");
  process.exit(1);
}

const routes = [
  ...uniqueDebates.map((d) => ({
    path: `debate/${d.slug}`,
    title: `${d.title} — GOAT Debate`,
    description: `Vote for your GOAT: ${d.title}. One vote per browser — make it count.`,
  })),
  {
    path: "criteria",
    title: "GOAT of Criteria — GOAT Debate",
    description:
      "The monthly GOAT of Criteria contest: subscribe, comment, climb the leaderboard.",
  },
  {
    path: "articles",
    title: "Articles — GOAT Debate",
    description: "The case for each GOAT, argued in full.",
  },
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setMeta(html, attr, key, value) {
  const pattern = new RegExp(`(${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!pattern.test(html)) {
    console.error(`copy-routes: meta ${key} not found in dist/index.html`);
    process.exit(1);
  }
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

for (const route of routes) {
  const url = `${SITE_URL}/${route.path}`;
  let html = index.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(route.title)}</title>`,
  );
  html = html.replace(
    /(<link rel="canonical" href=")[^"]*(")/,
    `$1${url}$2`,
  );
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", route.title);
  html = setMeta(html, "property", "og:description", route.description);
  html = setMeta(html, "name", "twitter:title", route.title);
  html = setMeta(html, "name", "twitter:description", route.description);
  html = setMeta(html, "name", "description", route.description);
  const dir = join(dist, route.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

console.log(`copy-routes: index.html copied to ${routes.length} routes`);
