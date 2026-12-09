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
        data-cursor-theme="dark"
        className="hero-color-curve pointer-events-none absolute inset-x-0 bottom-0 z-0 md:h-[40%] h-[20%]"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            className="pointer-events-auto md:hidden"
            d="M0 0 Q50 32 100 0 V100 H0 Z"
            fill="#0B0B0B"
          />
          <path
            className="pointer-events-auto hidden md:block"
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
              alt="Visiūm"
            />
            <WordmarkPills
              wordmarkRef={wordmarkRef}
              lettersSolid={lettersSolid}
            />
          </div>
        </div>
      </div>
      <div className="site-container  relative z-10 w-full">
        <VideoMotion src="/assets/video/second_motion.mp4" />
      </div>
    </section>
  );
}

export default Hero;
