import VisiumText from "./hero/VisiumText";
import VideoMotion from "../../shared/VideoMotion";
function Hero() {
  return (
    <section
      id="home"
      data-header-theme="light"
      className="home-hero relative left-1/2 z-20 isolate flex w-screen max-w-none -translate-x-1/2 flex-col justify-start gap-7 overflow-x-hidden bg-[#0B0B0B] pb-10 pt-24 text-[#0B0B0B] md:gap-8 md:pb-12 md:pt-28"
    >
      <div
        aria-hidden="true"
        data-cursor-theme="dark"
        className="hero-color-curve pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[20%] md:h-[40%]"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            className="pointer-events-none md:hidden"
            d="M0 0 Q50 32 100 0 V100 H0 Z"
            fill="#0B0B0B"
          />
          <path
            className="pointer-events-none hidden md:block"
            d="M0 0 Q50 76 100 0 V100 H0 Z"
            fill="#0B0B0B"
          />
        </svg>
      </div>
      <div className="site-container relative z-10 w-full items-center">
        <div className="order-1 min-w-0 md:order-1">
          <VisiumText />
        </div>
        {/*<div className="order-2 mx-auto w-[min(100%,25rem)] md:order-2 md:w-full">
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
        </div> */}
      </div>

      <div className="site-container  relative z-10 w-full">
        <VideoMotion
          src="/assets/video/second_motion.mp4"
          poster="/assets/portfolio_images_optimized/Rallow/VIDEO 01.poster.jpg"
        />
      </div>
    </section>
  );
}

export default Hero;
