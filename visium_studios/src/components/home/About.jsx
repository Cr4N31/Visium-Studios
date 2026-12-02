import CapabilitiesMarquee from "../../shared/CapabilitiesMarquee";
import { Link } from "react-router-dom";
import SplitHeading from "../motion/SplitHeading";
import ScrubText from "../motion/ScrubText";

function About() {
  return (
    <section className="overflow-x-clip bg-[#0B0B0B] z-10 -mt-12 md:-mt-4  py-16 text-white">
      <div className="site-container min-w-0">
        <div className="grid min-w-0 grid-cols-1 gap-10 text-left md:grid-cols-2 md:gap-16">
          <SplitHeading
            as="p"
            className="mx-0 min-w-0 max-w-[18ch] text-[clamp(2rem,4vw,3rem)] leading-[1.02] tracking-[-0.04em]"
          >
            Setting the visual standard for modern, ambitious businesses.
          </SplitHeading>
          <div className="min-w-0">
            <ScrubText
              as="p"
              className="mx-auto max-w-[48ch] text-lg leading-[1.15] md:mx-0 md:text-xl"
            >
              We bring every creative and digital discipline your business needs
              under one roof, from strategy and branding to design, development
              and technology.
            </ScrubText>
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
    </section>
  );
}

export default About;
