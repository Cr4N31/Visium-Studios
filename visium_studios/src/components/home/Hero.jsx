import VisiumText from "./hero/VisiumText";
import VideoMotion from "../../shared/VideoMotion";
import HeroCTA from "./hero/HeroCTA";
function Hero() {
  return (
    <section
      id="home"
      data-header-theme="light"
      className="home-hero relative isolate mx-auto flex w-full max-w-[1800px] flex-col justify-start gap-10 overflow-x-clip bg-[#F4F4F1] px-5 pb-10 pt-20 text-[#0B0B0B] sm:px-7 md:min-h-[min(100svh,58rem)] md:justify-between md:gap-8 md:px-10 md:pb-18 md:pt-24 xl:px-14 2xl:px-20"
    >
      <div className="relative z-10 flex w-full flex-col gap-3 md:flex-row md:items-stretch md:gap-2">
        <div className="aspect-video w-full min-w-0 shrink-0 overflow-hidden rounded-xl md:aspect-auto md:h-auto md:min-h-[16rem] md:flex-1">
          <VideoMotion />
        </div>
        <HeroCTA />
      </div>

      <div className="relative z-10 w-full md:mt-auto">
        <VisiumText />
      </div>
    </section>
  );
}

export default Hero;
