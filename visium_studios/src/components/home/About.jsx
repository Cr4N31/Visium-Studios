const INTRO =
  "Most businesses end up with a brand agency, a web developer, a video freelancer and a social media person, then spend their time getting them to agree. At Visium, strategy, brand, design, development, motion and content sit in one studio, so everything comes from one brief, one team and one direction.";

function About() {
  return (
    <>
      <section className="z-10 -mt-12 overflow-x-clip bg-[#0B0B0B] py-24 text-white md:-mt-4 md:py-40">
        <div className="site-container min-w-0">
          <p className="mx-auto max-w-[36ch] text-center text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.03em]">
            {INTRO}
          </p>
        </div>
      </section>
    </>
  );
}

export default About;
