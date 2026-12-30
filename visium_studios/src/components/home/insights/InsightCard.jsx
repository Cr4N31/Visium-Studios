import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import InsightCover, { COVER_KEYS, TONE_KEYS } from "./InsightCover";
import "./Insights.css";

const shortDate = (iso) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(iso))
    .replaceAll("/", ".");

// Pass `featured` for the wide lead card (archive only).
// Cover and tone fall back to the article id, so the same article
// looks identical on the homepage and in the archive.
function InsightCard({ article, index = 0, featured = false }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  const tags = article.tags ?? (article.category ? [article.category] : []);
  const n = (article.id ?? 1) - 1;
  const variant = article.cover ?? COVER_KEYS[n % COVER_KEYS.length];
  const tone = article.coverTone ?? TONE_KEYS[n % TONE_KEYS.length];

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      to={`/insights/${article.slug}`}
      style={{ "--d": `${(index % 2) * 0.12}s` }}
      className={`ins-card group block min-w-0 text-[#F4F4F1] ${seen ? "ins-in" : ""} ${
        featured ? "ins-feat md:col-span-2" : ""
      }`}
    >
      <div className="ins-media">
        <InsightCover variant={variant} tone={tone} />

        {tags.length > 0 && (
          <div className="ins-tab">
            <div className="ins-tab-clip">
              <div className="ins-tab-row">
                {tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        <span className="ins-go" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 9h12M10 4l5 5-5 5" />
          </svg>
        </span>
      </div>

      <div className="ins-fade mt-5 flex items-center gap-3 text-sm text-[#F4F4F1]/55">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F4F4F1]">
          <img src="/assets/logo/visiumSingleLogoBlack.png" alt="" className="size-4 object-contain" />
        </span>
        <span className="font-medium text-[#F4F4F1]">{article.author}</span>
        <time className="ml-auto" dateTime={article.date}>
          {shortDate(article.date)}
        </time>
      </div>

      <p
        className={`ins-fade mt-3.5 font-medium leading-[1.22] tracking-[-0.01em] ${
          featured
            ? "max-w-[20ch] text-[clamp(1.6rem,3vw,2.5rem)]"
            : "max-w-[22ch] text-[clamp(1.2rem,1.8vw,1.55rem)]"
        }`}
      >
        {article.title}
      </p>

      {featured && article.excerpt && (
        <p className="ins-fade mt-3 hidden max-w-[46ch] text-[15px] leading-relaxed text-[#F4F4F1]/55 md:block">
          {article.excerpt}
        </p>
      )}
    </Link>
  );
}

export default InsightCard;
