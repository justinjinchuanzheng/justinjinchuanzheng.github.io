import React, {useEffect, useRef} from "react";
import PosterVideo from "./PosterVideo";

const base = process.env.PUBLIC_URL || "";
const homePoster =
  base +
  (typeof window !== "undefined" &&
  window.innerWidth * (window.devicePixelRatio || 1) <= 1280
    ? "/about-media/Metal-small.webp"
    : "/about-media/Metal.webp");

// Match the image and breakpoint in Greeting.js. Keep the large image
// on demand when opening the photo on a phone.
const compactLayout = () => window.matchMedia("(max-width: 900px)").matches;

function prepareAwardPhoto() {
  if (document.hidden || (navigator.connection && navigator.connection.saveData)) {
    return;
  }

  const image = new Image();
  image.decoding = "async";
  if (compactLayout()) {
    image.src = base + "/about-media/Award-small.webp";
  } else {
    // Supply both formats together so the browser fetches just one.
    const picture = document.createElement("picture");
    const avif = document.createElement("source");
    avif.type = "image/avif";
    avif.srcset = base + "/about-media/Award.avif";
    picture.appendChild(avif);
    picture.appendChild(image);
    image.src = base + "/about-media/Award.webp";
  }
  if (image.decode) image.decode().catch(() => {});
}

// Have the first frame ready when the existing intro finishes.
if (
  typeof document !== "undefined" &&
  /^#?\/?(?:about)?\/?$/.test(window.location.hash)
) {
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = homePoster;
  document.head.appendChild(preload);
  prepareAwardPhoto();
}

export default function AboutVideo({file, label, hero = false}) {
  const ref = useRef(null);
  const poster = hero
    ? homePoster
    : base + "/about-media/" + file.replace(/\.mp4$/, ".webp");

  useEffect(() => {
    const video = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observe = "IntersectionObserver" in window;
    let near = !observe;
    let visible = !observe;
    let disposed = false;
    let manual = false;
    let warm, watch;

    // Choose one rendition per mount so rotation never restarts playback.
    const original = base + "/" + file;
    const topVideo = hero && file === "Metal.mp4";
    const source = topVideo
      ? base + (compactLayout() ? "/Metal-1080p.mp4" : "/Metal-1440p.mp4")
      : original;
    function useOriginal() {
      if (disposed || video.getAttribute("src") !== source) return;
      // Retry the existing 4K clip once if the new file cannot load or decode.
      if (!video.error || ![2, 3, 4].includes(video.error.code)) return;
      video.src = original;
      sync();
    }
    if (topVideo) video.addEventListener("error", useOriginal);

    video.muted = true;
    function sync() {
      if (disposed) return;
      if (document.hidden || !visible) video.pause();
      if (reduce.matches || manual) {
        if (hero) {
          video.controls = true;
          if (!video.hasAttribute("src")) {
            video.preload = "none";
            video.src = source;
          }
        }
        return;
      }
      if (document.hidden) return;
      if ((near || visible) && !video.hasAttribute("src")) {
        video.preload = "auto";
        video.src = source;
      }
      if (visible && video.paused) {
        const attemptedSrc = video.getAttribute("src");
        const pending = video.play();
        if (pending) pending.catch(error => {
          // A failed rendition can reject play() before or after its error event.
          if (topVideo && attemptedSrc !== video.getAttribute("src")) return;
          if (
            topVideo && attemptedSrc === source &&
            (video.error || error.name === "NotSupportedError")
          ) return;
          if (!disposed && visible && hero && error.name !== "AbortError") {
            manual = true;
            video.controls = true;
          }
        });
      }
    }
    function motionChanged() {
      if (reduce.matches) video.pause();
      else if (hero && !manual) video.controls = false;
      sync();
    }
    if (observe) {
      if (!hero) {
        warm = new IntersectionObserver(([entry]) => {
          near = entry.isIntersecting;
          sync();
        }, {rootMargin: "280px 0px"});
        warm.observe(video);
      }
      watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      watch.observe(video);
    }
    document.addEventListener("visibilitychange", sync);
    if (reduce.addEventListener) reduce.addEventListener("change", motionChanged);
    else if (reduce.addListener) reduce.addListener(motionChanged);
    sync();
    return () => {
      disposed = true;
      if (topVideo) video.removeEventListener("error", useOriginal);
      if (warm) warm.disconnect();
      if (watch) watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (reduce.removeEventListener) reduce.removeEventListener("change", motionChanged);
      else if (reduce.removeListener) reduce.removeListener(motionChanged);
      video.pause();
    };
  }, [file, hero]);

  return (
    <PosterVideo
      ref={ref}
      className={hero ? "video-background__video" : "research-highlight-video"}
      aria-label={label}
      poster={poster}
      preload="none"
      loop
      muted
      playsInline
    />
  );
}
