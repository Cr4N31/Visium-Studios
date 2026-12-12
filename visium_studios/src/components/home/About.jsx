import ScrubText from "../motion/ScrubText";

const INTRO =
  "We bring every creative and digital discipline your business needs under one roof, from strategy and branding to design, development and technology.";

function About() {
  return (
    <>
      <section className="z-10 -mt-12 overflow-x-clip bg-[#0B0B0B] py-24 text-white md:-mt-4 md:py-40">
        <div className="site-container min-w-0">
          <ScrubText
            as="p"
            dimmed={0.25}
            offset={["start 0.8", "end 0.45"]}
            className="mx-auto max-w-[36ch] text-center text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.03em]"
          >
            {INTRO}
          </ScrubText>
        </div>
      </section>
    </>
  );
}

export default About;
