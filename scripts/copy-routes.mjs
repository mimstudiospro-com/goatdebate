/** postbuild: serve clean paths on GitHub Pages.
 *
 * GitHub Pages serves only static files, so a clean path like
 * /debate/jordan-vs-lebron needs a real file there. This copies the
 * built index.html to every indexable route — all 22 debate pages,
 * /criteria and /articles — so each URL serves the app directly.
 * The app then normalizes the clean path to its hash form on load.
 *
 * Slugs are read from src/lib/debates.ts (the same source the app
 * renders from), so a new debate gets its page automatically.
 */
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const indexHtml = join(dist, "index.html");

let index;
try {
  index = readFileSync(indexHtml);
} catch {
  console.error("copy-routes: dist/index.html not found — run vite build first");
  process.exit(1);
}

const debatesSource = readFileSync(join(root, "src/lib/debates.ts"), "utf8");
const slugs = [...debatesSource.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
const uniqueSlugs = [...new Set(slugs)];
if (uniqueSlugs.length === 0) {
  console.error("copy-routes: no debate slugs found in src/lib/debates.ts");
  process.exit(1);
}

const routes = [
  ...uniqueSlugs.map((slug) => `debate/${slug}`),
  "criteria",
  "articles",
];

for (const route of routes) {
  const dir = join(dist, route);
  mkdirSync(dir, { recursive: true });
  copyFileSync(indexHtml, join(dir, "index.html"));
}

console.log(`copy-routes: index.html copied to ${routes.length} routes`);
