import { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion as Motion } from "framer-motion";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import TextScramble from "../../shared/TextScramble";

const initialForm = {
  name: "",
  email: "",
  company: "",
  project: "",
  services: [],
};

const SERVICES = [
  "Strategy & Identity",
  "Design",
  "Websites & Apps",
  "Motion, 3D & Video",
  "Photo & Content",
  "Social & Growth",
  "Several / not sure yet",
];

function ContactSection({ onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const ctaMorph = useMorphPointer();
  const ctaMagnetic = useMagnetic();

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setSubmitted(false);
    setError(false);
  };

  const handleServiceToggle = (service) => {
    setForm((current) => {
      const selected = current.services.includes(service);
      let services;

      if (service === "Several / not sure yet") {
        services = selected ? [] : ["Several / not sure yet"];
      } else {
        const withoutUnsure = current.services.filter(
          (item) => item !== "Several / not sure yet",
        );
        services = selected
          ? withoutUnsure.filter((item) => item !== service)
          : [...withoutUnsure, service];
      }

      return { ...current, services };
    });
    setSubmitted(false);
    setError(false);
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
          email: form.email,
          company: form.company,
          project: [
            form.project,
            form.services.length
              ? `Services: ${form.services.join(", ")}`
              : "",
          ]
            .filter(Boolean)
            .join("\n"),
          services: form.services.join(", "),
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
      className="border-t border-white/10 py-20 md:py-32"
      aria-labelledby="contact-heading"
    >
      <div className="site-container grid gap-16 md:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] md:gap-20 lg:gap-28">
        <div>
          <h2
            id="contact-heading"
            className="max-w-4xl text-[clamp(2.9rem,9vw,5rem)] font-normal leading-[1.08] md:leading-[1.06] md:text-[clamp(3rem,5vw,5rem)]"
          >
            <TextScramble>
              Let&apos;s build something worth looking at.
            </TextScramble>
          </h2>

          <p className="mt-8 max-w-md text-base leading-relaxed text-white/50 md:text-lg">
            Tell us what you&apos;re building, where it needs to go, and what
            should feel different when it gets there.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
              Name
              <input
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                className="border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
                placeholder="Your name"
              />
            </label>

            <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
              Email
              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
                placeholder="you@company.com"
              />
            </label>
          </div>

          <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
            Company / project
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              className="border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
              placeholder="What are we building?"
            />
          </label>

          <label className="flex flex-col gap-3 text-xs uppercase tracking-[0.16em] text-white/50">
            A little context
            <textarea
              required
              name="project"
              value={form.project}
              onChange={handleChange}
              rows="4"
              className="resize-y border-b border-white/25 bg-transparent pb-3 text-base normal-case tracking-normal text-white outline-none transition-colors placeholder:text-white/25 focus:border-white"
              placeholder="Tell us about the opportunity"
            />
          </label>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs uppercase tracking-[0.16em] text-white/50">
              Services you need
            </legend>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((service) => (
                <button
                  key={service}
                  type="button"
                  aria-pressed={form.services.includes(service)}
                  onClick={() => handleServiceToggle(service)}
                  className={`rounded-full border px-4 py-2.5 text-sm transition-colors ${
                    form.services.includes(service)
                      ? "border-white bg-white text-black"
                      : "border-white/20 text-white/70 hover:border-white/50"
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                {sending ? "Sending..." : "Start a project"}
              </span>

              {!sending && (
                <span className="relative z-[1] text-xl leading-none transition-transform group-hover:translate-x-1">
                  →
                </span>
              )}
            </Motion.button>

            {submitted && (
              <p className="text-sm text-white/60" role="status">
                Thanks. We&apos;ll be in touch soon.
              </p>
            )}

            {error && (
              <p className="text-sm text-white/60" role="alert">
                Something went wrong. Please try again.
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export default ContactSection;
