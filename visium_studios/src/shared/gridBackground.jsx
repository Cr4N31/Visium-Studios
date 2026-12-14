import { useLayoutEffect } from "react";

export const GRID_SIZE = 64;
export const GRID_COLOR = "rgba(244,244,241,.06)";
export const GRID_BG = "#0B0B0B";

// Spread this into a section's style. backgroundPosition is set by the hook.
export const gridStyle = {
  backgroundColor: GRID_BG,
  backgroundImage: `linear-gradient(${GRID_COLOR} 1px,transparent 1px),linear-gradient(90deg,${GRID_COLOR} 1px,transparent 1px)`,
  backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
  backgroundPosition: "0px 0px",
};

// Anchors the section's grid to a single page-wide lattice, so adjacent
// sections continue each other's lines exactly, whatever their heights.
export function useGridSync(ref) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const apply = () => {
      const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
      const off = ((top % GRID_SIZE) + GRID_SIZE) % GRID_SIZE;
      el.style.backgroundPosition = `0px ${-off}px`;
    };

    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(document.body);
    window.addEventListener("resize", apply);
    window.addEventListener("load", apply);
    document.fonts?.ready?.then(apply);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
      window.removeEventListener("load", apply);
    };
  }, [ref]);
}
