import { useEffect, useState } from "react";
import { fetchAllDebates } from "./lib/api";
import type { DebateWithTally } from "./lib/api";
import {
  consumeOAuthReturn,
  fetchIsAdmin,
  getDisplayName,
  parseAuthRedirectError,
  signOut,
  useSession,
} from "./lib/auth";
import { parseHash, parsePathname } from "./lib/routes";
import type { Route } from "./lib/routes";
import { applyRouteMeta } from "./lib/seo";
import { supabaseConfigured } from "./lib/supabase";
import { getVoterToken, formatVotes } from "./lib/votes";
import { SPORT_FILTERS, sportCategory, sportIcon } from "./lib/debates";
import type { SportFilter } from "./lib/debates";
import AnimatedNumber from "./components/AnimatedNumber";
import DebateCard from "./components/DebateCard";
import DebatePage from "./components/DebatePage";
import SignInPage from "./components/SignInPage";
import ResetPasswordPage from "./components/ResetPasswordPage";
import ArticleList from "./components/ArticleList";
import ArticlePage from "./components/ArticlePage";
import ArticleEditor from "./components/ArticleEditor";
import CriteriaPage from "./components/CriteriaPage";
import { CriteriaHomeSection } from "./components/CriteriaBoard";
import StreakCard from "./components/StreakCard";
import VoteOfTheDay from "./components/VoteOfTheDay";
import LegalPage from "./components/LegalPage";
import Reveal from "./components/Reveal";

