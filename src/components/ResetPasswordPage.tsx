import { useState } from "react";
import { updatePassword, useSession } from "../lib/auth";
import { supabaseConfigured } from "../lib/supabase";

/**
 * Landing page for the password-reset email link
 * (`#/reset-password`). The PKCE `?code=` in the URL is exchanged
 * for a recovery session by the Supabase client on load
 * (detectSessionInUrl), so by the time useSession settles, a valid
 * link means a signed-in user who can set a new password. No
 * session means the link expired, was already used, or was opened
 * in a different browser than the one that requested it (the PKCE
 * verifier lives in that browser's auth storage) — say so plainly
 * and point at requesting a fresh link. A normally signed-in user
 * who navigates here can also change their password; that is the
 * same updateUser call.
 */
export default function ResetPasswordPage() {
  const { user, loading } = useSession();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit() {
    if (busy) return;
    if (password.length < 8) {
      setError("Your new password needs at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await updatePassword(password);
      setDone(true);
      setPassword("");
      setConfirmPassword("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Couldn't update your password — request a new reset link and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-gold focus:outline-none disabled:opacity-50";
  const labelClass =
    "block text-xs font-bold uppercase tracking-[0.18em] text-zinc-400";

  return (
    <section className="mx-auto max-w-md pt-10 sm:pt-14">
      <h1 className="text-center text-4xl font-black tracking-tight">
        Reset <span className="text-gold">password</span>
      </h1>

      {loading ? (
        <p className="mt-8 text-center text-sm text-zinc-400">
          Checking your reset link…
        </p>
      ) : done ? (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-4 text-center sm:p-5">
          <p className="text-sm text-gold">
            Password updated. You're signed in — this password now works
            on GOAT Debate and every mimstudiospro site.
          </p>
          <a
            href="#/"
            className="mt-5 block w-full rounded-full bg-gold py-3 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep"
          >
            Back to the debates
          </a>
        </div>
      ) : !user ? (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-4 text-center sm:p-5">
          <p className="text-sm leading-relaxed text-zinc-300">
            {supabaseConfigured
              ? "This reset link has expired, was already used, or was opened in a different browser than the one that requested it. Request a fresh link and open it in that same browser."
              : "Sign-in opens once the database is connected."}
          </p>
          <a
            href="#/signin"
            className="mt-5 block w-full rounded-full bg-gold py-3 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep"
          >
            Request a new link
          </a>
        </div>
      ) : (
        <form
          className="mt-8 rounded-2xl border border-line bg-panel p-4 sm:p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <p className="text-sm text-zinc-400">
            Pick a new password for your mimstudiospro account. It will
            work on every mimstudiospro site.
          </p>
          <label className={`${labelClass} mt-4`} htmlFor="reset-password">
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            value={password}
            disabled={busy}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className={inputClass}
          />
          <label className={`${labelClass} mt-4`} htmlFor="reset-password-confirm">
            Confirm password
          </label>
          <input
            id="reset-password-confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            disabled={busy}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your new password"
            className={inputClass}
          />
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-red-500/50 bg-red-950 px-3 py-2 text-sm text-red-200"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 w-full rounded-full bg-gold py-3 text-sm font-black uppercase tracking-wide text-black transition-colors hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Hold on…" : "Update password"}
          </button>
        </form>
      )}
    </section>
  );
}
