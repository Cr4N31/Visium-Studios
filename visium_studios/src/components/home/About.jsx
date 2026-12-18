import { useRef } from "react";
import ScrubText from "../../shared/ScrubText";

const INTRO_A = "The best brands aren't assembled from five different vendors.";
const INTRO_B =
  "At Visium, strategy, brand, design, development, motion and content sit in one studio, so everything comes from one brief, one team and one direction.";

const scrubClass =
  "mx-auto max-w-[36ch] text-center text-[clamp(1.75rem,3.4vw,2.75rem)] font-normal leading-[1.2] tracking-[-0.03em]";

function About() {
  const sectionRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 h-[300svh] bg-[#0B0B0B] text-white"
    >
      <div className="sticky top-0 flex h-svh items-center overflow-x-clip">
        <div className="site-container flex min-w-0 flex-col gap-[0.9em] text-center">
          <ScrubText
            as="p"
            target={sectionRef}
            offset={["start start", "end end"]}
            start={0}
            finish={0.35}
            className={scrubClass}
          >
            {INTRO_A}
          </ScrubText>
          <ScrubText
            as="p"
            target={sectionRef}
            offset={["start start", "end end"]}
            start={0.35}
            finish={0.85}
            className={scrubClass}
          >
            {INTRO_B}
          </ScrubText>
        </div>
      </div>
    </section>
  );
}

export default About;
