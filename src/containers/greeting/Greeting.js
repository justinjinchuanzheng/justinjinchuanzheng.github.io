import React, {useContext} from "react";
import {Fade} from "react-reveal";
import "./Greeting.scss";
import SocialMedia from "../../components/socialMedia/SocialMedia";
import {greeting} from "../../portfolio";
import StyleContext from "../../contexts/StyleContext";
import AboutVideo from "../AboutVideo";

const media = (process.env.PUBLIC_URL || "") + "/about-media/";
const profileImage = media + "Award.webp";
const appropediaLogo = media + "AppropediaLogo.webp";

const awardPost =
  "https://www.linkedin.com/feed/update/urn:li:activity:7451976673643880448/";

function AwardDetails({isDark}) {
  // Mount the picture sources before offering the fallback to the browser.
  const [fallback, setFallback] = React.useState();
  React.useEffect(() => setFallback(profileImage), []);
  return (
    <>
      <picture style={{display: "contents"}}>
        <source type="image/avif" srcSet={media + "Award.avif"} />
        <img
          src={fallback}
          width="2048"
          height="1365"
          loading="lazy"
          decoding="async"
          alt="Justin Zheng with Associate Dean Kevin Pipe"
          className="greeting-profile-image"
        />
      </picture>

      <div
        className={`greeting-image-caption ${
          isDark ? "dark-caption" : "light-caption"
        }`}
      >
        <p className="greeting-image-caption-main">
          Justin Zheng with Associate Dean Kevin Pipe after receiving the
          Michigan Engineering Distinguished Academic Achievement Undergraduate
          Award, March 2026.
        </p>

        <p className="greeting-image-caption-sub">
          Selected as the sole undergraduate award recipient in Robotics.
        </p>

        <a
          href={awardPost}
          target="_blank"
          rel="noreferrer"
          className={`greeting-image-link ${
            isDark ? "dark-link" : "light-link"
          }`}
        >
          <span className="linkedin-icon">in</span>
          <span>Featured by UMich Robotics on LinkedIn</span>
        </a>
      </div>
    </>
  );
}

function MobileAward({isDark}) {
  const awardDialog = React.useRef(null);
  const [opened, setOpened] = React.useState(false);
  const openAward = event => {
    const dialog = awardDialog.current;
    if (dialog && typeof dialog.showModal === "function") {
      event.preventDefault();
      setOpened(true);
      dialog.showModal();
    }
  };
  return (
    <figure className="mobile-award">
      <a
        className="mobile-award-photo"
        href={profileImage}
        aria-label="Enlarge award photo and read the full caption"
        aria-haspopup="dialog"
        onClick={openAward}
      >
        <img
          src={media + "Award-small.webp"}
          width="864"
          height="576"
          loading="lazy"
          decoding="async"
          alt="Justin Zheng with Associate Dean Kevin Pipe"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6" />
        </svg>
      </a>
      <figcaption>
        <span className="award-phone-title">
          2026 Academic
          <br />
          Achievement Award
        </span>
        <span className="award-tablet-caption">
          Michigan Engineering award, March 2026
        </span>
        <a
          href={awardPost}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Featured by UMich Robotics on LinkedIn"
          className={
            isDark
              ? "greeting-image-link dark-link"
              : "greeting-image-link light-link"
          }
        >
          <span className="linkedin-icon" aria-hidden="true">
            in
          </span>
          <span>UMich Robotics</span>
        </a>
      </figcaption>
      <dialog
        ref={awardDialog}
        className="award-dialog"
        aria-label="Michigan Engineering award"
      >
        <form method="dialog">
          <button type="submit">
            Close <span aria-hidden="true">×</span>
          </button>
        </form>
        {opened && <AwardDetails isDark={isDark} />}
      </dialog>
    </figure>
  );
}

export default function Greeting({animate = true}) {
  const {isDark} = useContext(StyleContext);

  const [compact, setCompact] = React.useState(
    () => window.matchMedia("(max-width: 900px)").matches
  );

  React.useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const update = () => setCompact(query.matches);
    if (query.addEventListener) query.addEventListener("change", update);
    else query.addListener(update);
    return () => {
      if (query.removeEventListener) query.removeEventListener("change", update);
      else query.removeListener(update);
    };
  }, []);

  if (!greeting.displayGreeting) {
    return null;
  }

  const content = (
      <div className="greet-main">
        <div className="video-background">
          <AboutVideo
            hero
            file="Metal.mp4"
            label="Liquid-metal actuator in motion"
          />

          <p className="video-caption">
            Liquid-metal actuator research project led by Dr. Jiahe Liao.
          </p>
        </div>

        <div className="greeting-main" id="about">
          <div className="greeting-text-div">
            <div>
              <h1
                className={isDark ? "dark-mode greeting-text" : "greeting-text"}
              >
                {greeting.title}
              </h1>
              {compact && <MobileAward isDark={isDark} />}

              <p
                className={
                  isDark ? "dark-mode greeting-text-p" : "greeting-text-p"
                }
              >
                {greeting.subTitle}
              </p>

              <div id="resume" className="empty-div"></div>
              <SocialMedia />

              <div className="button-greeting-div greeting-actions">
                <div className="greeting-profile-links">
                  <a
                    href="https://www.appropedia.org/User:Justin_Jinchuan_Zheng"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Appropedia profile (opens in a new tab)"
                    className={`greeting-cta greeting-profile-button ${
                      isDark ? "dark" : "light"
                    }`}
                  >
                    <img
                      src={appropediaLogo}
                      decoding="async"
                      loading="lazy"
                      alt=""
                      className="greeting-appropedia-logo"
                      width="24"
                      height="24"
                    />

                    <span className="greeting-cta-label">
                      Appropedia profile
                    </span>

                    <span
                      className="greeting-external-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>

                  {greeting.resumeLink && (
                    <a
                      href={greeting.resumeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Google Scholar (opens in a new tab)"
                      className={`greeting-cta greeting-profile-button ${
                        isDark ? "dark" : "light"
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 512 512"
                        aria-hidden="true"
                        focusable="false"
                        style={{display: "block", flexShrink: 0}}
                      >
                        <path fill="#4285f4" d="M256 411.12L0 202.667 256 0z" />
                        <path
                          fill="#356ac3"
                          d="M256 411.12l256-208.453L256 0z"
                        />
                        <circle
                          fill="#a0c3ff"
                          cx="256"
                          cy="362.667"
                          r="149.333"
                        />
                        <path
                          fill="#76a7fa"
                          d="M121.037 298.667c23.969-50.446 75.41-85.334 134.963-85.334s110.994 34.888 134.963 85.334z"
                        />
                      </svg>

                      <span className="greeting-cta-label">Google Scholar</span>

                      <span
                        className="greeting-external-arrow"
                        aria-hidden="true"
                      >
                        ↗
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="greeting-image-div">
            {!compact && <AwardDetails isDark={isDark} />}
          </div>
        </div>
      </div>
  );
  return animate ? <Fade duration={300}>{content}</Fade> : content;
}
