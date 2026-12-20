import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useInView, useReducedMotion } from "framer-motion";

// Mock content. Move this into data/footer.js so it can be swapped later.
const ctaData = {
  to: "https://cal.com/jacekayode/30min",
  headline: ["Your seat", "is open."],
  intro:
    "Tell us what you’re building. We’ll tell you how we’d approach it, no pitch deck required.",
  action: "Book a free call",
  manager: {
    name: "Jace Kayode",
    role: "Founder & Creative Director",
    avatar: "/assets/team/Jace O. Kayode.jpg",
  },
};

const EASE = [0.22, 1, 0.36, 1];
const CIRCLE = "aspect-square w-[clamp(8.5rem,19vw,15.5rem)] rounded-full";

// Headline: each line slides up out of its own mask.
const headlineContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const headlineLine = {
  hidden: { y: "115%" },
  show: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

// Touch screens have no hover, so the seat fills once it is in view.
function useTouchOnly() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(hover: none)");
    const sync = () => setTouch(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return touch;
}

function Footer() {
  const { to, headline, intro, action, manager } = ctaData;
  const reduceMotion = useReducedMotion();
  const seatsRef = useRef(null);
  const seatsInView = useInView(seatsRef, { amount: 0.9 });
  const touch = useTouchOnly();
  const [engaged, setEngaged] = useState(false);
  const joined = engaged || (touch && seatsInView);

  return (
    <footer className="mt-12 flex min-h-[80svh] flex-col justify-between bg-[#F4F4F1] text-[#0B0B0B]">
      <div className="flex flex-1 flex-col items-start justify-center gap-12 px-[var(--content-gutter)] py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-8">
          <Motion.h2
            variants={headlineContainer}
            initial={reduceMotion ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            aria-label={headline.join(" ")}
            className="text-[clamp(4rem,10vw,9rem)] font-medium leading-[0.9] tracking-[-0.045em]"
          >
            {headline.map((line) => (
              // Padding stops the mask clipping descenders.
              <span
                key={line}
                aria-hidden="true"
                className="-mb-[0.14em] block overflow-hidden pb-[0.14em]"
              >
                <Motion.span variants={headlineLine} className="block">
                  {line}
                </Motion.span>
              </span>
            ))}
          </Motion.h2>
          <p className="max-w-[38ch] text-base leading-relaxed text-[#0B0B0B]/70 md:text-lg">
            {intro}
          </p>
        </div>

        <div
          ref={seatsRef}
          className="flex items-start gap-6 self-center lg:self-auto"
        >
          <figure className="flex flex-col items-center gap-5">
            <img
              src={manager.avatar}
              alt={manager.name}
              className={`${CIRCLE} bg-neutral-300 object-cover grayscale`}
            />
            <figcaption className="text-center text-sm leading-relaxed md:text-base">
              {manager.name}
              <span className="block text-[#0B0B0B]/60">{manager.role}</span>
            </figcaption>
          </figure>

          <Motion.div
            aria-hidden="true"
            animate={{ x: joined ? "-30%" : "0%" }}
            transition={
              reduceMotion ? { duration: 0 } : { duration: 0.6, ease: EASE }
            }
            className={`${CIRCLE} relative flex items-center justify-center border-2 text-3xl tracking-tight transition-colors duration-500 md:text-4xl ${
              joined
                ? "border-[#0B0B0B] bg-[#0B0B0B] text-[#F4F4F1]"
                : "border-dashed border-[#0B0B0B]"
            }`}
          >
            You
            {!joined && !reduceMotion && (
              <Motion.span
                className="absolute inset-0 rounded-full border border-[#0B0B0B]"
                animate={{ scale: [1, 1.25], opacity: [0.7, 0] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
          </Motion.div>
        </div>
      </div>

      <Link
        to={to}
        onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onFocus={() => setEngaged(true)}
        onBlur={() => setEngaged(false)}
        className="group flex items-center justify-between gap-6 bg-[#0B0B0B] px-[var(--content-gutter)] py-8 text-[clamp(2rem,5vw,4.25rem)] font-medium leading-none tracking-[-0.03em] text-[#F4F4F1] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-[#F4F4F1] md:py-11"
      >
        {action}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-10 shrink-0 transition-transform duration-500 group-hover:translate-x-3 motion-reduce:transition-none md:size-16"
        >
          <path
            d="M3 12h17M13 5l7 7-7 7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </footer>
  );
}

export default Footer;
