import { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion as Motion } from "framer-motion";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import TextScramble from "../../shared/TextScramble";
import { Link } from "react-router-dom";

// Replace these with real details
const MANAGER = {
  name: "Jace Kayode, Founder & Director",
  role: "Your first conversation at Visiūm",
  src: "/assets/team/Jace O. Kayode.jpg",
};
const CONTACT_EMAIL = "hello@visiumstudios.co";
const BOOKING_URL = "/projectbriefform"; // the "Book a call" link shows once this is set

// Absolute link used in the confirmation email (a relative path won't work there)
const CALENDAR_URL = "https://cal.com/jacekayode/30min";

const PROMISES = ["A clear next step, even if we’re not the right fit"];

const UNSURE = "Not sure yet";
const SERVICES = [
  "Strategy & Identity",
  "Design",
  "Websites & Apps",
  "Motion, 3D & Video",
  "Photo & Content",
  "Social & Growth",
  UNSURE,
];
const BUDGETS = [
  "Under $2k",
  "$2k to $5k",
  "$5k to $15k",
  "$15k+",
  "Not sure yet",
];

const initialForm = {
  name: "",
  email: "",
  company: "",
  project: "",
  services: [],
  budget: "",
};

// Must match the section background so the button notch reads as a cut-out
const NOTCH_BG = "#0b0b0b";
const inverseCorner = {
  background: `radial-gradient(circle at 0 0, transparent 23.5px, ${NOTCH_BG} 24px)`,
};

const fieldLabel = "flex flex-col gap-1 text-sm text-black";
const fieldInput =
  "w-full border-b border-black/20 bg-transparent py-2 text-base text-black outline-none transition-colors placeholder:text-black/40 focus:border-black";

