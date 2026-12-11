import { useCallback, useEffect, useRef, useState } from "react";
import { castVote, fetchAllDebates } from "../lib/api";
import type { DebateWithTally } from "../lib/api";
import { useSession } from "../lib/auth";
import { computePercentages, formatVotes, getVoterToken } from "../lib/votes";
import { DEBATE_WHY, initials, shortName, sportCategory, sportIcon } from "../lib/debates";
import { recordVote } from "../lib/engagement";
import AnimatedNumber from "./AnimatedNumber";
import ConfettiBurst from "./ConfettiBurst";
import DebateComments from "./DebateComments";
import DebateLeaderboard from "./DebateLeaderboard";
import SharePick from "./SharePick";

export default function DebatePage({
  slug,
  votingEnabled,
}: {
  slug: string;
  votingEnabled: boolean;
}) {
  const [item, setItem] = useState<DebateWithTally | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  // Confetti fires on a successful vote; the key re-mounts the burst.
  const [confettiKey, setConfettiKey] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const confettiTimer = useRef<number | null>(null);
  // A signed-in fan's vote also counts toward their GOAT of Criteria
  // points (1 point per debate per month). Anonymous votes count for
  // the tally only — the user id is what links a vote to a fan.
  const { user } = useSession();

  // Sequence guard: polling every 10s can overlap a slow load, and a
  // slug change mid-flight must not let the old debate overwrite the new.
  const loadSeq = useRef(0);
  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    try {
      const all = await fetchAllDebates(getVoterToken());
      if (seq !== loadSeq.current) return;
      const found = all.find((d) => d.debate.slug === slug);
      setItem(found ?? null);
      setLoadError(null);
    } catch (e) {
      if (seq !== loadSeq.current) return;
      setLoadError(e instanceof Error ? e.message : "Failed to load this debate");
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  // Live results: refetch every 10s while the page is open.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 10_000);
    return () => window.clearInterval(id);
  }, [load]);

  useEffect(() => {
    return () => {
      if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
    };
  }, []);

  async function vote(contenderId: string) {
    if (!votingEnabled || voting || !item) return;
    setVoting(true);
    setVoteError(null);
    try {
      await castVote(item.debate.id, contenderId, getVoterToken(), user?.id ?? null);
      // A successful vote feeds the streak and the First Vote badge.
      recordVote();
      setConfettiKey((k) => k + 1);
      setShowConfetti(true);
      if (confettiTimer.current !== null) window.clearTimeout(confettiTimer.current);
      confettiTimer.current = window.setTimeout(() => setShowConfetti(false), 1000);
      await load();
    } catch (e) {
      setVoteError(e instanceof Error ? e.message : "Your vote did not go through — try again.");
    } finally {
      setVoting(false);
    }
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-zinc-400">Loading the debate…</p>;
  }
  if (loadError || !item) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">{loadError ?? "Debate not found."}</p>
        <a href="#/" className="mt-4 inline-block text-amber-400 underline">
          ← Back to all debates
        </a>
      </div>
    );
  }

  const { debate, tally, myVote } = item;
  const [a, b] = debate.contenders;
  const pcts = computePercentages(tally, [a.id, b.id]);
  const pctById = new Map(pcts.map((p) => [p.contenderId, p]));
  const why = DEBATE_WHY[debate.slug];
  const myPick = myVote ? (myVote === a.id ? a : b) : null;
  const myPct = myPick ? (pctById.get(myPick.id)?.percent ?? 0) : 0;
  const leader =
    tally.total === 0
      ? null
      : (tally.counts[a.id] ?? 0) === (tally.counts[b.id] ?? 0)
        ? null
        : (tally.counts[a.id] ?? 0) > (tally.counts[b.id] ?? 0)
          ? a
          : b;
  const category = sportCategory(debate.sport);

  const card = (c: typeof a, rival: "a" | "b") => {
    const pct = pctById.get(c.id);
    const isMine = myVote === c.id;
    const other = c.id === a.id ? b : a;
    const isLeader = leader?.id === c.id;
    const accent =
      rival === "a"
        ? {
            bar: "bg-rival-a shadow-[0_0_10px_rgba(245,158,11,0.55)]",
            button: "bg-rival-a text-black hover:bg-amber-500",
            badge: "bg-rival-a text-black",
            text: "text-rival-a",
            ring: "border-rival-a/60",
            glow: "#f59e0b",
          }
        : {
            bar: "bg-rival-b shadow-[0_0_10px_rgba(6,182,212,0.55)]",
            button: "bg-rival-b text-black hover:bg-cyan-500",
            badge: "bg-rival-b text-black",
            text: "text-rival-b",
            ring: "border-rival-b/60",
            glow: "#06b6d4",
          };
    return (
      <div
        key={c.id}
        className={`rise relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.03] p-6 backdrop-blur-md ${
          isMine ? `${accent.ring} bg-white/[0.05]` : "border-white/10"
        }`}
      >
        {isLeader && (
          <div
            aria-hidden="true"
            className="arena-spotlight pointer-events-none absolute inset-0"
            style={{ ["--spot-color" as string]: accent.glow }}
          />
        )}
        <div className="relative flex items-start justify-between gap-3">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-semibold ${
              rival === "a" ? "bg-rival-a text-black" : "bg-rival-b text-black"
            }`}
          >
            {initials(c.name)}
          </div>
          <div className="flex flex-col items-end gap-2">
            {isLeader && (
              <span className={`rounded-full ${accent.badge} px-3 py-1 text-[11px] font-black uppercase tracking-wider`}>
                👑 Leads
              </span>
            )}
            {isMine && (
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black uppercase tracking-wider text-black">
                Your vote
              </span>
            )}
          </div>
        </div>
        <h2 className="relative mt-4 font-display text-2xl font-semibold leading-tight tracking-wide sm:text-3xl">
          {c.name}
        </h2>
        <p className="relative mb-5 mt-1 text-zinc-400">{c.tagline}</p>

        <button
          type="button"
          disabled={!votingEnabled || voting}
          onClick={() => void vote(c.id)}
          className={`relative mt-auto w-full rounded-full py-3 text-base font-black uppercase tracking-wide transition-all hover:scale-[1.02] active:scale-[0.99] ${
            isMine ? "bg-zinc-700 text-zinc-300" : accent.button
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {isMine ? "Locked in — tap to switch sides" : voting ? "Voting…" : `Vote ${shortName(c.name)}`}
        </button>
        {isMine && (
          <p className="relative mt-2 text-center text-xs text-zinc-400">
            Changed your mind? Tap {shortName(other.name)} below — no judgment.
          </p>
        )}

        <div className="relative mt-6">
          <div className="flex justify-between text-sm font-bold">
            <span>
              <AnimatedNumber value={pct?.votes ?? 0} format={(n) => formatVotes(n)} /> votes
            </span>
            <span className={isMine ? accent.text : "text-zinc-300"}>
              <AnimatedNumber value={pct?.percent ?? 0} format={(n) => `${n}`} />%
            </span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className={`result-bar h-full ${accent.bar}`}
              style={{ width: `${pct?.percent ?? 0}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rise">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-zinc-400">
        <a href="#/" className="font-semibold hover:text-amber-400">
          Home
        </a>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-zinc-200">{debate.title}</span>
      </nav>

      <div className="mt-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-zinc-200">
          {sportIcon(category)} {debate.sport}
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-none tracking-wide sm:text-5xl">
          {debate.title}
        </h1>
        <p className="mt-3 text-zinc-400">
          <AnimatedNumber value={tally.total} format={(n) => formatVotes(n)} />{" "}
          {tally.total === 1 ? "vote" : "votes"} so far
          {myVote ? " · you've picked your side" : " · your turn to weigh in"}
        </p>
      </div>

      {!votingEnabled && (
        <p className="mx-auto mt-6 max-w-md rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-zinc-300">
          Voting opens once the database is connected.
        </p>
      )}
      {voteError && (
        <p role="alert" className="mx-auto mt-6 max-w-md rounded-xl border border-red-500/50 bg-red-950 px-4 py-3 text-center text-sm text-red-200">
          {voteError}
        </p>
      )}

      <div className="relative mt-8 grid gap-4 sm:grid-cols-2">
        {showConfetti && <ConfettiBurst key={confettiKey} />}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-400 bg-canvas font-display text-sm font-bold text-amber-400 sm:flex">
          VS
        </div>
        {card(a, "a")}
        {card(b, "b")}
      </div>

      {/* Tale of the Tape — the head-to-head facts. Each contender's
          headline is the tagline already in the data; the amp-up
          debates add their "Why" case below it. No new stats. */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-wide">
          Tale of the Tape
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              { contender: a, paragraphs: why?.a ?? [] },
              { contender: b, paragraphs: why?.b ?? [] },
            ] as const
          ).map(({ contender, paragraphs }) => (
            <div
              key={contender.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md"
            >
              <h3 className="font-display text-lg font-semibold tracking-wide">
                {contender.name}
              </h3>
              <p
                className={`mt-1 text-sm font-bold ${
                  contender.id === a.id ? "text-rival-a" : "text-rival-b"
                }`}
              >
                {contender.tagline}
              </p>
              {paragraphs.map((paragraph, i) => (
                <p key={i} className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>

      {myPick && (
        <SharePick
          pickedName={myPick.name}
          percent={myPct}
          debateUrl={window.location.href}
        />
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => void share()}
          className="rounded-full border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-bold transition-colors hover:border-amber-400/60 hover:text-amber-400"
        >
          {copied ? "Link copied ✓ — go start an argument" : "Share this debate"}
        </button>
        <a href="#/" className="text-sm font-semibold text-zinc-400 hover:text-amber-400">
          See all debates →
        </a>
      </div>

      <DebateComments
        key={debate.id}
        debateId={debate.id}
        commentsEnabled={votingEnabled}
        myVote={myVote}
        contenders={[a, b]}
      />
      <DebateLeaderboard debateId={debate.id} />
    </div>
  );
}
