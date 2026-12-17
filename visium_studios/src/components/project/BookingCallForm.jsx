import { useState } from "react";
import emailjs from "@emailjs/browser";
import { Link, useSearchParams } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";

const BUDGETS = ["under 2K€", "2–5K€", "5–10K€", "10–20K€", "€20K+"];
const DEADLINES = ["This month", "1–3 months", "3–6 months", "Flexible"];
const SERVICES = [
  "Strategy & Identity",
  "Design",
  "Websites & Apps",
  "Motion, 3D & Video",
  "Photo & Content",
  "Social & Growth",
  "Several / not sure yet",
];

const initialForm = (project) => ({
  name: "",
  email: "",
  project: project
    ? SERVICES.filter((service) =>
        project
          .split(/[,;]/)
          .map((item) => item.trim())
          .includes(service),
      )
    : [],
  budget: "",
  deadline: "",
  details: "",
});

function BookingCallForm() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() =>
    initialForm(searchParams.get("project") ?? ""),
  );
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const morph = useMorphPointer();
  const magnetic = useMagnetic();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitted(false);
    setError(false);
  };

  const handleChoice = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitted(false);
    setError(false);
  };

  const handleServiceToggle = (service) => {
    setForm((current) => {
      const selected = current.project.includes(service);
      let project;

      if (service === "Several / not sure yet") {
        project = selected ? [] : ["Several / not sure yet"];
      } else {
        const withoutUnsure = current.project.filter(
          (item) => item !== "Several / not sure yet",
        );
        project = selected
          ? withoutUnsure.filter((item) => item !== service)
          : [...withoutUnsure, service];
      }

      return { ...current, project };
    });
    setSubmitted(false);
    setError(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setSubmitted(false);
    setError(false);

    const projectSummary = [
      `Services: ${form.project.join(", ")}`,
      `Budget: ${form.budget}`,
      `Desired launch: ${form.deadline}`,
      form.details && `Additional details: ${form.details}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await emailjs.send(
        "service_dngp5p9",
        "template_7l9xkee",
        {
          name: form.name,
          email: form.email,
          company: "",
          project: projectSummary,
          services: form.project.join(", "),
          budget: form.budget,
          deadline: form.deadline,
          details: form.details,
        },
        "Z0kwV0vRdbvJqqVZ0",
      );
      setSubmitted(true);
      setForm(initialForm(searchParams.get("project") ?? ""));
    } catch (sendError) {
      console.error("EmailJS Error:", sendError);
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      data-floating-cta-suppress
      className="mx-auto min-h-screen w-full max-w-3xl px-[var(--content-gutter)] pb-20 pt-28 text-white md:pt-36"
    >
      <Link
        to="/startaproject"
        className="inline-flex rounded-full border border-white/20 px-5 py-2 text-sm text-white/70 transition-colors hover:border-white/60 hover:text-white"
      >
        ← Back to call options
      </Link>

      <header className="mt-12">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/50">
          Book a 30 minute call
        </p>
        <h1 className="mt-4 max-w-[14ch] text-[clamp(2.5rem,8vw,5rem)] leading-[0.95] tracking-[-0.05em]">
          Tell us a little about your project.
        </h1>
      </header>

      {submitted ? (
        <div className="mt-12 border-t border-white/15 pt-8" role="status">
          <h2 className="text-3xl font-medium">Thank you.</h2>
          <p className="mt-3 text-white/60">
            Your details have been sent. We&apos;ll be in touch to arrange your
            call.
          </p>
          <Link
            to="/startaproject"
            className="mt-6 inline-flex rounded-full border border-white/30 px-5 py-2.5 text-sm transition-colors hover:bg-white hover:text-black"
          >
            Back to call options →
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-12 flex flex-col gap-8 border-t border-white/15 pt-8"
        >
          <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
            Your name
            <input
              required
              autoComplete="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              className="border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
            />
          </label>

          <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
            Your email
            <input
              required
              type="email"
              autoComplete="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@company.com"
              className="border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
            />
          </label>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs uppercase tracking-[0.16em] text-white/50">
              What are you interested in?
            </legend>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((service) => (
                <button
                  key={service}
                  type="button"
                  aria-pressed={form.project.includes(service)}
                  onClick={() => handleServiceToggle(service)}
                  className={`rounded-full border px-4 py-2.5 text-sm transition-colors ${
                    form.project.includes(service)
                      ? "border-white bg-white text-black"
                      : "border-white/20 text-white/70 hover:border-white/50"
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs uppercase tracking-[0.16em] text-white/50">
              What is your budget?
            </legend>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((budget) => (
                <button
                  key={budget}
                  type="button"
                  aria-pressed={form.budget === budget}
                  onClick={() => handleChoice("budget", budget)}
                  className={`rounded-full border px-4 py-2.5 text-sm transition-colors ${
                    form.budget === budget
                      ? "border-white bg-white text-black"
                      : "border-white/20 text-white/70 hover:border-white/50"
                  }`}
                >
                  {budget}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs uppercase tracking-[0.16em] text-white/50">
              When would you like to launch?
            </legend>
            <div className="flex flex-wrap gap-2">
              {DEADLINES.map((deadline) => (
                <button
                  key={deadline}
                  type="button"
                  aria-pressed={form.deadline === deadline}
                  onClick={() => handleChoice("deadline", deadline)}
                  className={`rounded-full border px-4 py-2.5 text-sm transition-colors ${
                    form.deadline === deadline
                      ? "border-white bg-white text-black"
                      : "border-white/20 text-white/70 hover:border-white/50"
                  }`}
                >
                  {deadline}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
            Anything else we should know? <span>(Optional)</span>
            <textarea
              name="details"
              value={form.details}
              onChange={handleChange}
              rows={4}
              placeholder="Links, references, constraints..."
              className="resize-y border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
            />
          </label>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Motion.button
              type="submit"
              disabled={
                sending ||
                !form.budget ||
                !form.deadline ||
                form.project.length === 0
              }
              data-blob
              style={{ x: magnetic.x, y: magnetic.y }}
              onPointerEnter={morph.onPointerEnter}
              onPointerMove={(event) => {
                morph.onPointerMove(event);
                magnetic.onPointerMove(event);
              }}
              onPointerLeave={(event) => {
                morph.onPointerLeave(event);
                magnetic.onPointerLeave(event);
              }}
              className="hero-cta group relative isolate flex items-center gap-6 overflow-hidden rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Motion.span
                aria-hidden="true"
                className="cta-morph"
                style={{
                  left: morph.left,
                  top: morph.top,
                  scale: morph.scale,
                }}
              />
              <span className="relative z-[1]">
                {sending ? "Sending..." : "Request my call"}
              </span>
              {!sending && (
                <span className="relative z-[1]" aria-hidden="true">
                  →
                </span>
              )}
            </Motion.button>

            {error && (
              <p className="text-sm text-white/60" role="alert">
                Something went wrong. Please try again.
              </p>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

export default BookingCallForm;
