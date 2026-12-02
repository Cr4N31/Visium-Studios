import VisiumText from "./hero/VisiumText";
import VideoMotion from "../../shared/VideoMotion";
import { useRef, useState } from "react";
import WordmarkPills from "./hero/WordmarkPills";
function Hero() {
  const [lettersSolid, setLettersSolid] = useState(false);
  const wordmarkRef = useRef(null);
  return (
    <section
      id="home"
      data-header-theme="light"
      className="home-hero relative z-0 isolate mx-auto flex w-full max-w-[1800px] flex-col justify-start gap-7 overflow-x-clip bg-[#F4F4F1] pb-10 pt-24 text-[#0B0B0B] md:gap-8 md:pb-12 md:pt-28"
    >
      <div
        aria-hidden="true"
        className="hero-color-curve pointer-events-none absolute inset-x-0 bottom-0 z-0 md:h-[40%] h-[20%]"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            className="md:hidden"
            d="M0 0 Q50 32 100 0 V100 H0 Z"
            fill="#0B0B0B"
          />
          <path
            className="hidden md:block"
            d="M0 0 Q50 76 100 0 V100 H0 Z"
            fill="#0B0B0B"
          />
        </svg>
      </div>
      <div className="site-container relative z-10 grid w-full grid-cols-1 items-center gap-8 md:grid-cols-[1fr_0.82fr] md:gap-12">
        <div className="order-1 min-w-0 md:order-1">
          <VisiumText />
        </div>
        <div className="order-2 mx-auto w-[min(100%,25rem)] md:order-2 md:w-full">
          <div className="relative isolate" ref={wordmarkRef}>
            <img
              className="relative z-0 block w-full object-contain"
              src="/assets/logo/visium hero logo.png"
              alt="Visium"
            />
            <WordmarkPills wordmarkRef={wordmarkRef} lettersSolid={lettersSolid} />
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#0B0B0B]/65">
            <input
              type="checkbox"
              checked={lettersSolid}
              onChange={(event) => setLettersSolid(event.target.checked)}
              className="accent-[#0B0B0B]"
            />
            Letters solid
          </label>
        </div>
      </div>
      <div className="site-container relative z-10 w-full">
        <VideoMotion src="/assets/video/second_motion.mp4" />
      </div>
    </section>
  );
}

export default Hero;
