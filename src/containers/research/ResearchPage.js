import React, {useEffect, useLayoutEffect, useRef} from "react";
import PosterVideo from "../PosterVideo";
import {Link, useHistory} from "react-router-dom";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import ScrollToTopButton from "../topbutton/Top";
import {StyleProvider} from "../../contexts/StyleContext";
import {useLocalStorage} from "../../hooks/useLocalStorage";
import "../Main.scss";
import "./ResearchPage.scss";
import "./ResearchOverview.css";

// Set the fallback once the image is in its picture element. Otherwise
// WebKit can fetch the original file before it sees the responsive sources.
function setFallback(img) {
  if (img && !img.hasAttribute("src")) {
    img.setAttribute("src", img.dataset.fallback);
  }
}

const publicUrl = process.env.PUBLIC_URL || "";
const previews = publicUrl + "/research-previews";

// Keep the overview's short loops separate from the full project videos.
// Attach one source on first view so off-screen playback cannot start early.
function ProjectVideo({clip, label}) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !("IntersectionObserver" in window);
    function update() {
      if (!visible || document.hidden || reduced.matches || window.navigator.connection?.saveData) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) {
        // The existing desktop frame crops the sides of a 16:9 video.
        const pixels = Math.max(video.clientWidth, video.clientHeight * 16 / 9);
        const width = pixels * (window.devicePixelRatio || 1) > 832 ? 1280 : 832;
        video.src = previews + "/" + clip + "-" + width + ".mp4";
      }
      video.muted = true;
      const result = video.play();
      // Browsers that block autoplay can still display the poster.
      if (result) result.catch(() => {});
    }
    let observer;
    if (!visible) {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      });
      observer.observe(video);
    } else {
      update();
    }
    document.addEventListener("visibilitychange", update);
    if (reduced.addEventListener) reduced.addEventListener("change", update);
    else reduced.addListener(update);
    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      if (reduced.removeEventListener) reduced.removeEventListener("change", update);
      else reduced.removeListener(update);
      video.pause();
    };
  }, [clip]);

  return (
    <PosterVideo
      ref={ref}
      className="research-project-video"
      poster={previews + "/" + clip + ".webp"}
      loop
      muted
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}

// Capture the overview entry before the project link changes the URL hash.
function rememberPosition(event) {
  if (
    event.button !== 0 || event.metaKey || event.ctrlKey ||
    event.shiftKey || event.altKey || !event.target.closest("a")
  ) return;
  const {history} = window;
  history.replaceState({...history.state, researchScrollY: window.scrollY}, "");
}

