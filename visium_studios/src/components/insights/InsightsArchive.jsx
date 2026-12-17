import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { sortedInsights, categories } from "../../data/insights";
import InsightCard from "../home/insights/InsightCard";

const filters = ["All", ...categories];
const pad = (n) => String(n).padStart(2, "0");

const MORE = [
  { label: "Our work", to: "/work" },
  { label: "Services", to: "/services" },
  { label: "The studio", to: "/studio" },
];

function InsightsArchive() {
  const [active, setActive] = useState("All");

  const list = useMemo(
    () =>
      active === "All"
        ? sortedInsights
        : sortedInsights.filter((a) => a.category === active),
    [active],
  );

  return (
    <section className="bg-[#0B0B0B] pb-24 text-[#F4F4F1] md:pb-40">
      <div className="site-container grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
        {/* Topic rail: sticky on desktop, scrolling pill row on mobile */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-4 flex justify-between text-[11px] font-light uppercase tracking-[0.04em] text-[#F4F4F1]/50">
            <span>Topics</span>
            <span>({pad(list.length)})</span>
          </p>

          <div
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible"
            role="group"
            aria-label="Filter by topic"
          >
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={active === f}
                onClick={() => setActive(f)}
                className={`shrink-0 rounded-full px-4 py-2 text-[13.5px] transition-colors duration-300 ${
                  active === f
                    ? "bg-[#F4F4F1] text-[#0B0B0B]"
                    : "bg-white/[0.08] text-[#F4F4F1] hover:bg-white/[0.14]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-9 hidden border-t border-white/10 pt-5 lg:block">
            <p className="mb-3 text-[11px] font-light uppercase tracking-[0.04em] text-[#F4F4F1]/50">
              Explore more
            </p>
            {MORE.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block py-1.5 text-[15px] text-[#F4F4F1]/85 transition-all duration-500 hover:translate-x-1.5 hover:text-[#F4F4F1]"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </aside>

        {/* key remounts the grid on filter change, which replays the reveal */}
        <div
          key={active}
          className="ins-grid ins-archive grid gap-x-6 gap-y-10 md:grid-cols-2 md:gap-x-9 md:gap-y-14"
        >
          {list.map((article, i) => (
            <InsightCard
              key={article.id}
              article={article}
              index={i}
              featured={i === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default InsightsArchive;
