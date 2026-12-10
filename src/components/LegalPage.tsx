const CONTACT = "hello@mimstudiospro.com";

function Contact() {
  return (
    <p>
      Questions? Email{" "}
      <a href={`mailto:${CONTACT}`} className="font-bold text-gold underline underline-offset-4">
        {CONTACT}
      </a>
      .
    </p>
  );
}

export default function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const privacy = kind === "privacy";
  return (
    <article className="mx-auto max-w-3xl pb-4 pt-12">
      <h1 className="text-4xl font-black tracking-tight">{privacy ? "Privacy" : "Terms"}</h1>
      <p className="mt-2 text-sm text-zinc-500">
        GOAT Debate by mimstudiospro · Last updated December 10, 2026
      </p>
      <div className="mt-8 space-y-5 leading-relaxed text-zinc-400">
        {privacy ? (
          <>
            <p>
              GOAT Debate lets you vote in debates, read articles, and — with an account and a
              subscription — comment and enter the GOAT of Criteria contest.
            </p>
            <p>
              Voting does not require an account. To enforce one vote per browser per debate,
              your browser stores a random voter token, and your votes are recorded against
              that token (and against your account if you are signed in). Streaks and badges
              are stored in your browser. Clearing browser storage removes the token and that
              local activity.
            </p>
            <p>
              If you create an account with Google or email, the authentication provider
              (Supabase, using the shared mimstudiospro account system) processes your email
              address, display name, and sign-in session. Comments you post, and the name shown
              with them, are public. Contest points and leaderboard standings are public.
            </p>
            <p>
              Subscriptions are paid through Stripe. Stripe processes your payment details;
              GOAT Debate does not receive or store your full card number. We receive
              subscription status and plan information so commenting and contest features can
              recognize subscribers.
            </p>
            <p>
              We do not sell personal information. Service providers that host the site,
              database, authentication, and payments may process technical data, such as IP
              addresses and request logs, to deliver and secure those services.
            </p>
            <p>
              To ask about information connected to your account, or to request its deletion,
              contact us. Public comments or votes may need to be handled separately, and
              deleting an account does not cancel a Stripe subscription by itself — cancel the
              subscription first or ask us to help.
            </p>
          </>
        ) : (
          <>
            <p>
              GOAT Debate is an entertainment site by mimstudiospro: vote in debates, read
              articles, comment, and compete in the GOAT of Criteria contest. Results reflect
              visitor votes and opinion, not official rankings.
            </p>
            <p>
              One vote per browser per debate; you may change your vote. Do not manipulate
              votes, points, or the leaderboard, impersonate others, harass people, post
              unlawful or abusive comments, or interfere with the site. Comments may be
              removed and accounts restricted for breaking these rules.
            </p>
            <p>
              Commenting and contest entry require a paid subscription ($1/month or $10/year,
              as shown at checkout) processed by Stripe. Subscriptions renew until cancelled;
              you can manage or cancel through Stripe&apos;s customer portal. Cancelling stops
              future renewals and access normally continues until the end of the paid period.
              Prices and contest rules may change going forward.
            </p>
            <p>
              You keep ownership of comments you post and give mimstudiospro permission to
              display them on the site. Site content, branding, and articles belong to
              mimstudiospro or their respective owners.
            </p>
            <p>
              GOAT Debate is provided as-is, without warranties. To the extent allowed by law,
              mimstudiospro is not liable for losses arising from use of the site, vote or
              contest outcomes, or the site being unavailable. These terms may be updated; the
              date above will change when they are.
            </p>
          </>
        )}
        <Contact />
      </div>
    </article>
  );
}