export default function ResearchPage() {
  const [isDark, setIsDark] = useLocalStorage("isDark", true);
  const history = useHistory();

  useLayoutEffect(() => {
    // App.js handles new tab clicks. Only restore this entry on Back/Forward.
    const top = window.history.state?.researchScrollY;
    if (history.action === "POP" && Number.isFinite(top)) {
      window.scrollTo({top, left: 0, behavior: "instant"});
    }
  }, [history]);

  const changeTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <StyleProvider value={{isDark: isDark, changeTheme: changeTheme}}>
      <div className={isDark ? "dark-mode research-page" : "research-page"}>
        <Header />

        <main className="main research-main" id="research-overview">
          <div className="research-project-list" onClickCapture={rememberPosition}>
            <article className="research-project" id="liquid-metal-actuators">
              <Link
                className="research-project-media-link"
                to="/research/soft-robotics"
                aria-label="View Soft Robotics research details"
              >
                <div className="research-project-media">
                  <ProjectVideo
                    clip="actuator"
                    label="Dragonfly-inspired liquid-metal actuator operating in real time"
                  />
                </div>
              </Link>

              <div className="research-project-content">
                <h2 className="research-project-title">
                  <Link
                    className="research-project-title-link"
                    to="/research/soft-robotics"
                  >
                    Soft Robotics
                  </Link>
                </h2>

                <p className="research-project-description">
                  My soft-robotics research focuses on liquid-metal actuators
                  for fast, compliant, and adaptive motion. I prepared hydrogel
                  and SIS materials, conducted KOH and EGaIn experiments, and
                  used computer vision to quantify actuator deformation and
                  movement.
                </p>

                <Link
                  className="research-project-details-link"
                  to="/research/soft-robotics"
                  aria-label="View Soft Robotics research details"
                >
                  View research details
                  <span
                    className="research-project-details-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>

            <article className="research-project" id="wearable-electronics">
              <Link
                className="research-project-media-link"
                to="/research/wearable-electronics"
                aria-label="View Wearable Electronics research details"
              >
                <div className="research-project-media">
                  <ProjectVideo
                    clip="printing"
                    label="Voltera printer printing an LED-ring circuit prototype"
                  />
                </div>
              </Link>

              <div className="research-project-content">
                <h2 className="research-project-title">
                  <Link
                    className="research-project-title-link"
                    to="/research/wearable-electronics"
                  >
                    Wearable Electronics
                  </Link>
                </h2>

                <p className="research-project-description">
                  My wearable-electronics research explores soft, conformable
                  platforms for sensing and visual feedback. I fabricated SIS-
                  and EGaIn-based devices, printed circuits on TPU, assembled
                  LED-ring prototypes, and performed UV-epoxy bonding, battery
                  integration, and mechanical testing.
                </p>

                <Link
                  className="research-project-details-link"
                  to="/research/wearable-electronics"
                  aria-label="View Wearable Electronics research details"
                >
                  View research details
                  <span
                    className="research-project-details-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>

            <article className="research-project" id="sustainable-agriculture">
              <Link
                className="research-project-media-link"
                to="/research/agrivoltaic-agrotunnel"
                aria-label="View Agricultural Robotics and Computer Vision research details"
              >
                <div className="research-project-media">
                  <picture>
                    <source
                      type="image/webp"
                      sizes="(max-width: 768px) calc(100vw - 40px), (max-width: 1100px) 380px, 445px"
                      srcSet={[480, 768, 1104, 1280]
                        .map(
                          width =>
                            `${publicUrl}/agrotunnel/optimized/Lettuce-${width}.webp ${width}w`
                        )
                        .join(", ")}
                    />
                    <img
                      loading="lazy"
                      decoding="async"
                      className="research-project-image"
                      ref={setFallback}
                      data-fallback={`${publicUrl}/agrotunnel/Lettuce.png`}
                      alt="Vertical lettuce wall and hanging grow lights inside the Agrivoltaic Agrotunnel"
                      width={1280}
                      height={1707}
                    />
                  </picture>
                </div>
              </Link>

              <div className="research-project-content">
                <h2 className="research-project-title">
                  <Link
                    className="research-project-title-link"
                    to="/research/agrivoltaic-agrotunnel"
                  >
                    Agricultural Robotics and Computer Vision
                  </Link>
                </h2>

                <p className="research-project-description">
                  I conducted in-person research in Canada in summer 2024 with
                  the Free Appropriate Sustainable Technology (FAST) Research
                  Group. I formed and now lead a University of Michigan team
                  collaborating remotely on computer vision to track plant
                  growth and predict harvest yields.
                </p>

                <Link
                  className="research-project-details-link"
                  to="/research/agrivoltaic-agrotunnel"
                  aria-label="View Agricultural Robotics and Computer Vision research details"
                >
                  View research details
                  <span
                    className="research-project-details-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>

            <article className="research-project" id="liquid-state-batteries">
              <Link
                className="research-project-media-link"
                to="/research/next-generation-batteries"
                aria-label="View Next-Generation Batteries research details"
              >
                <div className="research-project-media">
                  <img
                    className="research-project-image"
                    loading="lazy"
                    decoding="async"
                    width={2963}
                    height={1924}
                    sizes="(max-width: 768px) 90vw, (max-width: 900px) 28vw, min(28vw, 525px)"
                    srcSet={[480, 800, 1200]
                      .map(w => previews + "/cathode-" + w + ".webp " + w + "w")
                      .join(", ")}
                    src={previews + "/cathode-800.webp"}
                    alt="SEM micrograph of a dry-processed sodium-ion composite cathode"
                  />
                </div>
              </Link>

              <div className="research-project-content">
                <h2 className="research-project-title">
                  <Link
                    className="research-project-title-link"
                    to="/research/next-generation-batteries"
                  >
                    Next-Generation Batteries
                  </Link>
                </h2>

                <p className="research-project-description">
                  My battery research spans liquid-electrolyte sodium-ion cells
                  and anode-free solid-state batteries. I fabricated
                  high-loading, PTFE-bound cathodes through solvent-free dry
                  processing and hot-roll pressing, evaluated their
                  microstructure and electrochemical performance, and
                  contributed to solid-state research involving LPSC argyrodite
                  sulfide electrolytes.
                </p>

                <Link
                  className="research-project-details-link"
                  to="/research/next-generation-batteries"
                  aria-label="View Next-Generation Batteries research details"
                >
                  View research details
                  <span
                    className="research-project-details-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>
          </div>
        </main>

        <Footer />
        <ScrollToTopButton />
      </div>
    </StyleProvider>
  );
}
