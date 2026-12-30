import React, {useEffect} from "react";
import {Fade} from "react-reveal";
import "../skills/Skills.scss";

export default function WearableElectronicsResearchSection({isDark}) {
  const publicUrl = process.env.PUBLIC_URL || "";

  const useMobilePrintVideo =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  const printedVideoSrc = useMobilePrintVideo
    ? `${publicUrl}/PrintedE-mobile.mp4`
    : `${publicUrl}/PrintedE.mp4`;

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const videos = Array.from(document.querySelectorAll("#skills video"));

    if (reduceMotion || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const video = entry.target;

          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      {
        rootMargin: "1200px 0px",
        threshold: 0.01
      }
    );

    videos.forEach(video => {
      video.muted = true;
      video.playsInline = true;
      observer.observe(video);
    });

    return () => {
      observer.disconnect();
    };
  }, [reduceMotion]);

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
              <video
                className="skills-video"
                autoPlay={!reduceMotion}
                controls={reduceMotion}
                loop
                muted
                playsInline
                preload="metadata"
                poster={`${publicUrl}/hydrogel_peeling.webp`}
                src={`${publicUrl}/hydrogel_peeling.mp4`}
                aria-label="Hydrogel adhesion to skin"
              />
              <figcaption>
                <p className="skills-video-caption">
                  Hydrogel adhesion to skin under tensile loading.
                </p>
              </figcaption>
            </figure>
            <figure className="skills-video-block">
              <video
                className="skills-video"
                autoPlay={!reduceMotion}
                controls={reduceMotion}
                loop
                muted
                playsInline
                preload="metadata"
                poster={`${publicUrl}/hydrogel_stretching.webp`}
                src={`${publicUrl}/hydrogel_stretching.mp4`}
                aria-label="Electrical conduction as the hydrogel stretches"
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
              src={`${publicUrl}/hydrogel-film.webp`}
              width="2048"
              height="1315"
              style={{aspectRatio: "2048 / 1315", objectFit: "cover"}}
              alt="Gloved fingers bending a transparent film patterned with gold-colored strips."
            />
            <img
              className="skills-sem-img"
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
            <video
              className="skills-video"
              autoPlay={!reduceMotion}
              controls={reduceMotion}
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Soft LED-ring prototype demonstrated during handling and activation"
            >
              <source src={`${publicUrl}/Wearables2.mp4`} type="video/mp4" />
            </video>

            <p className="skills-video-caption" style={{textWrap: "balance"}}>
              Repeated activation of the soft LED ring during handling.
            </p>
          </div>

          <div
            className="skills-video-block"
            style={{flexBasis: "100%", minWidth: 0}}
          >
            <video
              className="skills-video"
              autoPlay={!reduceMotion}
              controls={reduceMotion}
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Button-controlled soft LED-ring prototype operating on a benchtop"
            >
              <source src={`${publicUrl}/Wearables.mp4`} type="video/mp4" />
            </video>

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
              <video
                className="skills-video"
                autoPlay={!reduceMotion}
                controls={reduceMotion}
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Voltera printer printing an LED-ring circuit prototype"
              >
                <source src={printedVideoSrc} type="video/mp4" />
              </video>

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
