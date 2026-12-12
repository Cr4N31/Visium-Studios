import { Link } from "react-router-dom";
import { sortedInsights } from "../../data/insights";
import TextScramble from "../../shared/TextScramble";
import RevealImage from "../motion/RevealImage";

// ---- Header copy: edit here ----------------------------------------------
const SECTION_NO = "(06)";
const LABEL = "Our Insights";
const HEADLINE = "Notes from the studio on brand, design and build.";
const SUPPORT =
  "Practical thinking from our team, shared as we work with founders from first idea to launch.";
// ---------------------------------------------------------------------------

// Category line shown above the title. Reads `tags` (array) or `category` /
// `tag` (string) from the article, whichever your data uses.
function getTags(article) {
  if (Array.isArray(article.tags)) return article.tags.join(", ");
  return article.category ?? article.tag ?? "";
}

function InsightCard({ article, index }) {
  const tags = getTags(article);

  return (
    <Link
      to={`/insights/${article.slug}`}
      className="group flex min-w-0 rounded-t-2xl flex-col overflow-hidden bg-[#F4F4F1] text-[#0B0B0B]"
    >
      <RevealImage
        src={article.image}
        alt={article.title}
        loading="lazy"
        className="aspect-[350/185] w-full"
        imageWrapperClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        imageClassName="absolute inset-0 h-full w-full object-cover"
        delay={index * 0.08}
      />

      <div className="flex min-h-[9.5rem] flex-1 flex-col gap-3 p-5 md:min-h-[10.5rem]">
        {tags && (
          <p className="text-[11px] uppercase leading-none tracking-[0.01em] text-[#0B0B0B]/80">
            {tags}
          </p>
        )}
        <h3 className="inline-block max-w-[26ch] rounded-full px-2 py-1 text-[clamp(1.05rem,1.6vw,1.375rem)] font-normal leading-[1.22] tracking-[-0.015em] transition-colors group-hover:bg-[#0B0B0B]/[0.04]">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}

function StudioNotes() {
  return (
    <section className="bg-[#0B0B0B] px-[var(--content-gutter)] py-8 text-white md:py-10">
      <div className="mx-auto max-w-[90rem]">
        {/* Header: small label, big headline on the left,
            smaller supporting text on the right. */}
        <header className="mb-10 md:mb-16">
          <p className="mb-4 flex items-start gap-2 text-xs font-light uppercase leading-none tracking-[-0.02em] text-[#F4F4F1]/50 md:mb-5 md:text-sm">
            <span>
              <TextScramble>{LABEL}</TextScramble>
            </span>
          </p>

          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16">
            <h2 className="max-w-[16ch] text-[clamp(2.4rem,5.5vw,5.5rem)] font-normal leading-[0.92] tracking-[-0.06em]">
              <TextScramble>{HEADLINE}</TextScramble>
            </h2>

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

        <div className="grid gap-6 md:grid-cols-3 md:gap-6 lg:gap-9">
          {sortedInsights.slice(0, 3).map((article, index) => (
            <InsightCard key={article.id} article={article} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default StudioNotes;
