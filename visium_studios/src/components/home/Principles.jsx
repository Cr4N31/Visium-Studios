const principles = [
  {
    number: "01",
    title: <>Brand<br />Clarity</>,
    description: "Decisions that help brands reposition and commit.",
  },
  {
    number: "02",
    title: <>Creative<br />Craft</>,
    description: "Visually confident design built to stand out.",
  },
  {
    number: "03",
    title: <>Commercial<br />Momentum</>,
    description: "Scalable systems with growth in mind.",
  },
];

export default function Principles() {
  return (
    <section className="relative isolate overflow-hidden bg-[#11110f] px-5 py-16 text-white sm:px-8 md:px-10 md:py-24">
      <div aria-hidden="true" className="principles-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="site-container">
        <div className="mb-8 max-w-2xl md:mb-12">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-white/55">How we make a difference</p>
          <h2 className="text-[clamp(2rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.05em]">Built to make brands <i>matter.</i></h2>
        </div>
        <div className="relative">
          <div className="grid gap-4 md:grid-cols-3 md:gap-10">
            {principles.map((principle) => (
              <article key={principle.number} className="principle-card relative flex min-h-[14.5rem] flex-col justify-between overflow-hidden rounded-tl-2xl rounded-tr-[3.5rem] border border-white/25 bg-white/[0.12] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.35)] backdrop-blur-2xl sm:min-h-[15.5rem] sm:p-6 md:min-h-[17.5rem]">
                <span className="font-mono text-sm">{principle.number} <span className="text-white/55">—</span></span>
                <h3 className="mt-7 text-[clamp(1.8rem,3vw,2.6rem)] leading-[0.9] tracking-[-0.055em]">{principle.title}</h3>
                <p className="mt-6 max-w-[28ch] text-sm leading-[1.25] text-white/75 md:text-base">{principle.description}</p>
              </article>
            ))}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden md:block">
            <span className="principle-cross">×</span>
            <span className="principle-cross">×</span>
          </div>
        </div>
      </div>
    </section>
  );
}
