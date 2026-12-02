import { useState } from "react";
import { sharePickText, shareUrls } from "../lib/engagement";

/**
 * Share your pick — shown on a debate page right after voting, with
 * the live score: "I backed Jordan — 62% agree. What's your pick?"
 * Buttons for X, Facebook, and WhatsApp, plus copy link.
 */
export default function SharePick({
  pickedName,
  percent,
  debateUrl,
}: {
  pickedName: string;
  percent: number;
  debateUrl: string;
}) {
  const [copied, setCopied] = useState(false);
  const text = sharePickText(pickedName, percent);
  const urls = shareUrls(debateUrl, text);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(debateUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", debateUrl);
    }
  }

  const buttonClass =
    "rounded-full border border-line bg-panel-2 px-4 py-2 text-sm font-bold text-zinc-100 transition-colors hover:border-gold/60";

  return (
    <div className="rise mt-6 rounded-2xl border border-gold/40 bg-panel p-5 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Your pick is in</p>
      <p className="mx-auto mt-2 max-w-md text-lg font-black leading-snug tracking-tight text-white">
        {text}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <a href={urls.x} target="_blank" rel="noreferrer" className={buttonClass}>
          Share on X
        </a>
        <a href={urls.facebook} target="_blank" rel="noreferrer" className={buttonClass}>
          Share on Facebook
        </a>
        <a href={urls.whatsapp} target="_blank" rel="noreferrer" className={buttonClass}>
          Share on WhatsApp
        </a>
        <button type="button" onClick={() => void copyLink()} className={buttonClass}>
          {copied ? "Link copied ✓" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
