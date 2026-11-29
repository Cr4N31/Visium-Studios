import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

const NORMAL_DELAY = 1400;
const SLOW_NETWORK_DELAY = 800;
const SESSION_CACHE_KEY = "visium-loaded-visual-assets";

function assetKey(element) {
  return element.currentSrc || element.src || element.poster || "";
}

function wasLoadedThisSession(key) {
  if (!key) return false;
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_CACHE_KEY) || "[]").includes(key);
  } catch {
    return false;
  }
}

function rememberLoaded(key) {
  if (!key) return;
  try {
    const loaded = new Set(JSON.parse(sessionStorage.getItem(SESSION_CACHE_KEY) || "[]"));
    loaded.add(key);
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify([...loaded].slice(-250)));
  } catch {
    // Browser storage can be disabled; normal HTTP caching still applies.
  }
}

function isReady(element) {
  if (element instanceof HTMLImageElement) {
    return element.complete;
  }
  return element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
}

function isRequestPending(element) {
  if (element instanceof HTMLImageElement) {
    return !element.complete && Boolean(element.currentSrc || element.src);
  }
  if (element.error) return false;
  return element.networkState === HTMLMediaElement.NETWORK_LOADING &&
    element.readyState < HTMLMediaElement.HAVE_CURRENT_DATA;
}

function VisualAssetLoader() {
  const [overlays, setOverlays] = useState([]);

  useEffect(() => {
    const assets = new Map();
    let id = 0;
    let frame = 0;
    const connection = navigator.connection;
    const delay = connection && /^(slow-2g|2g|3g)$/.test(connection.effectiveType || "")
      ? SLOW_NETWORK_DELAY
      : NORMAL_DELAY;

    const inViewport = (element) => {
      const rect = element.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight &&
        rect.right > 0 && rect.left < window.innerWidth;
    };

    const renderOverlays = () => {
      frame = 0;
      const visible = [];

      assets.forEach((asset, element) => {
        if (!element.isConnected) {
          clearTimeout(asset.timer);
          assets.delete(element);
          return;
        }

        if (isReady(element)) {
          clearTimeout(asset.timer);
          asset.visible = false;
          rememberLoaded(assetKey(element));
          return;
        }

        if (!inViewport(element) || !isRequestPending(element)) {
          clearTimeout(asset.timer);
          asset.timer = null;
          asset.visible = false;
          return;
        }

        if (!asset.timer && !asset.visible) {
          asset.timer = window.setTimeout(() => {
            asset.timer = null;
            if (element.isConnected && inViewport(element) && isRequestPending(element)) {
              asset.visible = true;
            }
            schedule();
          }, delay);
        }

        if (asset.visible) {
          const rect = element.getBoundingClientRect();
          visible.push({
            id: asset.id,
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            radius: getComputedStyle(element).borderRadius,
          });
        }
      });

      setOverlays(visible);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(renderOverlays);
    };

    const observeAsset = (element) => {
      if (assets.has(element)) return;
      const key = assetKey(element);
      if (isReady(element) || wasLoadedThisSession(key)) {
        if (isReady(element)) rememberLoaded(key);
        return;
      }
      const asset = { id: id++, timer: null, visible: false };
      assets.set(element, asset);
      element.addEventListener("load", schedule);
      element.addEventListener("loadstart", schedule);
      element.addEventListener("progress", schedule);
      element.addEventListener("play", schedule);
      element.addEventListener("loadedmetadata", schedule);
      element.addEventListener("loadeddata", schedule);
      element.addEventListener("canplay", schedule);
      element.addEventListener("error", schedule);
    };

    const scan = (root) => {
      if (root instanceof Element && root.matches("img, video")) observeAsset(root);
      root.querySelectorAll?.("img, video").forEach(observeAsset);
      schedule();
    };

    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) =>
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) scan(node);
        }),
      );
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    scan(document);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      assets.forEach((asset, element) => {
        clearTimeout(asset.timer);
        element.removeEventListener("load", schedule);
        element.removeEventListener("loadstart", schedule);
        element.removeEventListener("progress", schedule);
        element.removeEventListener("play", schedule);
        element.removeEventListener("loadedmetadata", schedule);
        element.removeEventListener("loadeddata", schedule);
        element.removeEventListener("canplay", schedule);
        element.removeEventListener("error", schedule);
      });
      mutationObserver.disconnect();
      document.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return createPortal(
    overlays.map(({ id, top, left, width, height, radius }) => (
      <div
        key={id}
        className="pointer-events-none fixed z-[190] flex items-center justify-center overflow-hidden bg-[#0B0B0B]/85 text-[#F4F4F1]"
        style={{ top, left, width, height, borderRadius: radius }}
        role="status"
        aria-live="polite"
        aria-label="Loading visual asset"
      >
        <span className="animate-pulse font-mono text-xs uppercase tracking-widest">Loading</span>
      </div>
    )),
    document.body,
  );
}

export default VisualAssetLoader;
