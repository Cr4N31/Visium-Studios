import { motion } from "framer-motion";
import CapabilitiesMarquee from "../../shared/CapabilitiesMarquee";
import { Link } from "react-router-dom";
import TextScramble from "../../shared/TextScramble";

const MotionSection = motion.section;

function About() {
  return (
    <MotionSection
      className="overflow-x-clip bg-[#0B0B0B] -mt-12 md:-mt-4  py-16 text-white"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="site-container min-w-0">
        <div className="grid min-w-0 grid-cols-1 gap-10 text-left md:grid-cols-2 md:gap-16">
          <p className="mx-0 min-w-0 max-w-[18ch] text-[clamp(2rem,4vw,3rem)] leading-[1.02] tracking-[-0.04em]">
            Setting the visual standard for{" "}
            <span className="not-italic">modern, ambitious businesses.</span>
          </p>
          <div className="min-w-0">
            <p className="mx-auto max-w-[48ch] text-lg leading-[1.15] md:mx-0 md:text-xl">
              We bring every creative and digital discipline your business needs
              under one roof, from strategy and branding to design, development
              and technology.
            </p>
            <div className="mt-5 flex flex-wrap justify-start gap-x-6 text-xs uppercase tracking-wide md:justify-between">
              <span>We deliver</span>
              <Link to="/studio" className="underline underline-offset-4">
                Explore the studio →
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-5 w-full min-w-0 overflow-hidden py-4 md:mt-6 md:py-5">
          <CapabilitiesMarquee />
        </div>
      </div>
    </MotionSection>
  );
}

export default About;
