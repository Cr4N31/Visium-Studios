import { Link } from "react-router-dom";
import { sortedInsights } from "../../data/insights";
import TextScramble from "../../shared/TextScramble";
import HeaderTagline from "../../shared/HeaderTagline";
import InsightCard from "./insights/InsightCard";

// ---- Header copy: edit here ----------------------------------------------
const LABEL = "Our Insights";
const HEADLINE = "Notes from the studio on brand, design and build.";
const SUPPORT =
  "Practical thinking from our team on strategy, brand, digital and technology.";
// ---------------------------------------------------------------------------

function StudioNotes() {
  return (
    <section className="bg-[#0B0B0B] px-[var(--content-gutter)] py-8 text-white md:py-10">
      <div className="mx-auto max-w-[90rem]">
        <header className="mb-10 md:mb-16">
          <h2 className="mb-4 flex items-start gap-2 text-xs font-light uppercase leading-none tracking-[-0.02em] text-[#F4F4F1]/50 md:mb-5 md:text-sm">
            <HeaderTagline theme="dark">
              <TextScramble>{LABEL}</TextScramble>
            </HeaderTagline>
          </h2>

          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16">
            <p className="max-w-[16ch] text-[clamp(2.4rem,5.5vw,5.5rem)] font-normal leading-[0.92]">
              <TextScramble>{HEADLINE}</TextScramble>
            </p>

            <div className="flex min-w-0 flex-col gap-5 md:items-end md:pt-3 md:text-right">
              <p className="max-w-[36ch] text-sm leading-relaxed text-white/70 md:text-lg md:leading-snug">
                {SUPPORT}
              </p>
              <Link
                to="/insights"
                className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-55"
              >
                [All posts]
              </Link>
            </div>
          </div>
        </header>

        <div className="ins-grid grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-9">
          {sortedInsights.slice(0, 3).map((article, index) => (
            <InsightCard key={article.id} article={article} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default StudioNotes;
