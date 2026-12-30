/** Hash routes for the app. Pure function of the hash string, so it
 * is unit-testable without a browser.
 *
 * The site also serves clean paths (/debate/jordan-vs-lebron) as
 * entry points: the build copies index.html to each route, and the
 * app normalizes a clean pathname to its hash form on load. Search
 * engines get indexable URLs; the app keeps one router. */

export type Route =
  | { view: "home" }
  | { view: "debate"; slug: string }
  | { view: "signin" }
  | { view: "reset-password" }
  | { view: "articles" }
  | { view: "article"; slug: string }
  | { view: "write" }
  | { view: "write-edit"; id: string }
  | { view: "criteria" }
  | { view: "privacy" }
  | { view: "terms" };

const SLUG = "[a-z0-9-]+";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Parse a bare route path (no leading `#/` or `/`). */
export function parseRoutePath(path: string): Route {
  let match = path.match(new RegExp(`^debate/(${SLUG})$`));
  if (match) return { view: "debate", slug: match[1] };
  if (path === "signin") return { view: "signin" };
  if (path === "reset-password") return { view: "reset-password" };
  if (path === "criteria") return { view: "criteria" };
  if (path === "privacy") return { view: "privacy" };
  if (path === "terms") return { view: "terms" };
  if (path === "articles") return { view: "articles" };
  match = path.match(new RegExp(`^articles/(${SLUG})$`));
  if (match) return { view: "article", slug: match[1] };
  if (path === "write") return { view: "write" };
  match = path.match(new RegExp(`^write/(${UUID})$`, "i"));
  if (match) return { view: "write-edit", id: match[1].toLowerCase() };
  return { view: "home" };
}

export function parseHash(hash: string): Route {
  return parseRoutePath(hash.replace(/^#\/?/, ""));
}

/** Parse window.location.pathname. Returns null for the bare home
 * path ("/" or "/index.html") and for unknown paths, so the caller
 * can leave the URL alone. */
export function parsePathname(pathname: string): Route | null {
  const path = pathname.replace(/^\//, "").replace(/\/index\.html$/, "");
  if (path === "" || path === "index.html") return null;
  const route = parseRoutePath(path);
  return route.view === "home" ? null : route;
}

/** The clean, shareable path for a route — the canonical URL form. */
export function routePath(route: Route): string {
  switch (route.view) {
    case "home":
      return "/";
    case "debate":
      return `/debate/${route.slug}`;
    case "signin":
      return "/signin";
    case "reset-password":
      return "/reset-password";
    case "criteria":
      return "/criteria";
    case "privacy":
      return "/privacy";
    case "terms":
      return "/terms";
    case "articles":
      return "/articles";
    case "article":
      return `/articles/${route.slug}`;
    case "write":
      return "/write";
    case "write-edit":
      return `/write/${route.id}`;
  }
}
