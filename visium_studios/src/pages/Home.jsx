import { useLayoutEffect, useRef } from "react";

import Hero from "../components/home/Hero";
import StackedHero from "../shared/StackedHero";
import StackUnder from "../shared/StackUnder";
import FeaturedWork from "../components/home/FeaturedWork";
import Studio from "../components/home/Studio";
import StudioNotes from "../components/home/StudioNotes";
import Services from "../components/home/Services";
import About from "../components/home/About";
import OneStudio from "../components/home/OneStudio";
import HowWeWork from "../components/home/HowWeWork";
import useScrollMemory from "../hooks/useScrollMemory";
import Process from "../components/home/Process";
import Options from "../components/home/Options";
import ProcessAnimation from "../components/home/ProcessAnimation";
import Testimonials from "../components/home/Testimonials";
import FAQ from "../components/home/FAQ";

function Home({ onThemeChange, onServiceCtaVisibilityChange }) {
  const themeRef = useRef(null);
  const nextSectionRef = useRef(null);
  useScrollMemory();

  useLayoutEffect(() => {
    const updateTheme = () => {
      const marker = window.innerHeight * 0.18;
      const sections = [...document.querySelectorAll("[data-header-theme]")];
      const current = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      const nextTheme = current?.dataset.headerTheme === "light";
      if (themeRef.current !== nextTheme) {
        themeRef.current = nextTheme;
        onThemeChange(nextTheme);
      }
    };

    let frameId = 0;
    const scheduleUpdate = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        updateTheme();
      });
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.cancelAnimationFrame(frameId);

      themeRef.current = false;
      onThemeChange(false);
    };
  }, [onThemeChange]);

  return (
    <main className="home-page bg-black">
      <div className="bg-[#0B0B0B]">
        <Hero />
      </div>

      <div ref={nextSectionRef} className="relative z-10 bg-[#0B0B0B]">
        <div className="flex flex-col gap-12 py-8">
          <About />
          <OneStudio />
          <div id="work-preview">
            <FeaturedWork />
          </div>
          {/* <div data-header-theme="light">
            <HowWeWork />
          </div>*/}

          <StackUnder under={<Process />}>
            <Services
              onFloatingCtaVisibilityChange={onServiceCtaVisibilityChange}
            />
          </StackUnder>

          <ProcessAnimation />
          <Options />
          <div id="studio-preview">
            <Studio />
          </div>
          <Testimonials />
          <FAQ />
          <div id="studio-notes">
            <StudioNotes />
          </div>
        </div>
      </div>
    </main>
  );
}

export default Home;
