import React, {useContext} from "react";
import AboutVideo from "../AboutVideo";
import {Link} from "react-router-dom";
import {Fade} from "react-reveal";
import {skillsSection} from "../../portfolio";
import StyleContext from "../../contexts/StyleContext";
import "./Skills.scss";
import "./ResearchHighlights.scss";

export default function Skills() {
  const {isDark} = useContext(StyleContext);

  const researchHighlights = [
    {
      title: "Wearable Electronics",
      subtitle: "Printed circuits and soft-device integration",
      video: "Wearables2.mp4",
      route: "/research/wearable-electronics",
      ariaLabel: "Soft wearable LED-ring prototype operating during handling"
    },
    {
      title: "Dragonfly-Inspired Millirobot",
      subtitle: "Hydrogel synthesis and wing-motion analysis",
      video: "Dragonfly.mp4",
      route: "/research/soft-robotics",
      ariaLabel:
        "Dragonfly-inspired millirobot driven by a liquid-metal actuator"
    },
    {
      title: "Liquid-Metal Artificial Muscle",
      subtitle: "Material synthesis and actuator tracking",
      video: "Actuator.mp4",
      route: "/research/soft-robotics",
      ariaLabel:
        "Axisymmetric liquid-metal hydrogel muscle operating in real time"
    }
  ];

  if (!skillsSection.display) {
    return null;
  }

  return (
    <section
      className={
        isDark
          ? "dark-mode main research-highlights"
          : "main research-highlights"
      }
      id="skills"
    >
      <div className="research-highlights-header">
        <div>
          <p className="research-highlights-eyebrow">Selected work</p>
          <h1 className="research-highlights-heading">Research Highlights</h1>
        </div>
        <Link className="research-highlights-link" to="/research">
          All research <span aria-hidden="true">→</span>
        </Link>
      </div>

      <Fade duration={300}>
        <div>
          <div className="research-highlights-grid">
            {researchHighlights.map(highlight => (
              <Link
                className="research-highlight-card"
                to={highlight.route}
                aria-label={`View ${highlight.title} research project`}
                key={highlight.title}
              >
                <div className="research-highlight-media">
                  <AboutVideo file={highlight.video} label={highlight.ariaLabel} />
                </div>

                <h2 className="research-highlight-title">{highlight.title}</h2>
                <p className="research-highlight-subtitle">
                  {highlight.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </Fade>
    </section>
  );
}
