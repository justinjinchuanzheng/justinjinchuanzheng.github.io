import React, {useEffect, useRef} from "react";
import PosterVideo from "./PosterVideo";

const base = process.env.PUBLIC_URL || "";
const homePoster =
  base +
  (typeof window !== "undefined" &&
  window.innerWidth * (window.devicePixelRatio || 1) <= 1280
    ? "/about-media/Metal-small.webp"
    : "/about-media/Metal.webp");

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

    video.muted = true;
    function sync() {
      if (disposed) return;
      if (document.hidden || !visible) video.pause();
      if (reduce.matches || manual) {
        if (hero) {
          video.controls = true;
          if (!video.hasAttribute("src")) {
            video.preload = "none";
            video.src = base + "/" + file;
          }
        }
        return;
      }
      if (document.hidden) return;
      if ((near || visible) && !video.hasAttribute("src")) {
        video.preload = "auto";
        video.src = base + "/" + file;
      }
      if (visible && video.paused) {
        const pending = video.play();
        if (pending) pending.catch(error => {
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
