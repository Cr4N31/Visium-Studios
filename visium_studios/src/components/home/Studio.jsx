import { useEffect, useRef } from "react";
import {
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { Link } from "react-router-dom";
import team from "../../data/team";
import TextScramble from "../../shared/TextScramble";
import ScrollIndicator from "../../shared/ScrollIndicator"; // adjust path

const AUTO_SPEED = 36;
const LOOP_COPIES = 2;

const teamImageSet = (src) => {
  const base = src.replace("/assets/team/", "/assets/team_optimized/").replace(/\.png$/i, "");
  return `${encodeURI(`${base}.w320.jpg`)} 320w, ${encodeURI(`${base}.w640.jpg`)} 640w`;
};

function Studio() {
  const sectionRef = useRef(null);
  const carouselRef = useRef(null);
  const indicatorRef = useRef(null);
  const directionRef = useRef(1);
  const isMobileRef = useRef(false);
  const isPointerDownRef = useRef(false);
  const dragRef = useRef({ pointerId: null, startX: 0, startScroll: 0 });
  const isInView = useInView(sectionRef, { margin: "100px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => {
      isMobileRef.current = mediaQuery.matches;
      if (!mediaQuery.matches) directionRef.current = 1;
    };

    let previousScrollY = window.scrollY;
    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      if (isMobileRef.current && currentScrollY !== previousScrollY) {
        directionRef.current = currentScrollY > previousScrollY ? 1 : -1;
      }
      previousScrollY = currentScrollY;
    };

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    window.addEventListener("scroll", updateScrollDirection, { passive: true });
    return () => {
      mediaQuery.removeEventListener("change", updateViewport);
      window.removeEventListener("scroll", updateScrollDirection);
    };
  }, []);

  useAnimationFrame((_, delta) => {
    const carousel = carouselRef.current;
    if (!carousel || !isInView || reduce || isPointerDownRef.current) return;

    const loopWidth = carousel.scrollWidth / LOOP_COPIES;
    if (!loopWidth) return;

    const movement = (AUTO_SPEED * Math.min(delta, 32)) / 1000;
    carousel.scrollLeft += directionRef.current * movement;

    if (carousel.scrollLeft >= loopWidth) {
      carousel.scrollLeft -= loopWidth;
    } else if (carousel.scrollLeft < 0) {
      carousel.scrollLeft += loopWidth;
    }
  });

  const getLoopWidth = () => {
    const c = carouselRef.current;
    return c ? c.scrollWidth / LOOP_COPIES : 0;
  };

  const updateIndicator = () => {
    const c = carouselRef.current;
    const loopWidth = getLoopWidth();
    if (!c || !loopWidth) return;
    const pos = ((c.scrollLeft % loopWidth) + loopWidth) % loopWidth;
    indicatorRef.current?.update(pos / loopWidth);
  };

  const seekCarousel = (t) => {
    const c = carouselRef.current;
    const loopWidth = getLoopWidth();
    if (c && loopWidth) c.scrollLeft = t * loopWidth;
  };

  const moveCarousel = (direction) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const distance = Math.min(carousel.clientWidth * 0.75, 420) * direction;
    carousel.scrollBy({ left: distance, behavior: "smooth" });
  };

  const startDrag = (event) => {
    if (event.pointerType !== "mouse") return;
    const carousel = carouselRef.current;
    if (!carousel) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: carousel.scrollLeft,
    };
    isPointerDownRef.current = true;
    carousel.setPointerCapture(event.pointerId);
  };

  const dragCarousel = (event) => {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollLeft = dragRef.current.startScroll - (event.clientX - dragRef.current.startX);
    updateIndicator();
  };

  const stopDrag = (event) => {
    if (dragRef.current.pointerId !== event.pointerId) return;
    if (carouselRef.current?.hasPointerCapture(event.pointerId)) {
      carouselRef.current.releasePointerCapture(event.pointerId);
    }
    dragRef.current.pointerId = null;
    isPointerDownRef.current = false;
  };

  const carouselItems = Array.from({ length: LOOP_COPIES }, (_, copy) =>
    team.map((person) => ({ person, copy })),
  ).flat();

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-[#0B0B0B] py-10 text-white md:py-14"
    >
      <div className="site-container">
        <div className="flex items-start gap-2 md:gap-3">
          <sup className="mt-[0.5em] font-mono text-xs md:text-sm">(04)</sup>
          <h2 className="flex flex-col text-[clamp(3rem,12vw,11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em]">
            <span><TextScramble>Our</TextScramble></span>
            <span className="ml-[0.2em] mt-[0.08em]"><TextScramble>Studio</TextScramble></span>
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-[1.15fr_0.85fr] md:items-end md:gap-12">
          <h3 className="max-w-3xl text-[clamp(2rem,4.5vw,4rem)] leading-[0.98] tracking-[-0.055em]">
            A multidisciplinary studio for brands with somewhere to go.
          </h3>

          <div className="max-w-xl md:justify-self-end">
            <p className="text-sm leading-relaxed text-white/65 md:text-base">
              We bring brand, digital, product, motion, development, and
              strategy together under one visual direction—building the people,
              ideas, and systems behind what comes next.
            </p>
            <Link
              to="/studio"
              className="mt-6 inline-flex items-center gap-3 border-b border-white/30 pb-2 text-xs uppercase tracking-[0.16em] transition-colors hover:border-white"
            >
              Meet the Studio <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-10 md:mt-12">
        <div
          ref={carouselRef}
          onScroll={updateIndicator}
          onPointerDown={startDrag}
          onPointerMove={dragCarousel}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          className="studio-team-carousel flex cursor-grab select-none gap-3 overflow-x-auto overscroll-x-contain px-[var(--content-gutter)] pb-3 active:cursor-grabbing sm:gap-4 md:gap-5"
        >
          {carouselItems.map(({ person, copy }) => (
            <article
              key={`${copy}-${person.name}`}
              aria-hidden={copy > 0}
              className="w-[68vw] max-w-[18rem] shrink-0 sm:w-[42vw] md:w-[28vw] md:max-w-[22rem] lg:w-[23vw]"
            >
              <div className="aspect-[4/5] overflow-hidden bg-white/10">
                <img
                  src={person.image}
                  srcSet={teamImageSet(person.image)}
                  sizes="(max-width: 640px) 68vw, (max-width: 1024px) 42vw, 23vw"
                  alt={copy > 0 ? "" : person.name}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 border-t border-white/15 pt-2.5">
                <p className="text-sm">{person.name}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-white/50 md:text-xs">
                  {person.role}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center px-[var(--content-gutter)]">
          <ScrollIndicator indicatorRef={indicatorRef} onSeek={seekCarousel} />
        </div>
      </div>
    </section>
  );
}

export default Studio;
