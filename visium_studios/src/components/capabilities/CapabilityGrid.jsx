import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { capabilities } from "../../data/capabilitiesPage";

const ease = [0.22, 1, 0.36, 1];

// Static class strings so Tailwind picks them up
const slots = [
  { pos: "top-[8%] left-[5%] w-[clamp(10rem,16vw,17rem)]", ratio: "aspect-[4/3]", speed: 22 },
  { pos: "top-[12%] right-[6%] w-[clamp(8rem,11vw,12rem)]", ratio: "aspect-[4/5]", speed: 30 },
  { pos: "bottom-[12%] left-[4%] w-[clamp(9rem,13vw,14rem)]", ratio: "aspect-[3/2]", speed: 26 },
  { pos: "bottom-[9%] right-[5%] w-[clamp(10rem,15vw,16rem)]", ratio: "aspect-[16/10]", speed: 20 },
];

const slotsFor = (n) =>
  n === 3 ? [slots[0], slots[1], slots[3]] : slots.slice(0, n);

const projectFor = (src) => {
  const rallow = src.includes("/Rallow/");
  return rallow
    ? { name: "Rallow™", href: "/work/rallow" }
    : { name: "Horizona", href: "/work/horizona" };
};

// encodeURI handles the spaces in file names like "A - P1.png"
const Media = ({ src, alt, className = "" }) => (
  <img
    src={encodeURI(src)}
    alt={alt}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={`h-full w-full object-cover ${className}`}
  />
);

function FloatingImage({ src, alt, slot, index }) {
  const ref = useRef(null);
  const project = projectFor(src);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [slot.speed, -slot.speed]);

  return (
    <Link
      ref={ref}
      to={project.href}
      aria-label={`Visit ${project.name} project`}
      className={`group pointer-events-auto absolute ${slot.pos} ${slot.ratio} block overflow-hidden rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F4F4F1]`}
    >
      <motion.div
        style={{ y }}
        className="relative h-full w-full overflow-hidden"
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        whileHover={{ x: 8, scale: 1.025 }}
        whileFocus={{ x: 8, scale: 1.025 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1, ease, delay: index * 0.12 }}
      >
        <Media src={src} alt={alt} className="transition-transform duration-500 ease-out group-hover:scale-105" />
        <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B0B0B]/90 via-[#0B0B0B]/25 to-transparent p-3 text-[#F4F4F1] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="text-xs font-medium uppercase tracking-wide">{project.name}</span>
          <span className="mt-1 text-[9px] uppercase tracking-[0.14em]">Visit project ↗</span>
        </span>
      </motion.div>
    </Link>
  );
}

function MobileCarousel({ images, title }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  // Progress based, so the last card registers even when it can't snap
  // fully to the start edge.
  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || images.length < 2) return;
    const max = el.scrollWidth - el.clientWidth;
    const progress = max > 0 ? el.scrollLeft / max : 0;
    setActive(Math.round(progress * (images.length - 1)));
  };

  return (
    <motion.div
      className="relative z-10 -mx-8 mt-14 md:hidden"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.9, ease }}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-pl-[var(--content-gutter)] px-[var(--content-gutter)] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
            <div
            key={`${src}-${i}`}
            className="group relative aspect-[4/5] w-[76%] shrink-0 snap-start overflow-hidden"
          >
            <Media src={src} alt={`${title} selected work ${i + 1}`} />
            <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B0B0B]/90 via-[#0B0B0B]/20 to-transparent p-4 text-[#F4F4F1]">
              <span className="text-sm font-medium uppercase">{projectFor(src).name}</span>
              <Link to={projectFor(src).href} className="mt-1 text-[10px] uppercase tracking-wider">Visit project ↗</Link>
            </span>
          </div>
        ))}
      </div>

      {/* Counter + progress */}
      <div className="mt-5 flex items-center gap-4 px-[var(--content-gutter)]">
        <span className="text-[10px] uppercase tracking-[0.2em] text-white/60 tabular-nums">
          0{active + 1} / 0{images.length}
        </span>
        <div className="flex flex-1 gap-1">
          {images.map((_, i) => (
            <span
              key={i}
              className={`h-px flex-1 transition-colors duration-500 ${
                i === active ? "bg-white" : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function CapabilitySection({ item, index }) {
  const layout = slotsFor(item.slctdWrk.length);
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  return (
    <section
      ref={sectionRef}
      id={item.id}
      data-header-theme="dark"
      className="relative flex min-h-[min(88svh,58rem)] flex-col items-center justify-center overflow-hidden px-[var(--content-gutter)] py-20 md:min-h-[min(82svh,54rem)] md:py-24"
    >
      {/* Desktop: scattered work around the edges */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        {item.slctdWrk.map((src, i) => (
          <FloatingImage
            key={`${src}-${i}`}
            src={src}
            alt={`${item.title} selected work ${i + 1}`}
            slot={layout[i]}
            index={i}
          />
        ))}
      </div>

      {/* Centered content */}
      <motion.div style={{ y: contentY }} className="relative z-10 flex w-full max-w-xl flex-col items-start text-start">
        <motion.p
          className="font-mono md:text-3xl text-white/40 text-xl"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="font-[300]">{item.title}</span>
        </motion.p>

        <motion.h2
          className="mt-3 text-[clamp(2rem,4.5vw,3.75rem)] leading-[0.97] tracking-[-0.04em] text-white"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, ease }}
        >
          <span className="font-[400]">{item.statement}</span>
        </motion.h2>

        <p className="mt-4 max-w-[42rem] text-base leading-relaxed text-white/75 sm:text-lg md:text-xl">
          {item.what}
        </p>

        <Link
          to={`/capabilities/${item.id}`}
          className="hero-cta relative isolate mt-6 inline-flex items-center gap-4 overflow-hidden rounded-full border-2 border-white bg-white px-5 py-2 text-black transition-colors hover:border-white"
        >
          <span className="relative z-[1] font-semibold">Read more →</span>
        </Link>
      </motion.div>

      <MobileCarousel images={item.slctdWrk} title={item.title} />
    </section>
  );
}

function CapabilityGrid() {
  return (
    <>
      {capabilities.map((item, i) => (
        <CapabilitySection id={item.id} key={item.id} item={item} index={i} />
      ))}
    </>
  );
}

export default CapabilityGrid;
