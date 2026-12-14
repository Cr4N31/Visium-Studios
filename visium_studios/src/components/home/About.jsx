import { useRef } from "react";
import ScrubText from "../../shared/ScrubText";

const INTRO =
  "Most businesses end up with a brand agency, a web developer, a video freelancer and a social media person, then spend their time getting them to agree. At Visium, strategy, brand, design, development, motion and content sit in one studio, so everything comes from one brief, one team and one direction.";

function About() {
  const sectionRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 -mt-12 h-[300svh] bg-[#0B0B0B] text-white md:-mt-4"
    >
      <div className="sticky top-0 flex h-svh items-center overflow-x-clip">
        <div className="site-container min-w-0">
          <ScrubText
            as="p"
            target={sectionRef}
            offset={["start start", "end end"]}
            finish={0.85}
            className="mx-auto max-w-[36ch] text-center text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.03em]"
          >
            {INTRO}
          </ScrubText>
        </div>
      </div>
    </section>
  );
}

export default About;
