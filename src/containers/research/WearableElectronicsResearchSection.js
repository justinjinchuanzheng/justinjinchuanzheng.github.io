import React, {useEffect, useRef, useState} from "react";
import PosterVideo from "../PosterVideo";
import {Fade} from "react-reveal";
import "../skills/Skills.scss";

const publicUrl = process.env.PUBLIC_URL || "";

// Keep the first pair of posters ready. The lower clips wait until the
// visitor approaches them, so they don't compete for the initial download.
function WearableVideo({src, poster, label, firstRow, fallback, ratio = "16 / 9"}) {
  const ref = useRef(null);
  const [showPoster, setShowPoster] = useState(Boolean(firstRow));

  useEffect(() => {
    const video = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observe = "IntersectionObserver" in window;
    let nearby = !observe;
    let visible = !observe;
    let manual = false;
    let disposed = false;
    let source = src;
    let warm, watch;
    let watchdog;
    let retried = false;

    // An unsupported video decoder can still play the audio track and
    // resolve play(). Verify that a visible player really advances.
    function checkProgress() {
      if (disposed || document.hidden || !visible || motion.matches || manual) return;
      const start = video.currentTime;
      const testingDesktop = fallback && source !== fallback;
      watchdog = setTimeout(() => {
        if (disposed || document.hidden || !visible || motion.matches || manual) return;
        const missingPicture = video.readyState >= 2 && video.videoWidth === 0;
        const stalled = video.readyState >= 3 && !video.seeking &&
          !video.paused && video.currentTime === start;
        if (missingPicture || stalled) {
          if (testingDesktop || retried) {
            handleError();
            return;
          }
          retried = true;
          video.pause();
          sync();
          return;
        }
        if (video.currentTime !== start) retried = false;
        checkProgress();
      }, testingDesktop && !video.videoWidth ? 1600 : 4200);
    }

    video.muted = true;

    function sync() {
      if (disposed) return;
      clearTimeout(watchdog);
      if (!visible || document.hidden) video.pause();
      if (document.hidden || !(nearby || visible)) return;

      setShowPoster(true);
      const auto = !motion.matches && !manual;
      video.controls = !auto;
      video.preload = auto ? "auto" : "metadata";
      if (video.getAttribute("src") !== source) video.src = source;
      if (auto && visible && video.paused) {
        const attempted = source;
        const playback = video.play();
        if (playback) {
          playback.catch(error => {
            if (disposed || !visible || document.hidden || source !== attempted) return;
            if (error.name !== "AbortError" && error.name !== "NotSupportedError") {
              manual = true;
              video.controls = true;
            }
          });
        }
      }
      checkProgress();
    }

    function handleError() {
      // Some desktop decoders cannot play a frame wider than 4096 pixels.
      if (fallback && source !== fallback) {
        video.pause();
        source = fallback;
        sync();
      } else {
        manual = true;
        video.controls = true;
      }
    }

    function checkPicture() {
      if (fallback && source !== fallback && !video.videoWidth) handleError();
    }

    function motionChanged() {
      if (motion.matches) video.pause();
      sync();
    }

    video.addEventListener("error", handleError);
    video.addEventListener("loadeddata", checkPicture);
    document.addEventListener("visibilitychange", sync);
    if (motion.addEventListener) motion.addEventListener("change", motionChanged);
    else if (motion.addListener) motion.addListener(motionChanged);

    if (observe) {
      warm = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        sync();
      }, {rootMargin: "220px 0px"});
      watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      warm.observe(video);
      watch.observe(video);
    }
    sync();

    return () => {
      disposed = true;
      clearTimeout(watchdog);
      if (warm) warm.disconnect();
      if (watch) watch.disconnect();
      video.removeEventListener("error", handleError);
      video.removeEventListener("loadeddata", checkPicture);
      document.removeEventListener("visibilitychange", sync);
      if (motion.removeEventListener) motion.removeEventListener("change", motionChanged);
      else if (motion.removeListener) motion.removeListener(motionChanged);
      video.pause();
    };
  }, [src, poster, fallback]);

  return (
    <PosterVideo
      ref={ref}
      className="skills-video"
      style={{aspectRatio: ratio}}
      poster={showPoster ? poster : undefined}
      preload="none"
      loop
      muted
      playsInline
      aria-label={label}
    />
  );
}

