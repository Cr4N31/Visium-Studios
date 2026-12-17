import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import MagneticBlobLink from "../../shared/MagneticBlobLink";

// Mock content. Move this into data/footer.js so it can be swapped later.
const ctaData = {
  background: "/assets/img/bg.jfif", // any image, it gets desaturated
  to: "/startaproject",
  headline: ["Book a free call", "with our Director."],
  intro:
    "Tell us what you're building. We'll tell you how we'd approach it, no pitch deck required.",
  manager: {
    name: "Jace Kayode",
    role: "Director, Visiūm Studios",
    avatar: "/assets/team/Jace O. Kayode.jpg",
    status: "Taking on new projects",
  },
};

const EASE = [0.22, 1, 0.36, 1];

// Headline: each word slides up out of its own mask.
const headlineContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const headlineWord = {
  hidden: { y: "115%" },
  show: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

// Everything else: a single quiet rise.
const rise = (delay = 0) => ({
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay, ease: EASE },
  },
});

function Arrow({ className = "" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 12h15M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Footer() {
  const { background, to, headline, intro, manager } = ctaData;
  const footerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  // Slow parallax on the backdrop as the footer scrolls into view.
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const initial = reduceMotion ? false : "hidden";

  return (
    <footer
      ref={footerRef}
      className="relative isolate mt-12 overflow-hidden rounded-[28px] bg-[#0B0B0B] text-[#F4F4F1] md:rounded-[40px]"
    >
      {/* Backdrop: soft glow, grayscale image with parallax, then a scrim. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_70%_30%,#525252_0%,#171717_55%,#0a0a0a_100%)]"
      />
      <Motion.div
        aria-hidden="true"
        style={{ y: reduceMotion ? 0 : imageY }}
        className="absolute inset-x-0 bottom-[-10%] top-[-10%] -z-10"
      >
        <img
          src={background}
          alt=""
          className="h-full w-full object-cover opacity-70 contrast-125 grayscale"
        />
      </Motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/10 to-black/75"
      />

      <div className="flex min-h-[80svh] flex-col justify-between gap-20 px-6 py-8 md:px-12 md:py-12">
        <Motion.p
          variants={rise(0.2)}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="max-w-[32ch] text-sm leading-relaxed text-[#F4F4F1]/70 md:text-base"
        >
          {intro}
        </Motion.p>

        <div className="grid items-end gap-12 md:grid-cols-[1fr_auto] md:gap-16">
          <Motion.p
            variants={headlineContainer}
            initial={initial}
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            aria-label={headline.join(" ")}
            className="max-w-4xl text-[clamp(2.75rem,8.5vw,7.5rem)] font-normal leading-[0.95] tracking-[-0.045em]"
          >
            {headline.map((line) => (
              <span key={line} aria-hidden="true" className="block">
                {line.split(" ").map((word, index) => (
                  // Descenders would be clipped by the mask, so the padding is
                  // added and cancelled out with a negative margin.
                  <span
                    key={`${word}-${index}`}
                    className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom"
                  >
                    <Motion.span
                      variants={headlineWord}
                      className="inline-block"
                    >
                      {word}
                    </Motion.span>
                  </span>
                ))}
              </span>
            ))}
          </Motion.p>

          <Motion.div
            variants={rise(0.45)}
            initial={initial}
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="w-full max-w-sm rounded-[28px] bg-[#F4F4F1] p-3 text-[#0B0B0B] shadow-[0_24px_80px_rgba(0,0,0,0.45)] md:w-[22rem]"
          >
            <div className="flex items-center gap-4 p-3">
              <img
                src={manager.avatar}
                alt={manager.name}
                className="size-16 shrink-0 rounded-full bg-neutral-300 object-cover grayscale"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-xl leading-tight tracking-tight">
                  {manager.name}
                </span>
                <span className="text-sm text-black/55">{manager.role}</span>
              </div>
            </div>
            <MagneticBlobLink
              to={to}
              className="group relative flex items-center justify-between overflow-hidden rounded-full bg-[#0B0B0B] py-3 pl-6 pr-3 text-[15px] font-medium text-[#F4F4F1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]"
            >
              <span className="relative">Book a free call</span>
            </MagneticBlobLink>
          </Motion.div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
