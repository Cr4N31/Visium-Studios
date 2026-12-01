import VisiumText from "./hero/VisiumText";
import VideoMotion from "../../shared/VideoMotion";
function Hero() {
  return (
    <section
      id="home"
      data-header-theme="light"
      className="home-hero relative rounded-t-[60px] isolate mx-auto flex w-full max-w-[1800px] flex-col justify-start gap-7 overflow-x-clip bg-[#F4F4F1] px-5 pb-10 pt-24 text-[#0B0B0B] sm:px-7 md:gap-8 md:px-10 md:pb-12 md:pt-28 xl:px-14 2xl:px-20"
    >
      <div className="site-container relative z-10 grid w-full grid-cols-1 items-center gap-8 md:grid-cols-[1fr_0.82fr] md:gap-12">
        <div className="order-2 min-w-0 md:order-1">
          <VisiumText />
        </div>
        <img
          className="order-1 mx-auto w-[min(100%,25rem)] object-contain md:order-2 md:w-full"
          src="/assets/logo/visium hero logo.png"
          alt="Visium"
        />
      </div>
      <div className="site-container relative z-10 w-full">
        <VideoMotion src="/assets/video/second_motion.mp4" />
      </div>
    </section>
  );
}

export default Hero;
