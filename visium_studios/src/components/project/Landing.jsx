import { useRef, useState, useCallback, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import emailjs from "@emailjs/browser";
import TextScramble from "../../shared/TextScramble";

const PHONE = ""; // e.g. "+234..." (the urgent line shows once this is set)
const TIMES = ["09:00", "09:30", "11:00", "13:00", "14:30", "16:00"]; // sample slots

const STEPS = [
  [
    "You tell us where you are",
    "What you’re building and what isn’t working yet.",
  ],
  [
    "We ask the useful questions",
    "Audience, timing, and what success looks like.",
  ],
  [
    "You leave with a next step",
    "A suggested scope, or an honest pointer elsewhere.",
  ],
];

const FAQS = [
  ["Is the first call free?", "Yes. There’s no charge and no commitment."],
  [
    "What should I bring?",
    "A link or a few notes is plenty. A finished brief isn’t needed.",
  ],
  [
    "Can I reschedule?",
    "Yes. Reply to our confirmation email with a better time.",
  ],
];

const BLOB_SIZE = 90;

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const formatDay = (date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// The next eight weekdays, starting tomorrow
function getDates() {
  const dates = [];
  const cursor = new Date();
  while (dates.length < 8) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() % 6) dates.push(new Date(cursor));
  }
  return dates;
}

function BriefCard() {
  const blobRef = useRef(null);

  const handleMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!blobRef.current) return;
    const x = e.clientX - rect.left - BLOB_SIZE / 2;
    const y = e.clientY - rect.top - BLOB_SIZE / 2;
    blobRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, []);

  return (
    <Link
      to="/projectbriefform"
      onMouseMove={handleMove}
      className="group relative block overflow-hidden rounded-2xl border border-white/30 p-6 text-white transition-colors duration-500 hover:border-white hover:bg-white hover:text-black"
    >
      <div
        ref={blobRef}
        aria-hidden="true"
        style={{ width: BLOB_SIZE, height: BLOB_SIZE }}
        className="pointer-events-none absolute left-0 top-0 z-10 rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-500 group-hover:opacity-100"
      />
      <p className="relative text-lg font-medium">
        I have a project, ask me your questions.
      </p>
      <p className="relative mt-2 text-sm opacity-60">
        A few short questions to get us prepared for the first discussion.
      </p>
    </Link>
  );
}

const pill = (selected) =>
  `border transition-colors ${
    selected
      ? "border-black bg-black text-white"
      : "border-black/15 text-black hover:border-black"
  }`;

const field =
  "w-full border-b border-black/20 bg-transparent py-2 text-base text-black outline-none placeholder:text-black/40 focus:border-black";

function Landing() {
  const reduceMotion = useReducedMotion();
  const dates = useMemo(getDates, []);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const [team, setTeam] = useState(false);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState("");
  const [details, setDetails] = useState({ name: "", email: "", guests: "" });
  const [status, setStatus] = useState("idle");

  const change = (e) => {
    setDetails((current) => ({ ...current, [e.target.name]: e.target.value }));
    setStatus("idle");
  };

  const choose = (setter, value) => {
    setter(value);
    setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!day || !time) return;
    setStatus("sending");

    try {
      await emailjs.send(
        "service_dngp5p9",
        "template_7l9xkee",
        {
          name: details.name,
          email: details.email,
          company: "Call request",
          project: [
            `Requested: ${formatDay(day)} ${day.getFullYear()} at ${time} (${zone})`,
            team && details.guests ? `Guests: ${details.guests}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
        "Z0kwV0vRdbvJqqVZ0",
      );
      setStatus("sent");
    } catch (error) {
      console.error("EmailJS Error:", error);
      setStatus("error");
    }
  };

  const summary = !day
    ? "Pick a day, then a time."
    : `${formatDay(day)}${time ? ` at ${time}` : ". Now pick a time."}`;

  return (
    <section
      data-floating-cta-suppress
      className="min-h-screen px-[var(--content-gutter)] py-24"
    >
      <div className="mx-auto max-w-6xl">
        <motion.p
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={fadeUp}
          className="mb-10 font-mono text-4xl font-light leading-tight tracking-tight text-white md:text-6xl"
        >
          <TextScramble>Perfect. </TextScramble>
          <TextScramble>Choose your moment.</TextScramble>
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={fadeUp}
          className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14"
        >
          <form
            onSubmit={handleSubmit}
            className="grid gap-6 rounded-[28px] bg-[#f4f4f1] p-5 text-black md:p-9"
          >
            <div className="flex flex-wrap gap-2">
              {["Just me", "Bringing my team"].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={team === Boolean(i)}
                  onClick={() => choose(setTeam, Boolean(i))}
                  className={`rounded-full px-4 py-2.5 text-sm ${pill(team === Boolean(i))}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
              {dates.map((date) => (
                <button
                  key={date.toISOString()}
                  type="button"
                  aria-label={formatDay(date)}
                  aria-pressed={day === date}
                  onClick={() => choose(setDay, date)}
                  className={`rounded-2xl py-3 text-sm ${pill(day === date)}`}
                >
                  {date.toLocaleDateString("en-GB", { weekday: "short" })}
                  <span className="block font-mono text-2xl font-light">
                    {date.getDate()}
                  </span>
                </button>
              ))}
            </div>

            <div>
              <p className="mb-3 text-sm">
                30 minutes, {zone.replace(/_/g, " ")} time
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {TIMES.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={time === slot}
                    onClick={() => choose(setTime, slot)}
                    className={`rounded-full py-2.5 text-sm ${pill(time === slot)}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                name="name"
                autoComplete="name"
                aria-label="Your name"
                placeholder="Your name"
                value={details.name}
                onChange={change}
                className={field}
              />
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                aria-label="Your email"
                placeholder="Your email"
                value={details.email}
                onChange={change}
                className={field}
              />
            </div>

            {team && (
              <input
                name="guests"
                aria-label="Teammate emails"
                placeholder="Teammate emails, separated by commas"
                value={details.guests}
                onChange={change}
                className={field}
              />
            )}

            <p
              aria-live="polite"
              className="border-t border-black/15 pt-5 font-mono text-xl font-light md:text-2xl"
            >
              {summary}
            </p>

            <button
              type="submit"
              disabled={
                !day || !time || status === "sending" || status === "sent"
              }
              className="justify-self-start rounded-full bg-black px-7 py-4 text-xs font-semibold uppercase text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {status === "sending" ? "Sending..." : "Request this time →"}
            </button>

            {status === "sent" && (
              <p role="status">Request sent. We’ll confirm by email.</p>
            )}
            {status === "error" && (
              <p role="alert">Something went wrong. Please try again.</p>
            )}
          </form>

          <aside className="grid gap-6 text-white">
            <h2 className="font-mono text-2xl font-light">
              What happens on the call
            </h2>
            <ol>
              {STEPS.map(([title, text]) => (
                <li key={title} className="border-t border-white/15 py-4">
                  <p>{title}</p>
                  <p className="text-sm text-white/50">{text}</p>
                </li>
              ))}
            </ol>
            <BriefCard />
            {PHONE && (
              <a href={`tel:${PHONE}`} className="underline underline-offset-4">
                Urgent? Call us on {PHONE}
              </a>
            )}
          </aside>
        </motion.div>

        <div className="mt-20 max-w-2xl text-white">
          <h2 className="mb-3 font-mono text-2xl font-light">
            Before you book
          </h2>
          {FAQS.map(([question, answer]) => (
            <details key={question} className="border-b border-white/15 py-5">
              <summary className="cursor-pointer">{question}</summary>
              <p className="mt-2 text-white/50">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Landing;
