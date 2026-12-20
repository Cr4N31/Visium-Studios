import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { capabilities } from "../../data/capabilitiesPage";
import MagneticBlobLink from "../../shared/MagneticBlobLink";
import { bookingCallPath } from "../../shared/bookingCallPath";

const ease = [0.22, 1, 0.36, 1];

// ---- Conversion config: edit here ----------------------------------------
const CALL_PATH = "https://cal.com/jacekayode/30min";
const TRUST_LINE = "Reply within 1 business day";
// ---------------------------------------------------------------------------

// encodeURI handles the spaces in file names like "A - P1.png"
const Media = ({ src, alt = "", className = "" }) => (
  <img
    src={encodeURI(src)}
    alt={alt}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={`h-full w-full object-cover ${className}`}
  />
);

// Small detail image that overlaps the lead image and drifts slowly.
function Detail({ src, className, duration, direction, reduce }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`absolute overflow-hidden rounded-xl border-[6px] border-[#141414] shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${className}`}
      animate={reduce ? undefined : { y: [0, 12 * direction, 0] }}
      transition={{ duration, ease: "easeInOut", repeat: Infinity }}
    >
      <Media src={src} />
    </motion.div>
  );
}

function CapabilityCard({ item, index }) {
  const reduce = useReducedMotion();
  const [lead, detailA, detailB] = item.slctdWrk;
  const flip = index % 2 === 1;

  return (
    <motion.article
      id={item.id}
      data-header-theme="dark"
      className="mb-10 scroll-mt-24 md:mb-[4.5rem]"
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease }}
    >
      <div
        className={`group flex flex-col gap-10 rounded-[1.5rem] bg-[#141414] p-5 md:min-h-[32rem] md:items-center md:gap-14 md:rounded-[2.25rem] md:p-10 ${
          flip ? "md:flex-row-reverse" : "md:flex-row"
        }`}
      >
        {/* Images do the talking: one lead image plus two drifting details */}
        <Link
          to={`/capabilities/${item.id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-[16/11] w-full shrink-0 md:w-[58%]"
        >
          <div className="absolute inset-0 overflow-hidden rounded-xl rounded-tr-[3.5rem] md:rounded-tr-[7rem]">
            <Media
              src={lead}
              className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
            />
          </div>
          {detailA && (
            <Detail
              src={detailA}
              className="-bottom-[7%] -left-[4%] aspect-[4/5] w-[30%]"
              duration={9}
              direction={-1}
              reduce={reduce}
            />
          )}
          {detailB && (
            <Detail
              src={detailB}
              className="-right-[3%] bottom-[16%] aspect-square w-[22%]"
              duration={11}
              direction={1}
              reduce={reduce}
            />
          )}
        </Link>

        {/* Minimal copy */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <span className="font-mono text-[11px] uppercase tracking-wide text-white/60 md:text-[13px]">
            {String(index + 1).padStart(2, "0")} / {item.label}
          </span>
          <h2 className="max-w-[11ch] text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.9] tracking-[-0.06em]">
            {item.title}
          </h2>
          <p className="max-w-[34ch] text-base leading-snug text-white/75 md:text-lg">
            {item.statement}
          </p>
          <ul className="flex flex-wrap gap-2">
            {item.does.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/80"
              >
                {tag}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
            <MagneticBlobLink
              to={`/capabilities/${item.id}`}
              className="inline-flex items-center gap-4 rounded-full border-2 border-white bg-white px-5 py-2 text-black transition-colors hover:border-white"
            >
              Read more →
            </MagneticBlobLink>
            <MagneticBlobLink
              to={bookingCallPath(item.title)}
              className="inline-flex items-center rounded-full border border-white/25 px-4 py-2 text-sm text-white/70 transition-colors hover:border-white hover:text-white"
            >
              Book a free call
            </MagneticBlobLink>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// Closing card: the conversion step. Chips carry the visitor's intent
// into the booking form.
function FinalCta() {
  const reduce = useReducedMotion();
  const chip =
    "inline-block rounded-full border border-white/25 px-4 py-2 text-sm transition-colors hover:bg-white hover:text-black";

  return (
    <motion.section
      id="book"
      className="scroll-mt-24 pb-16 md:pb-24"
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease }}
    >
      <div className="grid overflow-hidden rounded-[1.5rem] border border-white/40 bg-[#141414] md:grid-cols-[1.1fr_0.9fr] md:rounded-[2.25rem]">
        <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 md:p-12">
          <span className="font-mono text-[11px] uppercase tracking-wide text-white/60 md:text-[13px]">
            Last step
          </span>
          <h2 className="max-w-[12ch] text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.9] tracking-[-0.06em]">
            Tell us what you need
          </h2>
          <p className="max-w-[40ch] text-base leading-snug text-white/75 md:text-lg">
            A focused conversation about your objectives, the expertise
            required, and a practical next step.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
            <MagneticBlobLink
              to={CALL_PATH}
              className="inline-flex items-center gap-4 rounded-full border-2 border-white bg-white px-5 py-2 text-black transition-colors hover:border-white"
            >
              Book a free call →
            </MagneticBlobLink>
            <span className="font-mono text-[11px] uppercase tracking-wide text-white/60">
              {TRUST_LINE}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-4 bg-[#1c1c1c] p-6 sm:p-8 md:p-12">
          <span className="font-mono text-[11px] uppercase tracking-wide text-white/60 md:text-[13px]">
            I’m interested in
          </span>
          <ul className="flex flex-wrap gap-2">
            {capabilities.map((c) => (
              <li key={c.id}>
                <MagneticBlobLink
                  to={bookingCallPath(c.title)}
                  className={chip}
                >
                  {c.title}
                </MagneticBlobLink>
              </li>
            ))}
            <li>
              <MagneticBlobLink to={bookingCallPath()} className={chip}>
                Not sure
              </MagneticBlobLink>
            </li>
          </ul>
        </div>
      </div>
    </motion.section>
  );
}

function CapabilityGrid() {
  return (
    <div className="site-container">
      {capabilities.map((item, i) => (
        <CapabilityCard key={item.id} item={item} index={i} />
      ))}
      <FinalCta />
    </div>
  );
}

export default CapabilityGrid;