export default function WearableElectronicsResearchSection({isDark}) {
  const useMobilePrintVideo =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  const printedVideoSrc = useMobilePrintVideo
    ? `${publicUrl}/PrintedE-mobile.mp4`
    : `${publicUrl}/PrintedE.mp4`;

  return (
    <>
      <div className="skills-header" id="wearable-electronics-detail">
        <h2
          className={
            isDark
              ? "dark-mode skills-project-title wearable-electronics-title"
              : "skills-project-title wearable-electronics-title"
          }
        >
          Wearable Electronics
        </h2>

        <p className="skills-project-status-top">Research Projects (2026)</p>
      </div>

      <Fade duration={300}>
        <section className="hydrogel-project" aria-labelledby="hydrogel-title">
          <h3
            id="hydrogel-title"
            className="skills-project-subheading"
            style={{textAlign: "center", marginBottom: "2rem", textWrap: "balance"}}
          >
            Scalp-Adhesive Hydrogel Electrodes
          </h3>

          <div className="skills-video-row">
            <figure className="skills-video-block">
              <WearableVideo
                firstRow
                src={`${publicUrl}/hydrogel_peeling.mp4`}
                poster={`${publicUrl}/hydrogel_peeling.webp`}
                label="Hydrogel adhesion to skin"
              />
              <figcaption>
                <p className="skills-video-caption">
                  Hydrogel adhesion to skin under tensile loading.
                </p>
              </figcaption>
            </figure>
            <figure className="skills-video-block">
              <WearableVideo
                firstRow
                src={`${publicUrl}/hydrogel_stretching.mp4`}
                poster={`${publicUrl}/hydrogel_stretching.webp`}
                label="Electrical conduction as the hydrogel stretches"
              />
              <figcaption>
                <p className="skills-video-caption">
                  Electrical continuity during hydrogel elongation.
                </p>
              </figcaption>
            </figure>
          </div>

          <div className="skills-text-below">
            <p className="subTitle skills-text">
              We developed a dual-network hydrogel composed of poly(acrylic acid)
              and agar to improve electrode–scalp contact during transcranial
              direct current stimulation (tDCS). Incorporating agar increased both
              mechanical compliance and fracture toughness, allowing the hydrogel
              to conform around hair fibers and resist tearing.
              In simulated tDCS experiments on hair-covered porcine skin,
              hydrogel-based electrodes exhibited lower potential drift than
              commercial wet electrodes.
              My contributions included hydrogel synthesis and sample preparation.
            </p>
          </div>

          <div className="synaptic-video-grid">
            <img
              className="skills-sem-img"
              loading="lazy"
              decoding="async"
              src={`${publicUrl}/hydrogel-demo.webp`}
              width="796"
              height="994"
              style={{
                aspectRatio: "2048 / 1315",
                objectFit: "cover",
                objectPosition: "center 58%"
              }}
              alt="A translucent hydrogel sample held between two fingertips."
            />
            <img
              className="skills-sem-img"
              loading="lazy"
              decoding="async"
              src={`${publicUrl}/hydrogel-film.webp`}
              width="2048"
              height="1315"
              style={{aspectRatio: "2048 / 1315", objectFit: "cover"}}
              alt="Gloved fingers bending a transparent film patterned with gold-colored strips."
            />
            <img
              className="skills-sem-img"
              loading="lazy"
              decoding="async"
              src={`${publicUrl}/wearable-biosensor.webp`}
              width="592"
              height="508"
              style={{aspectRatio: "2048 / 1315", objectFit: "cover"}}
              alt="A flexible biosensor wrapped around a finger."
            />
          </div>

          <div style={{textAlign: "center", marginTop: "1.75rem"}}>
            <a
              className="hydrogel-preprint"
              href="https://chemrxiv.org/doi/abs/10.26434/chemrxiv.15006395/v2"
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the ChemRxiv preprint <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="skills-divider" />
        </section>
      </Fade>

      <Fade duration={300}>
        <h3
          className="skills-project-subheading"
          style={{textAlign: "center", marginBottom: "2rem", textWrap: "balance"}}
        >
          Self-Contained Soft LED Ring with Printed Circuits
        </h3>

        <div className="skills-video-row">
          <div
            className="skills-video-block"
            style={{flexBasis: "100%", minWidth: 0}}
          >
            <WearableVideo
              src={`${publicUrl}/Wearables2.mp4`}
              poster={`${publicUrl}/about-media/Wearables2.webp`}
              label="Soft LED-ring prototype demonstrated during handling and activation"
            />

            <p className="skills-video-caption" style={{textWrap: "balance"}}>
              Repeated activation of the soft LED ring during handling.
            </p>
          </div>

          <div
            className="skills-video-block"
            style={{flexBasis: "100%", minWidth: 0}}
          >
            <WearableVideo
              src={`${publicUrl}/Wearables.mp4`}
              poster={`${publicUrl}/wearable-posters/Wearables.webp`}
              label="Button-controlled soft LED-ring prototype operating on a benchtop"
            />

            <p className="skills-video-caption" style={{textWrap: "balance"}}>
              Push-button control of LED illumination.
            </p>
          </div>
        </div>

        <div className="skills-text-below" style={{marginBottom: 0}}>
          <p
            className={
              isDark ? "dark-mode subTitle skills-text" : "subTitle skills-text"
            }
          >
            This project explores a soft, self-contained platform for wearable
            sensing and visual feedback. The LED-ring prototype integrates
            printed conductive pathways, surface-mounted LEDs, a compact
            battery, and push-button control in a conformable polymer structure.
            The completed ring shows button-controlled illumination during
            repeated handling without external wiring. I fabricated SIS- and
            EGaIn-based devices, printed circuits on TPU, assembled the
            prototypes, performed UV-epoxy bonding and battery integration, and
            supported mechanical testing.
          </p>

          <div className="skills-video-row" style={{marginTop: "3rem"}}>
            <div className="skills-video-block">
              <WearableVideo
                src={printedVideoSrc}
                fallback={`${publicUrl}/PrintedE-mobile.mp4`}
                ratio={useMobilePrintVideo ? "16 / 9" : "4550 / 2560"}
                poster={`${publicUrl}/wearable-posters/PrintedE.webp`}
                label="Voltera printer printing an LED-ring circuit prototype"
              />

              <p className="skills-video-caption">
                Voltera printing an LED-ring circuit prototype.
              </p>
            </div>
          </div>

          <div className="skills-divider" style={{marginBottom: 0}} />
        </div>
      </Fade>
    </>
  );
}
