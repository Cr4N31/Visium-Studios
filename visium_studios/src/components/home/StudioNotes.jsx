import { Link } from "react-router-dom";
import { sortedInsights } from "../../data/insights";
import TextScramble from "../../shared/TextScramble";
import RevealImage from "../motion/RevealImage";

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
        <h3 className="max-w-[26ch] text-[clamp(1.05rem,1.6vw,1.375rem)] font-normal leading-[1.22] tracking-[-0.015em] decoration-[#0B0B0B]/40 underline-offset-4 group-hover:underline">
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
        <header className="mb-8 flex items-center justify-between gap-4 border-b border-black/10 pb-6">
          <div className="flex items-start gap-2 md:gap-3">
            <sup className="mt-[0.5em] font-mono text-xs md:text-sm">(06)</sup>
            <h2 className="flex flex-col text-[clamp(1.75rem,12vw,11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em] md:text-[clamp(4.5rem,12vw,11rem)]">
              <span>
                <TextScramble>Our</TextScramble>
              </span>
              <span className="ml-[0.2em] mt-[0.08em]">
                <TextScramble>Insights</TextScramble>
              </span>
            </h2>
          </div>
          <Link
            to="/insights"
            className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-55"
          >
            [All posts]
          </Link>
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
