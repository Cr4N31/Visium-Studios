import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useLenis } from "../components/motion/lenisContext";

function WorkComingSoonDialog() {
  const lenis = useLenis();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [lenis]);

  return createPortal(
    <div className="fixed inset-x-0 bottom-0 top-20 z-[100] grid min-h-[calc(100dvh-5rem)] place-items-center overflow-y-auto bg-[#0B0B0B]/55 p-4 backdrop-blur-lg sm:p-6">
      <section
        role="dialog"
        aria-labelledby="work-coming-soon-title"
        aria-describedby="work-coming-soon-description"
        className="w-full max-w-[34rem] rounded-3xl border border-black/10 bg-[#F4F4F1] px-6 py-10 text-center text-[#0B0B0B] shadow-[0_32px_120px_rgba(0,0,0,0.35)] sm:px-12 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 grid size-14 place-items-center rounded-full bg-[#0B0B0B] text-[#F4F4F1]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        <h1
          id="work-coming-soon-title"
          className="text-[clamp(2rem,7vw,3rem)] font-medium leading-none tracking-[-0.05em]"
        >
          Coming soon
        </h1>
        <p
          id="work-coming-soon-description"
          className="mx-auto mt-5 max-w-[40ch] text-sm leading-relaxed text-[#0B0B0B]/70 sm:text-base"
        >
          We&apos;re adding the full case studies of our projects. They&apos;ll
          be here very soon.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/call-page"
            className="inline-flex items-center gap-3 rounded-full bg-[#0B0B0B] px-6 py-3.5 text-sm font-semibold text-[#F4F4F1] transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]"
          >
            Book a free call <span aria-hidden="true">→</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#0B0B0B]/75 transition-colors hover:text-[#0B0B0B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B]"
          >
            Back to home <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export default WorkComingSoonDialog;
