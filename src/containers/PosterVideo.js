import React, {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import "./PosterVideo.css";

// Leave source selection, lazy loading and playback to the existing players.
// A browser can clear its native poster at play(), before it paints a frame.
const PosterVideo = forwardRef(function PosterVideo(
  {className, style, poster, ...videoProps},
  ref
) {
  const player = useRef(null);
  const [started, setStarted] = useState(false);
  useImperativeHandle(ref, () => player.current, []);

  useLayoutEffect(() => {
    if (started || !poster) return;
    const video = player.current;
    let frame;

    function hasPicture() {
      return !video.paused && video.readyState >= 2 && video.videoWidth > 0;
    }

    function watchFrame() {
      if (frame != null || !video.requestVideoFrameCallback) return;
      frame = video.requestVideoFrameCallback(() => {
        frame = null;
        if (hasPicture()) setStarted(true);
      });
    }

    // Cover browsers that lack the frame callback or skip it at startup.
    function checkProgress() {
      if (video.currentTime > 0 && hasPicture()) setStarted(true);
    }

    video.addEventListener("play", watchFrame);
    video.addEventListener("timeupdate", checkProgress);
    if (!video.paused) watchFrame();
    return () => {
      video.removeEventListener("play", watchFrame);
      video.removeEventListener("timeupdate", checkProgress);
      if (frame != null && video.cancelVideoFrameCallback) {
        video.cancelVideoFrameCallback(frame);
      }
    };
  }, [poster, started]);

  return (
    <div className={`poster-video ${className}`} style={style}>
      <video
        {...videoProps}
        ref={player}
        poster={poster}
        onEmptied={() => setStarted(false)}
      />
      {poster && !started && <img src={poster} alt="" draggable={false} />}
    </div>
  );
});

export default PosterVideo;
