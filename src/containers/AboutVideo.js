import React, {useEffect, useLayoutEffect, useRef} from "react";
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

const onAbout = () => /^#?\/?(?:about)?\/?$/.test(window.location.hash);
const sourceForScreen = () =>
  base + (compactLayout() ? "/Metal-1080p.mp4" : "/Metal-1440p.mp4");
const motionQuery = "(prefers-reduced-motion: reduce)";

// Limit special handling to compact layouts with a constrained
// start. Use the actual first-page transfer when available. No speed probe.
function slowPhone() {
  if (!compactLayout()) return false;
  const perf = window.performance;
  let bytes = 0;
  let from = Infinity;
  let to = 0;
  if (perf && perf.getEntriesByType) {
    // The app bundle usually shares the connection with the intro seal.
    for (const entry of perf.getEntriesByType("resource")) {
      if (
        !entry.name.startsWith(window.location.origin + "/static/") ||
        !/\/(main[.\w-]*\.js|umichLogo[.\w-]*\.png)(?:[?#]|$)/i.test(entry.name) ||
        !(entry.transferSize > 0 && entry.encodedBodySize > 0) ||
        !(entry.responseStart > 0 && entry.responseEnd > entry.responseStart)
      ) continue;
      bytes += entry.encodedBodySize;
      from = Math.min(from, entry.responseStart);
      to = Math.max(to, entry.responseEnd);
    }
  }
  const rate = bytes >= 150000
    ? (8 * bytes) / (1000 * (to - from))
    : navigator.connection && navigator.connection.downlink;
  return rate >= 1.2 && rate <= 1.9;
}

// One native player throughout. Only use the indexed 1080p stream on a
// constrained phone when the browser can append its original AVC frames.
const streams = new WeakMap();
function sourceOf(video) {
  const stream = streams.get(video);
  return stream ? stream.src : video.getAttribute("src");
}
function stopStream(video) {
  const stream = streams.get(video);
  if (!stream) return;
  streams.delete(video);
  stream.controller.abort();
  clearTimeout(stream.timer);
  while (video.firstChild) video.removeChild(video.firstChild);
  URL.revokeObjectURL(stream.url);
}

// Keep the MP4 table and streaming code out of the normal startup path.
// A missing or slow chunk never holds the page past the intro.
function warm(video, src) {
  if (!slowPhone() || !(window.MediaSource || window.ManagedMediaSource)) {
    video.src = src;
    return;
  }
  import("./AboutBuffer").then(({default: bufferVideo}) => {
    if (
      waitingPlayer === video && onAbout() && !document.hidden &&
      !window.matchMedia(motionQuery).matches &&
      !(navigator.connection && navigator.connection.saveData)
    ) {
      bufferVideo(video, src, streams, stopStream);
    }
  }).catch(() => {
    if (waitingPlayer === video && !streams.has(video)) video.src = src;
  });
}

function newPlayer() {
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.poster = homePoster;
  video.preload = "none";
  return video;
}

function release(video) {
  stopStream(video);
  video.pause();
  video.removeAttribute("src");
  video.load();
}

// Hand the actual player to React. Never run two downloads in parallel.
let waitingPlayer;
let expiration;
function takePlayer() {
  const video = waitingPlayer;
  waitingPlayer = null;
  clearTimeout(expiration);
  window.removeEventListener("hashchange", cancelWarmup);
  document.removeEventListener("visibilitychange", cancelWarmup);
  return video;
}
function cancelWarmup() {
  const video = takePlayer();
  if (video) release(video);
}

if (typeof document !== "undefined" && onAbout()) {
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = homePoster;
  document.head.appendChild(preload);
  prepareAwardPhoto();

  if (
    !document.hidden &&
    !window.matchMedia(motionQuery).matches &&
    !(navigator.connection && navigator.connection.saveData)
  ) {
    waitingPlayer = newPlayer();
    waitingPlayer.preload = "auto";
    warm(waitingPlayer, sourceForScreen());
    window.addEventListener("hashchange", cancelWarmup);
    document.addEventListener("visibilitychange", cancelWarmup);
    expiration = setTimeout(cancelWarmup, 15000);
  }
}

function OpeningVideo({label}) {
  const slot = useRef(null);
  useLayoutEffect(() => {
    const box = slot.current;
    const source = sourceForScreen();
    const reduce = window.matchMedia(motionQuery);
    let video = takePlayer();
    if (video && (reduce.matches || sourceOf(video) !== source)) {
      release(video);
      video = null;
    }
    if (!video) video = newPlayer();
    video.setAttribute("aria-label", label);
    const cover = new Image();
    cover.alt = "";
    cover.draggable = false;
    cover.src = homePoster;
    box.appendChild(video);
    box.appendChild(cover);

    const rect = box.getBoundingClientRect();
    let visible = rect.top < window.innerHeight && rect.bottom > 0;
    let disposed = false;
    let manual = false;
    let retried = false;
    let started = false;
    let attempt = 0;
    let frame, watch, timeout;
    const active = () => !disposed && visible && !document.hidden;

    // Only reveal a real frame. Defer looping until playback advances so
    // WebKit can buffer the initial stream without a second range request.
    function reveal() {
      if (disposed || video.paused || video.readyState < 2 || !video.videoWidth) return;
      if (cover.parentNode) cover.remove();
    }
    function watchFrame() {
      if (frame == null && video.requestVideoFrameCallback) {
        frame = video.requestVideoFrameCallback(() => {
          frame = null;
          reveal();
        });
      }
    }
    function progress() {
      if (
        started || video.paused || video.currentTime <= 0 ||
        video.readyState < 2 || !video.videoWidth
      ) return;
      if (!video.loop) video.loop = true;
      reveal();
      if (video.currentTime >= 0.2) {
        started = true;
        clearTimeout(timeout);
      }
    }
    function allowTap() {
      clearTimeout(timeout);
      manual = true;
      video.controls = true;
    }
    function reset(src) {
      stopStream(video);
      attempt++;
      started = false;
      video.loop = false;
      if (!cover.parentNode) box.appendChild(cover);
      video.src = src;
      sync();
    }
    const stream = streams.get(video);
    if (stream) stream.retry = () => reset(source);
    function failed() {
      if (disposed || !video.error) return;
      if (streams.has(video)) {
        reset(source);
      } else if (video.getAttribute("src") === source && [2, 3, 4].includes(video.error.code)) {
        reset(base + "/Metal.mp4");
      } else {
        allowTap();
      }
    }
    // Slow but active downloads get more time. Retry a silent start once.
    function checkStart() {
      clearTimeout(timeout);
      if (started || !active() || manual || reduce.matches) return;
      timeout = setTimeout(() => {
        if (!active() || started || manual || reduce.matches) return;
        progress();
        if (started) return;
        if (retried) {
          video.pause();
          allowTap();
          return;
        }
        retried = true;
        reset(sourceOf(video));
      }, 6000);
    }
    function sync() {
      if (disposed) return;
      if (!active()) {
        attempt++;
        clearTimeout(timeout);
        video.pause();
        return;
      }
      const controls = manual || reduce.matches;
      if (video.controls !== controls) video.controls = controls;
      // Switching a buffered player back to preload="none" can restart
      // the transfer when a browser requires a tap instead of autoplay.
      if (!controls && video.preload !== "auto") video.preload = "auto";
      if (!sourceOf(video)) video.src = source;
      if (video.controls) return;
      checkStart();
      if (!video.paused) return;
      const token = ++attempt;
      const pending = video.play();
      if (pending) pending.catch(error => {
        if (!active() || token !== attempt || error.name === "AbortError") return;
        if (video.error) {
          failed();
        } else if (error.name === "NotSupportedError" && streams.has(video)) {
          reset(source);
        } else if (
          error.name === "NotSupportedError" && video.getAttribute("src") === source
        ) {
          // A failed play() can reject before the corresponding error event.
          reset(base + "/Metal.mp4");
        } else {
          allowTap();
        }
      });
    }
    function motionChanged() {
      attempt++;
      clearTimeout(timeout);
      if (reduce.matches) video.pause();
      sync();
    }
    video.addEventListener("play", watchFrame);
    video.addEventListener("timeupdate", progress);
    video.addEventListener("progress", checkStart);
    video.addEventListener("error", failed);
    if ("IntersectionObserver" in window) {
      watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      watch.observe(box);
    } else {
      visible = true;
    }
    document.addEventListener("visibilitychange", sync);
    if (reduce.addEventListener) reduce.addEventListener("change", motionChanged);
    else if (reduce.addListener) reduce.addListener(motionChanged);
    if (video.error) failed();
    else sync();

    return () => {
      disposed = true;
      clearTimeout(timeout);
      if (watch) watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (reduce.removeEventListener) reduce.removeEventListener("change", motionChanged);
      else if (reduce.removeListener) reduce.removeListener(motionChanged);
      video.removeEventListener("play", watchFrame);
      video.removeEventListener("timeupdate", progress);
      video.removeEventListener("progress", checkStart);
      video.removeEventListener("error", failed);
      if (frame != null && video.cancelVideoFrameCallback) {
        video.cancelVideoFrameCallback(frame);
      }
      release(video);
      video.remove();
      cover.remove();
    };
  }, [label]);
  return <div className="poster-video video-background__video" ref={slot} />;
}

export default function AboutVideo(props) {
  if (props.hero && props.file === "Metal.mp4") {
    return <OpeningVideo label={props.label} />;
  }
  return <HighlightVideo {...props} />;
}

function HighlightVideo({file, label, hero = false}) {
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

    const source = base + "/" + file;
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
