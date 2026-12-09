import ScrubText from "../../shared/ScrubText";

function StudioBrands() {
  return (
    <section className="border-t border-white/10 bg-black px-[var(--content-gutter)] py-32 text-center md:py-44">
      <ScrubText
        as="p"
        className="mx-auto max-w-md text-2xl leading-snug tracking-[-0.03em] md:text-4xl"
      >
        The brands you know today are shaped by defining moments.
      </ScrubText>
    </section>
  );
}

export default StudioBrands;
