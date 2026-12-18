import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CONSENT_ACTIVE, HAS_ADS, HAS_ANALYTICS } from "../lib/consent";

// ---- Edit these before launch -------------------------------------------
const COMPANY = "Visiūm Studios";
const EMAIL = "hello@visiumstudios.com"; // confirm: footer uses .com, canonical is .co
const LAST_UPDATED = "18 December 2026";
const RETENTION = "up to 24 months"; // how long you keep enquiries
// --------------------------------------------------------------------------

function Section({ n, title, children }) {
  return (
    <section className="border-t border-white/10 py-10 md:py-12">
      <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
        {String(n).padStart(2, "0")}
      </p>
      <h2 className="mt-3 text-2xl tracking-tight text-white md:text-3xl">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-white/70">
        {children}
      </div>
    </section>
  );
}

function List({ items }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-white/30">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function Privacy() {
  useEffect(() => {
    const previous = document.title;
    document.title = `Privacy Policy | ${COMPANY}`;
    return () => {
      document.title = previous;
    };
  }, []);

  const mail = (
    <a
      href={`mailto:${EMAIL}`}
      className="text-white underline underline-offset-4"
    >
      {EMAIL}
    </a>
  );

  return (
    <main className="min-h-screen bg-[#0B0B0B] px-[var(--content-gutter)] pb-24 pt-32 text-white md:pt-44">
      <div className="mx-auto max-w-[720px]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
          Legal
        </p>
        <h1
          className="mt-4 tracking-tight"
          style={{ fontSize: "clamp(2.5rem, 7vw, 4.5rem)", lineHeight: 1 }}
        >
          Privacy Policy
        </h1>
        <p className="mt-6 text-sm text-white/50">
          Last updated {LAST_UPDATED}
        </p>
        <p className="mt-8 text-[15px] leading-relaxed text-white/70">
          This policy explains what personal data {COMPANY} collects through
          this website, why we collect it, and the choices you have.
        </p>

        <div className="mt-12">
          <Section n={1} title="Who we are">
            <p>
              {COMPANY} is a visual systems studio. We are responsible for the
              personal data collected through this website. For anything in this
              policy, contact us at {mail}.
            </p>
          </Section>

          <Section n={2} title="What we collect">
            <p>
              We collect personal data only when you send it to us through the
              contact, project brief or call booking forms:
            </p>
            <List
              items={[
                "Your name and email address",
                "Company name and role, if you provide them",
                "Project details, budget and timeline you choose to share",
                "Your preferred date and time, for call bookings",
                "The content of your message",
              ]}
            />
            <p>
              Our hosting provider also records basic technical data in server
              logs, such as IP address, browser type and the pages requested.
              This is used for security and keeping the site running.
            </p>
          </Section>

          <Section n={3} title="How we use it">
            <List
              items={[
                "To reply to your enquiry and discuss a possible project",
                "To schedule and hold calls you request",
                "To keep the site secure and working properly",
                "To meet legal obligations",
              ]}
            />
            <p>
              We rely on your consent when you submit a form, and on our
              legitimate interest in running a secure website. We do not sell
              your data and we do not use it for automated decision making.
            </p>
          </Section>

          <Section n={4} title="Cookies and similar technologies">
            {!CONSENT_ACTIVE ? (
              <p>
                This website does not currently use cookies for analytics or
                advertising. If that changes, we will update this policy and ask
                for your consent before anything non-essential loads.
              </p>
            ) : (
              <>
                <p>
                  We only load non-essential cookies after you agree. You can
                  accept all, decline all, or choose by category. Until you
                  choose, nothing non-essential loads.
                </p>
                <List
                  items={[
                    "Necessary: remembers your cookie choice in your browser's local storage. This is required for the site to respect your decision.",
                    ...(HAS_ANALYTICS
                      ? [
                          "Analytics: Google Analytics helps us understand how the site is used, such as which pages are visited and how visitors arrive.",
                        ]
                      : []),
                    ...(HAS_ADS
                      ? [
                          "Advertising: Google Ads tags measure how our ads perform, for example whether a visit led to an enquiry.",
                        ]
                      : []),
                  ]}
                />
                {HAS_ADS && (
                  <p>
                    If your browser sends a Global Privacy Control signal, we
                    treat it as a choice to decline advertising cookies.
                  </p>
                )}
                <p>
                  Your choice is stored for about six months, after which we ask
                  again.{" "}
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new Event("open-consent"))
                    }
                    className="text-white underline underline-offset-4"
                  >
                    Change your cookie settings
                  </button>{" "}
                  at any time. You can also clear cookies in your browser.
                </p>
              </>
            )}
          </Section>

          <Section n={5} title="Who we share data with">
            <p>
              We share data only with providers that help us run the site and
              handle your enquiries, under appropriate safeguards:
            </p>
            <List
              items={[
                "Our hosting and delivery provider",
                "Our email or form handling provider, which delivers your messages to us",
                ...(HAS_ANALYTICS || HAS_ADS
                  ? ["Google, for the analytics and advertising tools above"]
                  : []),
              ]}
            />
            <p>We may also disclose data where the law requires it.</p>
          </Section>

          <Section n={6} title="International transfers">
            <p>
              We work with clients worldwide and our providers may process data
              in countries other than your own. Where this happens, we rely on
              recognised safeguards such as standard contractual clauses or
              equivalent protections.
            </p>
          </Section>

          <Section n={7} title="How long we keep it">
            <p>
              We keep enquiries and project correspondence for {RETENTION},
              unless we start working together, in which case we keep the
              records needed for the project and our legal obligations. You can
              ask us to delete your data sooner.
            </p>
          </Section>

          <Section n={8} title="Your rights">
            <p>Depending on where you live, you may have the right to:</p>
            <List
              items={[
                "Access the personal data we hold about you",
                "Correct data that is inaccurate",
                "Delete your data",
                "Object to or restrict how we use it",
                "Receive a copy of your data in a portable format",
                "Withdraw consent at any time, without affecting earlier use",
                "Complain to your local data protection authority",
              ]}
            />
            <p>
              To use any of these rights, email {mail}. We aim to respond within
              30 days.
            </p>
          </Section>

          <Section n={9} title="Children">
            <p>
              This website is intended for businesses and is not directed at
              children. We do not knowingly collect personal data from anyone
              under 16.
            </p>
          </Section>

          <Section n={10} title="Changes to this policy">
            <p>
              We may update this policy from time to time. The date at the top
              shows when it last changed. If we make a material change, such as
              adding new tracking tools, we will ask for your consent again
              where required.
            </p>
          </Section>

          <Section n={11} title="Contact">
            <p>Questions or requests about your data: {mail}.</p>
          </Section>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <Link
            to="/"
            className="text-sm text-white/60 underline underline-offset-4 transition-colors hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
