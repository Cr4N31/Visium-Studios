import TextScramble from "../../shared/TextScramble";
const principles = [
  {
    number: "01",
    title: (
      <>
        Brand
        <br />
        Clarity
      </>
    ),
    description: "Decisions that help brands reposition and commit.",
  },
  {
    number: "02",
    title: (
      <>
        Creative
        <br />
        Craft
      </>
    ),
    description: "Visually confident design built to stand out.",
  },
  {
    number: "03",
    title: (
      <>
        Commercial
        <br />
        Momentum
      </>
    ),
    description: "Scalable systems with growth in mind.",
  },
];

export default function Principles() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0B0B0B] py-16 text-white md:py-24">
      <div className="site-container">
        <div className="mb-8 max-w-2xl md:mb-12">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-white/55">
            How we make a difference
          </p>
          <h2 className="text-[clamp(2rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.05em]">
            <TextScramble>Built to make brands matter.</TextScramble>
          </h2>
        </div>
        <div className="relative">
          <div className="grid gap-4 md:grid-cols-3 md:gap-0">
            {principles.map((principle) => (
              <article
                key={principle.number}
                className="principle-card relative mx-auto flex min-h-[14.5rem] w-full flex-col justify-between overflow-hidden rounded-tl-2xl rounded-tr-[3.5rem] bg-white/[0.12] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.25)] sm:min-h-[15.5rem] sm:p-6 md:min-h-[17.5rem] md:w-[90%] md:p-7"
              >
                <span className="font-mono text-sm font-medium">
                  {principle.number} <span className="text-white/75">—</span>
                </span>
                <h3 className="mt-7 text-[clamp(1.8rem,3vw,2.6rem)] leading-[0.9] tracking-[-0.055em]">
                  {principle.title}
                </h3>
                <p className="mt-6 max-w-[28ch] text-sm font-medium leading-[1.3] text-white/95 md:text-base">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden md:block"
          >
            <span className="principle-cross">×</span>
            <span className="principle-cross">×</span>
          </div>
        </div>
      </div>
    </section>
  );
}
