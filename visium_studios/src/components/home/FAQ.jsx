import { useLayoutEffect, useRef, useState } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { faqs } from "../../data/faqs";
import TextScramble from "../../shared/TextScramble";
import HeaderTagline from "../../shared/HeaderTagline";

const EASE = [0.22, 1, 0.36, 1];
const OVERLAP = 36; // how far the answer card tucks under the front face
const FACE_TOP = "#FBFBF9";
const FACE_BOTTOM = "#E7E7E2";
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%2523n)'/%3E%3C/svg%3E\")";

const Spark = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 0l2.2 8.2L22 6l-5.8 6L22 18l-7.8-2.2L12 24l-2.2-8.2L2 18l5.8-6L2 6l7.8 2.2z" />
  </svg>
);

function FAQItem({ item, index, open, onToggle }) {
  const reduce = useReducedMotion();
  const cardRef = useRef(null);
  const [cardH, setCardH] = useState(0);

  // keep the panel height in sync with the answer card, including on resize
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => setCardH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const t = (d = 0.7, delay = 0) =>
    reduce ? { duration: 0 } : { duration: d, ease: EASE, delay };

  const id = `faq-${index}`;

  return (
    <Motion.div
      initial={reduce ? false : { opacity: 0, y: 56, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.07 }}
      className="overflow-hidden rounded-[30px] bg-[#0B0B0B]/[0.07] p-1.5"
    >
      <div className="relative isolate overflow-hidden rounded-3xl pt-5">
        {/* grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-10"
          style={{ backgroundImage: NOISE }}
        />

        {/* answer: slides up from behind the face */}
        <Motion.div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-btn`}
          initial={false}
          animate={{ height: open ? Math.max(cardH - OVERLAP, 0) : 0 }}
          transition={t(0.7)}
          className="relative z-[1] mx-3.5"
        >
          <Motion.div
            ref={cardRef}
            initial={false}
            animate={{ y: open ? "0%" : "105%", opacity: open ? 1 : 0 }}
            transition={
              open
                ? { y: t(0.7, 0.06), opacity: t(0.5, 0.1) }
                : { y: t(0.6), opacity: t(0.3) }
            }
            className="absolute inset-x-0 rounded-2xl border border-[#F4F4F1] bg-white px-5 pb-14 pt-5 text-[17px] leading-relaxed text-[#0B0B0B]/70 md:px-[22px]"
            style={{ bottom: -OVERLAP }}
          >
            <div className="mb-2.5 flex items-center gap-2.5 text-sm font-semibold text-[#0B0B0B]">
              <span className="grid size-[22px] place-items-center rounded-full bg-[#0B0B0B] text-[#F4F4F1]">
                <Spark className="size-3" />
              </span>
              Visiūm
            </div>
            {item.a}
          </Motion.div>
        </Motion.div>

        {/* front face */}
        <Motion.button
          id={`${id}-btn`}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          whileHover={reduce ? undefined : { y: -2 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative z-[2] flex w-full cursor-pointer items-center gap-3.5 rounded-[18px] px-4 py-[18px] text-left text-[#0B0B0B] focus-visible:outline-2 focus-visible:-outline-offset-[5px] focus-visible:outline-[#F4F4F1] md:gap-5 md:px-6 md:py-[22px]"
          style={{
            background: `linear-gradient(180deg, ${FACE_TOP}, ${FACE_BOTTOM})`,
            boxShadow: "inset 0 1px 0 #fff, inset 0 -1px 0 rgba(0,0,0,.08)",
          }}
        >
          {/* tab + concave fillet */}
          <span
            aria-hidden="true"
            className="absolute -top-5 left-0 h-[22px] w-[190px] rounded-t-[18px]"
            style={{ background: FACE_TOP }}
          />
          <span
            aria-hidden="true"
            className="absolute -top-5 left-[190px] size-5"
            style={{
              background: `radial-gradient(circle at 100% 0, transparent 19.5px, ${FACE_TOP} 20px)`,
            }}
          />

          <span className="min-w-9 text-[28px] font-medium leading-none tracking-[-0.05em] md:min-w-11 md:text-4xl">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="flex-1 text-[clamp(17px,1.7vw,21px)] font-medium tracking-[-0.02em]">
            {item.q}
          </span>

          {/* plus / close */}
          <Motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              backgroundColor: open ? "#F4F4F1" : "#0B0B0B",
              boxShadow: open
                ? "inset 0 0 0 1.5px #0B0B0B"
                : "inset 0 0 0 0px #0B0B0B",
            }}
            transition={{ duration: 0.4 }}
            className="relative size-11 flex-none rounded-full"
          >
            {[0, 90].map((deg) => (
              <Motion.span
                key={deg}
                initial={false}
                animate={{
                  rotate: deg + (open ? 45 : 0),
                  backgroundColor: open ? "#0B0B0B" : "#F4F4F1",
                }}
                transition={t(0.5)}
                className="absolute left-1/2 top-1/2 h-[1.6px] w-3.5 -translate-x-1/2 -translate-y-1/2"
              />
            ))}
          </Motion.span>
        </Motion.button>
      </div>
    </Motion.div>
  );
}

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      data-header-theme="light"
      data-cursor-theme="light"
      className="bg-[#F4F4F1] px-5 py-20 text-[#0B0B0B] md:px-7 md:py-24"
    >
      <div className="mx-auto grid max-w-[1240px] items-start gap-11 lg:grid-cols-[5fr_7fr] lg:gap-[72px]">
        {/* sticky left column */}
        <div className="lg:sticky lg:top-28">
          <div className="flex items-center gap-2.5 font-mono text-xs font-light uppercase leading-none md:text-sm">
            <HeaderTagline theme="light" className="font-mono">
              FAQ
            </HeaderTagline>
          </div>
          <p className="mb-6 mt-7 text-[clamp(44px,6vw,76px)] font-medium leading-[0.98] tracking-[-0.045em]">
            <TextScramble>Questions before you book.</TextScramble>
          </p>
          <p className="max-w-[300px] text-[17px] leading-relaxed text-[#0B0B0B]/60">
            Still have a question? Message us on{" "}
            <a
              href="#"
              className="inline-flex items-center rounded-full border border-[#0B0B0B]/10 px-2.5 py-0.5 text-[#0B0B0B] no-underline transition-colors hover:bg-[#0B0B0B]/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B]"
            >
              WhatsApp
            </a>{" "}
            and we will reply within a day.
          </p>
        </div>

        {/* stacked accordion */}
        <div className="flex flex-col gap-3.5">
          {faqs.map((item, i) => (
            <FAQItem
              key={item.q}
              item={item}
              index={i}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
