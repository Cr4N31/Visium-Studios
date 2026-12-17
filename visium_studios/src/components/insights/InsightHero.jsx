import { motion as Motion } from "framer-motion";
import TextScramble from "../../shared/TextScramble";
import HeaderTagline from "../../shared/HeaderTagline";

const ease = [0.22, 1, 0.36, 1];

// ---- Hero copy: edit here ------------------------------------------------
const LABEL = "Our Insights";
const HEADLINE =
  "Our thoughts on building brands, products and digital experiences.";
const SUPPORT =
  "Practical thinking from our team on strategy, brand, digital and technology.";
// ---------------------------------------------------------------------------

function InsightHero() {
  return (
    <section className="bg-[#0B0B0B] pb-12 pt-32 text-[#F4F4F1] md:pb-20 md:pt-44">
      <div className="site-container">
        <p className="mb-5 flex items-start gap-2 text-xs font-light uppercase leading-none text-[#F4F4F1]/50 md:text-sm">
          <TextScramble>{LABEL}</TextScramble>
        </p>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16">
          {/* Mask reveal: the line rises out of a clipped box */}
          <p className="max-w-[11em] text-[clamp(2.4rem,6vw,5.5rem)] font-light leading-[1] tracking-[-0.035em]">
            <span className="block overflow-hidden pb-[0.08em]">
              <Motion.span
                className="block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease, delay: 0.1 }}
              >
                <TextScramble>{HEADLINE}</TextScramble>
              </Motion.span>
            </span>
          </p>

          <Motion.p
            className="max-w-[36ch] text-sm leading-relaxed text-white/70 md:ml-auto md:pt-3 md:text-right md:text-lg md:leading-snug"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.35 }}
          >
            {SUPPORT}
          </Motion.p>
        </div>
      </div>
    </section>
  );
}

export default InsightHero;
