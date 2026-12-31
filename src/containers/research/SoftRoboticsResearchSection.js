import React, {useEffect} from "react";
import PosterVideo from "../PosterVideo";
import {Fade} from "react-reveal";
import "../skills/Skills.scss";

export default function SoftRoboticsResearchSection({isDark}) {
  const publicUrl = process.env.PUBLIC_URL || "";

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const videos = Array.from(document.querySelectorAll("#skills video"));
    const visible = new Map();
    const load = video => {
      if (video.dataset.src && !video.hasAttribute("src")) {
        video.src = video.dataset.src;
      }
    };

    const play = video => {
      if (document.hidden || video.controls) return;
      video.play().catch(error => {
        if (visible.has(video) && error.name !== "AbortError") {
          video.controls = true;
        }
      });
    };

    function show(video) {
      load(video);
      visible.set(video, {
        position: video.currentTime,
        checked: performance.now(),
        retried: false,
        resume: document.hidden
      });
      play(video);
    }

    function hide(video) {
      visible.delete(video);
      video.pause();
    }

    for (const video of videos) {
      video.muted = true;
      video.playsInline = true;
    }

    // A poster and native controls let visitors start motion themselves.
    if (reduceMotion) {
      videos.forEach(load);
      return;
    }

    // A browser can report successful playback while frames have stopped.
    // Retry once per visit to the viewport without reloading or seeking.
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const now = performance.now();
      visible.forEach((state, video) => {
        if (video.controls) return;
        if (
          video.paused ||
          video.seeking ||
          video.ended ||
          video.currentTime !== state.position
        ) {
          state.position = video.currentTime;
          state.checked = now;
          return;
        }
        const elapsed = now - state.checked;
        if (video.readyState < 3) {
          if (elapsed >= 10000) video.controls = true;
        } else if (elapsed >= 4000) {
          if (state.retried) {
            video.controls = true;
          } else {
            state.retried = true;
            state.checked = now;
            video.pause();
            play(video);
          }
        }
      });
    }, 1500);

    let preload;
    let observer;
    if ("IntersectionObserver" in window) {
      preload = new IntersectionObserver(
        entries => {
          entries.forEach(({target, isIntersecting}) => {
            if (isIntersecting) {
              load(target);
              preload.unobserve(target);
            }
          });
        },
        {rootMargin: "180px 0px"}
      );
      observer = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
          if (isIntersecting) show(target);
          else hide(target);
        });
      });
      videos.forEach(video => {
        if (video.dataset.src) preload.observe(video);
        observer.observe(video);
      });
    } else {
      videos.forEach(show);
    }

    const onVisibility = () => {
      visible.forEach((state, video) => {
        if (document.hidden) {
          state.resume = !video.paused && !video.controls;
          if (state.resume) video.pause();
        } else if (state.resume) {
          state.checked = performance.now();
          state.resume = false;
          play(video);
        }
      });
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      if (preload) preload.disconnect();
      if (observer) observer.disconnect();
      visible.clear();
    };
  }, [reduceMotion]);

  return (
    <>
      <div className="skills-header" id="soft-robotics">
        <h2
          className={
            isDark
              ? "dark-mode skills-project-title soft-robotics-title"
              : "skills-project-title soft-robotics-title"
          }
        >
          Soft Robotics
        </h2>

        <p className="skills-project-status-top">
          Research Project (2025-2026)
        </p>
      </div>

      <Fade duration={300}>
        <div className="skills-video-row">
          <div className="skills-video-block">
            <PosterVideo
              className="skills-video"
              style={{aspectRatio: "16 / 9"}}
              autoPlay={!reduceMotion}
              preload={reduceMotion ? "none" : "auto"}
              controls={reduceMotion}
              loop
              muted
              playsInline
              poster={`${publicUrl}/soft-posters/Dragonfly.webp`}
              src={`${publicUrl}/Dragonfly.mp4`}
            />

            <p className="skills-video-caption">
              Dragonfly-inspired liquid-metal actuator shown at 0.25x speed.
            </p>
          </div>

          <div className="skills-video-block">
            <PosterVideo
              className="skills-video"
              style={{aspectRatio: "16 / 9"}}
              autoPlay={!reduceMotion}
              preload={reduceMotion ? "none" : "auto"}
              controls={reduceMotion}
              loop
              muted
              playsInline
              poster={`${publicUrl}/soft-posters/Dragonfly2.webp`}
              src={`${publicUrl}/Dragonfly2.mp4`}
            />

            <p className="skills-video-caption">
              Dragonfly-inspired liquid-metal actuator operating in real time.
            </p>
          </div>
        </div>

        <div className="skills-text-below">
          <h3
            className={
              isDark
                ? "dark-mode skills-project-subheading"
                : "skills-project-subheading"
            }
          >
            Dragonfly-Inspired Millirobot Driven by a Liquid-Metal Muscle
          </h3>

          <p
            className={
              isDark ? "subTitle skills-text" : "subTitle skills-text-dark"
            }
          >
            This video shows a millimeter-scale flapping-wing robot driven by a
            liquid-metal hydrogel actuator. The demonstration shows how
            low-voltage, high-bandwidth soft actuators can be integrated into
            insect-scale robotic platforms. My contributions included hydrogel
            material synthesis and quantitative video analysis of wing
            trajectory and flapping frequency.
          </p>

          <div className="skills-divider" />
        </div>

        <div className="skills-second-project">
          <h3
            className={
              isDark
                ? "dark-mode skills-project-subheading"
                : "skills-project-subheading"
            }
          >
            Axisymmetric Liquid-Metal Hydrogel Muscle Characterization
          </h3>

          <div className="skills-single-video">
            <div className="skills-video-block">
              <PosterVideo
                className="skills-video-wide"
                style={{aspectRatio: "16 / 9"}}
                loop
                muted
                playsInline
                preload={reduceMotion ? "none" : "auto"}
                controls={reduceMotion}
                poster={`${publicUrl}/soft-posters/Actuator.webp`}
                data-src={`${publicUrl}/Actuator.mp4`}
              />

              <p className="skills-video-caption">
                Axisymmetric liquid-metal hydrogel muscle operating in real
                time.
              </p>
            </div>
          </div>

          <div className="skills-text-below">
            <p
              className={
                isDark
                  ? "dark-mode subTitle skills-text"
                  : "subTitle skills-text"
              }
            >
              This video shows an axisymmetric liquid-metal hydrogel muscle
              operating in real time. My contributions included synthesizing the
              hydrogel membrane and performing image-based motion tracking to
              quantify actuator kinematics using recorded videos.
            </p>
          </div>

          <div className="skills-divider" />
        </div>

        <div className="skills-third-project">
          <div className="skills-text-above">
            <h3
              className={
                isDark
                  ? "dark-mode skills-project-subheading"
                  : "skills-project-subheading"
              }
            >
              Linear Kinematic Tracking of an Axisymmetric Liquid-Metal Hydrogel
              Muscle
            </h3>
          </div>

          <div className="skills-single-video">
            <div className="skills-video-block">
              <PosterVideo
                className="skills-video-wide"
                style={{aspectRatio: "16 / 9"}}
                loop
                muted
                playsInline
                preload={reduceMotion ? "none" : "auto"}
                controls={reduceMotion}
                poster={`${publicUrl}/soft-posters/Tracking.webp`}
                data-src={`${publicUrl}/Tracking.mp4`}
              />

              <p className="skills-video-caption">
                Image-based tracking overlay used to extract axial strain and
                time-resolved response curves.
              </p>
            </div>
          </div>

          <div className="skills-text-below">
            <p
              className={
                isDark
                  ? "dark-mode subTitle skills-text"
                  : "subTitle skills-text"
              }
            >
              For this project, I designed and implemented an image-based
              tracking workflow to quantify the linear deformation of an
              axisymmetric liquid-metal hydrogel muscle. The pipeline tracked
              actuator boundaries frame by frame, converted pixel motion into
              physical displacement, and extracted axial strain, actuation
              frequency, and time-resolved response curves.
            </p>

            <div className="skills-divider" />
          </div>
        </div>

        <div className="skills-fourth-project">
          <h3
            className={
              isDark
                ? "dark-mode skills-project-subheading"
                : "skills-project-subheading"
            }
          >
            Synaptic Plasticity in a Liquid-Metal Actuator
          </h3>

          <p className="skills-project-status-top">
            Research Project (2025-2026)
          </p>

          <div className="synaptic-video-grid">
            <div className="skills-video-block">
              <PosterVideo
                className="skills-video"
                style={{aspectRatio: "16 / 9"}}
                loop
                muted
                playsInline
                preload={reduceMotion ? "none" : "auto"}
                controls={reduceMotion}
                poster={`${publicUrl}/soft-posters/LMA1.webp`}
                data-src={`${publicUrl}/LMA1.mp4`}
              />

              <p className="skills-video-caption">
                Oxidation-driven flattening of the liquid-metal actuator.
              </p>
            </div>

            <div className="skills-video-block">
              <PosterVideo
                className="skills-video"
                style={{aspectRatio: "16 / 9"}}
                loop
                muted
                playsInline
                preload={reduceMotion ? "none" : "auto"}
                controls={reduceMotion}
                poster={`${publicUrl}/soft-posters/LMA4.webp`}
                data-src={`${publicUrl}/LMA4.mp4`}
              />

              <p className="skills-video-caption">
                Reversible shape modulation during cyclic actuation.
              </p>
            </div>

            <div className="skills-video-block">
              <PosterVideo
                className="skills-video"
                style={{aspectRatio: "16 / 9"}}
                loop
                muted
                playsInline
                preload={reduceMotion ? "none" : "auto"}
                controls={reduceMotion}
                poster={`${publicUrl}/soft-posters/LMA3.webp`}
                data-src={`${publicUrl}/LMA3.mp4`}
              />

              <p className="skills-video-caption">
                Reduction-driven recovery of the raised liquid-metal state.
              </p>
            </div>
          </div>

          <div className="skills-text-below">
            <p
              className={
                isDark
                  ? "dark-mode subTitle skills-text"
                  : "subTitle skills-text"
              }
            >
              This project explores synaptic-like short- and long-term
              plasticity in a liquid-metal actuator through electrochemical
              oxide retention. Systematic sweeps of KOH concentration, input
              voltage, waveform, and frequency reveal how the actuator
              transitions from temporary deformation to retained intermediate
              shapes.
            </p>

            <p
              className={
                isDark
                  ? "dark-mode subTitle skills-text"
                  : "subTitle skills-text"
              }
            >
              My contributions included setting up the complete experiment;
              preparing carbon ink, KOH electrolyte, and SIS samples;
              independently conducting and recording the actuation experiments;
              and performing image-based motion tracking and data analysis.
            </p>
          </div>
        </div>
      </Fade>
    </>
  );
}
