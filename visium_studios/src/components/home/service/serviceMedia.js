const optimizedStills = new Set([
  "Horizona/A - P1.png",
  "Horizona/F - P6.png",
  "Horizona/C - P3.png",
  "Horizona/B - P12.png",
  "Horizona/E - 25.png",
  "Rallow/B - P22.png",
  "Rallow/B - P32.png",
  "Rallow/E - P35.png",
  "Rallow/I - P19.png",
  "Rallow/F - P36.png",
]);

const videos = {
  "/assets/portfolio_images/Horizona/Video 01.gif": "horizona-01",
  "/assets/portfolio_images/Horizona/Video 02.gif": "horizona-02",
  "/assets/portfolio_images/Rallow/VIDEO 01.gif": "rallow-01",
  "/assets/portfolio_images/Rallow/VIDEO 02.gif": "rallow-02",
};

export function serviceVideo(src) {
  const name = videos[src];
  if (!name) return null;
  const base = `/assets/service-media/${name}`;
  return { poster: `${base}.webp`, webm: `${base}.webm`, mp4: `${base}.mp4` };
}

export function serviceImageProps(src) {
  const video = serviceVideo(src);
  if (video) return { src: video.poster };
  const prefix = "/assets/portfolio_images/";
  const relative = src?.startsWith(prefix) ? src.slice(prefix.length) : "";
  if (!optimizedStills.has(relative)) return { src };
  const base = `/assets/portfolio_images_optimized/${encodeURI(relative.slice(0, -4))}`;
  return {
    src: `${base}.w480.jpg`,
    srcSet: `${base}.w480.jpg 480w, ${base}.w960.jpg 960w`,
    sizes: "(min-width: 1024px) 320px, (min-width: 768px) 30vw, 48vw",
  };
}