function Chip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-[13px] transition-colors ${
        selected
          ? "bg-black text-white"
          : "bg-black/[0.06] text-black hover:bg-black/10"
      }`}
    >
      {label}
    </button>
  );
}

function ContactSection({ onSubmit, standalone = false }) {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const ctaMorph = useMorphPointer();
  const ctaMagnetic = useMagnetic();

  const update = (changes) => {
    setForm((current) => ({ ...current, ...changes }));
    setSubmitted(false);
    setError(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    update({ [name]: value });
  };

  const handleServiceToggle = (service) => {
    const selected = form.services.includes(service);

    if (service === UNSURE) {
      update({ services: selected ? [] : [UNSURE] });
      return;
    }

    const others = form.services.filter((item) => item !== UNSURE);
    update({
      services: selected
        ? others.filter((item) => item !== service)
        : [...others, service],
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSending(true);
    setSubmitted(false);
    setError(false);

    try {
      await emailjs.send(
        "service_dngp5p9",
        "template_7l9xkee",
        {
          name: form.name,
          first_name: form.name.trim().split(/\s+/)[0] || "there",
          email: form.email,
          company: form.company || "Not provided",
          project: form.project,
          services: form.services.join(", "),
          budget: form.budget || "Not provided",
          deadline: "Not provided",
          booking_link: CALENDAR_URL,
        },
        "Z0kwV0vRdbvJqqVZ0",
      );

      onSubmit?.(form);

      setSubmitted(true);
      setForm(initialForm);
    } catch (error) {
      console.error("EmailJS Error:", error);
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      data-floating-cta-suppress
      className={`border-t border-white/10 bg-[#0b0b0b] pb-20 md:pb-32 ${standalone ? "page-intro" : "pt-20 md:pt-32"}`}
      aria-labelledby="contact-heading"
    >
      {standalone && (
        <div className="site-container mb-8 lg:hidden">
          <h1
            id="contact-heading"
            className="contact-heading page-intro-title max-w-[1250px] text-white"
          >
            <TextScramble>
              Let&apos;s talk about what you&apos;re building.
            </TextScramble>
          </h1>
          <p className="mt-2 max-w-sm text-base leading-relaxed text-white/50 md:mt-3">
            Tell us where it needs to go and what should feel different when it
            gets there.
          </p>
        </div>
      )}
      <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-14">
        <div className="flex flex-col justify-between gap-10 lg:sticky lg:top-28 lg:justify-start lg:gap-4">
          <div>
            {standalone && (
              <div className="hidden lg:block">
                <h1 className="contact-heading page-intro-title text-white">
                  Let&apos;s talk about
                  <br />
                  what you&apos;re building.
                </h1>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-white/50">
                  Tell us where it needs to go and what should feel different
                  when it gets there.
                </p>
              </div>
            )}
            {!standalone && (
              <p id="contact-heading" className="contact-heading page-intro-title text-white">
                <TextScramble>
                  Let&apos;s talk about
                  <br />
                  what you&apos;re building.
                </TextScramble>
              </p>
            )}
            {!standalone && (
              <p className="mt-2 max-w-sm text-base leading-relaxed text-white/50 md:mt-3">
                Tell us where it needs to go and what should feel different when
                it gets there.
              </p>
            )}
          </div>

          <ul className="text-white">
            {PROMISES.map((promise) => (
              <li key={promise} className="border-t border-white/15 py-3">
                {promise}
              </li>
            ))}
          </ul>

          <div>
            <div className="flex items-center gap-4">
              <img
                src={MANAGER.src}
                alt={MANAGER.name}
                loading="lazy"
                className="h-16 w-16 rounded-full bg-white/10 object-cover grayscale"
              />
              <div>
                <p className="text-white">{MANAGER.name}</p>
                <p className="text-sm text-white/50">{MANAGER.role}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-sm text-white">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-full border border-white/20 px-4 py-2.5 transition-colors hover:border-white"
              >
                {copied ? "Email copied" : `Copy ${CONTACT_EMAIL}`}
              </button>
              {BOOKING_URL && (
                <Link
                  to={BOOKING_URL}
                  rel="noreferrer"
                  className="rounded-full border border-white/20 px-4 py-2.5 transition-colors hover:border-white"
                >
                  Book a call
                </Link>
              )}
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="relative grid content-start gap-7 rounded-[28px] rounded-br-none bg-[#f4f4f1] px-6 pt-7 sm:grid-cols-2 md:px-11 md:pt-11"
        >
          <p className="text-2xl tracking-tight text-black sm:col-span-2 md:text-3xl">
            Tell us about your project
          </p>

          <label className={fieldLabel}>
            Name
            <input
              required
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              className={fieldInput}
              placeholder="Your name"
            />
          </label>

          <label className={fieldLabel}>
            Email
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className={fieldInput}
              placeholder="you@company.com"
            />
          </label>

          <label className={`${fieldLabel} sm:col-span-2`}>
            Company or project
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              className={fieldInput}
              placeholder="What are we building?"
            />
          </label>

          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="mb-3 text-sm text-black">
              What do you need?
            </legend>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((service) => (
                <Chip
                  key={service}
                  label={service}
                  selected={form.services.includes(service)}
                  onClick={() => handleServiceToggle(service)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0 sm:col-span-2">
            <legend className="mb-3 text-sm text-black">Budget in USD</legend>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((budget) => (
                <Chip
                  key={budget}
                  label={budget}
                  selected={form.budget === budget}
                  onClick={() =>
                    update({ budget: form.budget === budget ? "" : budget })
                  }
                />
              ))}
            </div>
          </fieldset>

          <label className={`${fieldLabel} sm:col-span-2`}>
            A little context
            <textarea
              required
              name="project"
              value={form.project}
              onChange={handleChange}
              rows="3"
              className={`${fieldInput} resize-y`}
              placeholder="Tell us about the opportunity"
            />
          </label>

          <div className="-mr-6 flex flex-col-reverse items-end gap-3 sm:col-span-2 sm:flex-row sm:justify-between md:-mr-11">
            <div className="self-start pb-5 text-sm text-black/60 sm:self-end">
              {submitted ? (
                <p role="status">Thanks. We&apos;ll be in touch soon.</p>
              ) : error ? (
                <p role="alert">Something went wrong. Please try again.</p>
              ) : (
                form.services.length === 0 && (
                  <p>Choose at least one option, or ‘Not sure yet’.</p>
                )
              )}
            </div>

            <div
              className="relative shrink-0 rounded-tl-[30px] pl-3 pt-3"
              style={{ background: NOTCH_BG }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-6 right-0 h-6 w-6"
                style={inverseCorner}
              />
              <span
                aria-hidden="true"
                className="absolute -left-6 bottom-0 h-6 w-6"
                style={inverseCorner}
              />

              <Motion.button
                type="submit"
                disabled={sending || form.services.length === 0}
                data-blob
                style={{ x: ctaMagnetic.x, y: ctaMagnetic.y }}
                onPointerEnter={ctaMorph.onPointerEnter}
                onPointerLeave={(event) => {
                  ctaMorph.onPointerLeave(event);
                  ctaMagnetic.onPointerLeave(event);
                }}
                onPointerMove={(event) => {
                  ctaMorph.onPointerMove(event);
                  ctaMagnetic.onPointerMove(event);
                }}
                className="group relative isolate flex items-center gap-6 overflow-hidden rounded-full bg-white px-5 py-3 text-xs font-semibold uppercase tracking-tight text-black transition-colors hero-cta disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Motion.span
                  aria-hidden="true"
                  className="cta-morph"
                  style={{
                    left: ctaMorph.left,
                    top: ctaMorph.top,
                    scale: ctaMorph.scale,
                  }}
                />
                <span className="relative z-[1]">
                  {sending ? "Sending..." : "Send project details"}
                </span>

                {!sending && (
                  <span className="relative z-[1] text-xl leading-none transition-transform group-hover:translate-x-1">
                    →
                  </span>
                )}
              </Motion.button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ContactSection;
