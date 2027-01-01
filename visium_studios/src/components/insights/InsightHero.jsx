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
    <section className="page-intro bg-[#0B0B0B] pb-12 text-[#F4F4F1] md:pb-20">
      <div className="site-container">
        <p className="mb-5 flex items-start gap-2 text-xs font-light uppercase leading-none text-[#F4F4F1]/50 md:text-sm">
          <TextScramble>{LABEL}</TextScramble>
        </p>

        <div className="grid items-start gap-6">
          {/* Mask reveal: the line rises out of a clipped box */}
          <h1 className="page-intro-title max-w-[1250px]">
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
          </h1>

          <Motion.p
            className="max-w-[36ch] text-sm leading-relaxed text-white/70 md:text-lg md:leading-snug"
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