function routeFromHash(): Route {
  // A failed auth redirect (expired reset/confirmation link, denied
  // OAuth) arrives with error params instead of a session, and the
  // error fragment replaces the route hash. Stash a plain-language
  // message for the sign-in page (which opens in forgot-password
  // mode) instead of silently landing on the home page.
  const authError = parseAuthRedirectError(
    window.location.hash,
    window.location.search,
  );
  if (authError) {
    try {
      window.sessionStorage.setItem("goatdebate-auth-error", authError);
    } catch {
      // Storage unavailable — sign-in still opens, just without the note.
    }
    window.history.replaceState(null, "", "#/signin");
    return { view: "signin" };
  }
  // Clean-path entry point (e.g. /debate/jordan-vs-lebron from a
  // search result or a shared link): the build serves index.html at
  // that path, so normalize it to the hash form the router uses.
  // The query string is preserved before the hash so a PKCE auth
  // code landing on a clean path (e.g. /reset-password?code=…)
  // stays where the Supabase client expects it.
  const clean = parsePathname(window.location.pathname);
  if (clean) {
    const hash = `#/${window.location.pathname.replace(/^\//, "")}`;
    window.history.replaceState(null, "", `/${window.location.search}${hash}`);
    return clean;
  }
  return parseHash(window.location.hash);
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash);
  const [items, setItems] = useState<DebateWithTally[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { user } = useSession();
  const [isAdmin, setIsAdmin] = useState(false);
  // Championship Arena: which sport's debates to show on the homepage.
  const [filter, setFilter] = useState<SportFilter>("All");

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Per-route title, description, canonical and OG tags.
  useEffect(() => {
    applyRouteMeta(route);
  }, [route]);

  useEffect(() => {
    let cancelled = false;
    void fetchAllDebates(getVoterToken())
      .then((all) => {
        if (!cancelled) setItems(all);
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Failed to load debates");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // After a Google OAuth callback lands on the bare origin (no hash),
  // take the user back to the page they were on when they clicked
  // "Continue with Google" — or home when there was none. Only when
  // the URL has no hash: a stale key from an abandoned attempt must
  // not yank the user away from wherever they are.
  useEffect(() => {
    if (!user) return;
    const hash = window.location.hash;
    if (hash && hash !== "#/" && hash !== "#/signin") return;
    const backTo = consumeOAuthReturn();
    if (backTo && backTo !== hash) {
      window.location.hash = backTo;
    }
  }, [user]);

  // Admin status is a UI convenience only — RLS enforces article
  // writes server-side regardless of what the header shows.
  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    void fetchIsAdmin(user?.id ?? null).then((admin) => {
      if (!cancelled) setIsAdmin(admin);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="min-h-screen bg-canvas text-zinc-100">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4">
          <div className="flex flex-col gap-1">
            <a href="#/" className="flex items-center gap-2">
              <img
                src="/goat-mark.svg"
                alt="GOAT Debate"
                className="h-8 w-8"
              />
              <span className="whitespace-nowrap text-2xl font-black tracking-tight">
                <span className="text-gradient">GOAT</span> DEBATE
              </span>
            </a>
            <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 lg:block">
              Settle it. Vote for your GOAT.
            </span>
          </div>
          <nav className="flex w-full items-center justify-between gap-4 text-sm font-bold sm:w-auto sm:justify-start">
            <a href="#/criteria" className="text-zinc-300 hover:text-gold">
              Criteria
            </a>
            <a href="#/articles" className="text-zinc-300 hover:text-gold">
              Articles
            </a>
            {isAdmin && (
              <a href="#/write" className="text-zinc-300 hover:text-gold">
                Write
              </a>
            )}
            {user ? (
              <>
                <span className="hidden max-w-40 truncate text-xs text-zinc-500 sm:block" title={user.email}>
                  {getDisplayName(user)}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="text-zinc-300 hover:text-gold"
                >
                  Sign out
                </button>
              </>
            ) : (
              <a href="#/signin" className="text-zinc-300 hover:text-gold">
                Sign in
              </a>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16">
        {route.view === "privacy" || route.view === "terms" ? (
          <LegalPage kind={route.view} />
        ) : route.view === "debate" ? (
          <div className="pt-6">
            <DebatePage slug={route.slug} votingEnabled={supabaseConfigured} />
          </div>
        ) : route.view === "signin" ? (
          <SignInPage />
        ) : route.view === "reset-password" ? (
          <ResetPasswordPage />
        ) : route.view === "criteria" ? (
          <CriteriaPage />
        ) : route.view === "articles" ? (
          <ArticleList />
        ) : route.view === "article" ? (
          <div className="pt-6">
            <ArticlePage slug={route.slug} />
          </div>
        ) : route.view === "write" || route.view === "write-edit" ? (
          <ArticleEditor
            articleId={route.view === "write-edit" ? route.id : null}
            user={user}
            isAdmin={isAdmin}
          />
        ) : (
          <>
            <section className="pb-8 pt-10 text-center sm:pt-14">
              {/* Live total-votes counter — computed from the real
                  tally RPCs, never a hardcoded number. */}
              <div className="hero-rise flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/40 bg-fuchsia-400/10 px-4 py-1.5 text-sm font-bold text-fuchsia-300">
                  <span className="live-dot inline-block h-2 w-2 rounded-full bg-red-500" />
                  LIVE ·{" "}
                  <AnimatedNumber
                    value={items.reduce((sum, it) => sum + it.tally.total, 0)}
                    format={(n) => formatVotes(n)}
                  />{" "}
                  votes cast
                </span>
              </div>
              <h1 className="hero-rise mt-5 font-display text-6xl font-semibold leading-[0.95] tracking-wide sm:text-8xl" style={{ animationDelay: "90ms" }}>
                WHO IS THE <span className="text-gradient">GOAT?</span>
              </h1>
              <p className="hero-rise mx-auto mt-4 max-w-md text-lg text-zinc-400" style={{ animationDelay: "180ms" }}>
                The Greatest GOAT Debate Website of All Time
              </p>
              <p className="hero-rise mx-auto mt-2 max-w-md text-sm text-zinc-500" style={{ animationDelay: "260ms" }}>
                Twenty-two debates. Zero mercy. One vote per browser — make it count.
              </p>
              {!supabaseConfigured && (
                <p className="mx-auto mt-5 max-w-md rounded-xl border border-line bg-panel px-4 py-3 text-sm text-zinc-300">
                  Voting opens once the database is connected.
                </p>
              )}
            </section>

            {loading ? (
              <p className="py-16 text-center text-zinc-400">Loading the debates…</p>
            ) : loadError ? (
              <p role="alert" className="py-16 text-center text-red-300">
                {loadError}
              </p>
            ) : (
              <>
                <Reveal><VoteOfTheDay items={items} /></Reveal>
                {/* Championship Arena: sport filter pills. */}
                <div
                  className="mt-10 flex flex-wrap justify-center gap-2"
                  role="group"
                  aria-label="Filter debates by sport"
                >
                  {SPORT_FILTERS.map((pill) => {
                    const count =
                      pill === "All"
                        ? items.length
                        : items.filter((it) => sportCategory(it.debate.sport) === pill).length;
                    const active = filter === pill;
                    return (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => setFilter(pill)}
                        aria-pressed={active}
                        className={`flex-1 basis-[28%] whitespace-nowrap rounded-full border px-4 py-2 text-center text-sm font-bold transition-all sm:flex-none sm:basis-auto ${
                          active
                            ? "border-transparent bg-gradient-to-r from-fuchsia-500 to-orange-400 text-black shadow-[0_0_16px_rgba(217,70,239,0.4)]"
                            : "border-white/15 bg-white/[0.03] text-zinc-300 hover:border-white/40 hover:text-white"
                        }`}
                      >
                        {sportIcon(pill)} {pill}{" "}
                        <span className={active ? "text-black/60" : "text-zinc-500"}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {items
                    .filter(
                      (item) => filter === "All" || sportCategory(item.debate.sport) === filter,
                    )
                    .map((item, i) => (
                      <Reveal key={item.debate.id} delay={Math.min(i, 5) * 60} className="h-full">
                        <DebateCard item={item} />
                      </Reveal>
                    ))}
                </div>
                <Reveal className="mt-10">
                  <StreakCard />
                </Reveal>
                <Reveal><CriteriaHomeSection /></Reveal>
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-4 py-6 text-sm text-zinc-500 sm:flex-row sm:items-center">
          <span className="flex min-w-0 items-center gap-2">
            <img src="/goat-mark.svg" alt="" aria-hidden="true" className="h-5 w-5" />
            <span>
              <span className="font-black text-zinc-300">GOAT Debate</span> — one vote per
              browser, per debate. Change your mind anytime.
              <span className="text-zinc-400"> No refunds on bad takes.</span>
            </span>
          </span>
          <span className="flex shrink-0 flex-wrap items-center gap-4">
            <a href="#/privacy" className="font-bold text-zinc-400 hover:text-gold">
              Privacy
            </a>
            <a href="#/terms" className="font-bold text-zinc-400 hover:text-gold">
              Terms
            </a>
            <span className="whitespace-nowrap">© {new Date().getFullYear()} mimstudiospro</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
