import React, {useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import "./AgrotunnelResearchSection.scss";

const base = (process.env.PUBLIC_URL || "") + "/agrotunnel";
const preprint = "https://arxiv.org/abs/2612.00745";
const appropedia = "https://www.appropedia.org/";
const thumbnails = [352, 480, 600, 768];
const fieldWidths = [...thumbnails, 1104, 1702];
const hero = {
  src: "JustinandSolar2.jpg",
  widths: [480, 768, 960, 1320, 1702],
  title: "Working on the solar array",
  alt: "Justin Zheng working on a wooden array of semitransparent solar panels in Canada"
};
const figures = [
  {
    src: "snap-bean-pot-selection.jpg",
    widths: [576, 896, 1200, 2018],
    format: "avif",
    title: "Snap bean pot selection",
    alt: "Green boxes mark the six foreground pots. Red boxes mark excluded detections.",
    caption: "Green boxes mark the six pots we used. Each pot’s width sets the scale."
  },
  {
    src: "pepper-height.jpg",
    widths: [576, 896, 1200, 2000],
    format: "avif",
    title: "Pepper plant height",
    alt: "A side view of six pepper plants with vertical lines from the pot rims to the plant tips",
    caption: "The green lines run from the orange rim markers to the tips of the plants."
  },
  {
    src: "lettuce-canopy.jpg",
    widths: [576, 896, 1200, 1800],
    format: "avif",
    title: "Lettuce canopy area",
    alt: "Overhead view of lettuce plants with green outlines tracing each canopy",
    caption: "Green outlines trace each plant’s canopy as seen from above."
  }
];
const solar = [
  {
    src: "JustinandSolar.jpg",
    widths: fieldWidths,
    title: "Semitransparent modules",
    alt: "Justin Zheng next to semitransparent solar panels"
  },
  {
    src: "SolarPanelS.jpg",
    widths: fieldWidths,
    title: "Test structures",
    alt: "Two rows of solar panels mounted at different heights"
  },
  {
    src: "SolarPanelB.jpg",
    widths: fieldWidths,
    title: "Colored panels",
    alt: "Red, blue and green panels seen from beneath the wooden supports"
  },
  {
    src: "SolarPanel.jpg",
    widths: fieldWidths,
    title: "The outdoor array",
    alt: "A wide view of the outdoor solar test site"
  }
];
const crops = [
  {
    src: "Lettuce2.png",
    widths: [...thumbnails, 960, 1320, 1702],
    title: "Vertical growing wall",
    alt: "A wall of mature lettuce inside the Agrotunnel"
  },
  {
    src: "Lettuce.png",
    widths: [...thumbnails, 1104, 1280],
    title: "Grow lights",
    alt: "Vertical light bars suspended beside a wall of lettuce"
  },
  {
    src: "Kale.jpg",
    widths: [...thumbnails, 1152],
    title: "Kale",
    alt: "Kale growing in individual pockets in the vertical wall"
  },
  {
    src: "Strawberry.jpg",
    widths: [...thumbnails, 1104, 1242],
    title: "Strawberries",
    alt: "Ripe strawberries growing on the Agrotunnel wall"
  }
];
const images = [hero, ...figures, ...solar, ...crops];
const studies = [
  ["Lettuce", "We track leaf count and canopy area to study how they relate to harvest mass."],
  ["Nasturtium", "We count leaves, flowers and seed pods from seed to maturity."],
  ["Greenhouse radishes", "We compare growth and yield in agrivoltaic and conventional greenhouses during the shoulder seasons."],
  ["Lettuce harvesting", "Our open-source mobile robot harvests lettuce autonomously from the vertical growing wall."]
];

const paths = {
  open: "M6 18 18 6M6 6h12v12",
  expand: "M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6",
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  close: "M5 5l14 14M5 19 19 5"
};

function Icon({name}) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function Reference({href, children, className = "", title}) {
  return (
    <a className={className} href={href} title={title} target="_blank" rel="noopener noreferrer">
      {children}{className && <Icon name="open" />}
    </a>
  );
}

// Setting src on a detached React img can make WebKit download two versions.
function setFallback(img) {
  if (img && !img.hasAttribute("src")) {
    img.setAttribute("src", img.dataset.fallback);
  }
}

function source(image, width) {
  const stem = image.src.split(".")[0];
  return base + "/optimized/" + stem + "-" + width + "." + (image.format || "webp");
}

const heroSizes = "(max-width: 900px) 90vw, (max-width: 1150px) 46vw, (max-width: 1760px) 40vw, 700px";
const figureSizes = "(max-width: 700px) 90vw, (max-width: 1150px) 30vw, (max-width: 1760px) 25vw, 432px";
const photoSizes = "(max-width: 768px) calc(45vw - 6px), (max-width: 900px) 40vw, (max-width: 1760px) 18vw, 316px";

function recoverImage(event) {
  // The original JPG or PNG also works if a derivative fails to load.
  const media = event.currentTarget.parentElement.querySelector("source");
  if (media && media.hasAttribute("srcset")) media.removeAttribute("srcset");
}

function Picture({image, full = false, onLoad}) {
  const widths = full ? image.widths.slice(-1) : image.widths;
  const sizes = image === hero ? heroSizes : image.format ? figureSizes : photoSizes;
  return (
    <picture>
      <source
        type={"image/" + (image.format || "webp")}
        sizes={full ? "100vw" : sizes}
        srcSet={widths.map(w => source(image, w) + " " + w + "w").join(", ")}
      />
      <img
        loading={full || image === hero ? "eager" : "lazy"}
        decoding="async"
        data-fallback={base + "/" + image.src}
        ref={setFallback}
        alt={image.alt}
        onLoad={onLoad}
        onError={recoverImage}
      />
    </picture>
  );
}

function Photo({image, show}) {
  return (
    <figure className={image === hero ? "ag-feature" : "ag-photo"}>
      <button type="button" className="ag-enlarge" onClick={() => show(image)}
        aria-label={"Enlarge " + image.title} aria-haspopup="dialog">
        <Picture image={image} />
        <span className="ag-icon"><Icon name="expand" /></span>
      </button>
      {image !== hero && (
        <figcaption>
          <span>{image.title}</span>
          {image.caption && <p>{image.caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}

function Viewer({start, dismiss}) {
  const dialog = useRef(null);
  const swipe = useRef(null);
  const [index, setIndex] = useState(images.indexOf(start));
  const [loaded, setLoaded] = useState(null);
  const image = images[index];
  function move(step) {
    if (document.activeElement === dialog.current.querySelector("a")) {
      dialog.current.querySelector("button").focus({preventScroll: true});
    }
    setIndex(i => (i + step + images.length) % images.length);
  }
  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    if (node.showModal) node.showModal();
    else node.setAttribute("open", "");
    return () => {
      document.documentElement.style.overflow = overflow;
      if (node.open && node.close) node.close();
      if (previous && previous.isConnected) previous.focus({preventScroll: true});
    };
  }, []);

  function onKey(event) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    }
  }

  function startSwipe(event) {
    const touch = event.touches[0];
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
    swipe.current = !zoomed && event.touches.length === 1 && event.target.tagName === "IMG"
      ? {x: touch.clientX, y: touch.clientY}
      : null;
  }

  function endSwipe(event) {
    const startPoint = swipe.current;
    swipe.current = null;
    if (!startPoint || event.touches.length || !event.changedTouches.length) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startPoint.x;
    const dy = touch.clientY - startPoint.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  return (
    <dialog ref={dialog} className="ag-viewer" aria-label="Project photographs and figures"
      onCancel={dismiss} onKeyDown={onKey}
      onTouchStart={startSwipe} onTouchEnd={endSwipe}
      onTouchCancel={() => { swipe.current = null; }}
      onClick={e => { if (e.target === dialog.current) dismiss(); }}>
      <div className="ag-view-head">
        <span>{index + 1} / {images.length}</span>
        {loaded && loaded.image === image && (
          <Reference href={loaded.url} className="ag-link">Full resolution</Reference>
        )}
        <button type="button" aria-label="Close" onClick={dismiss}><Icon name="close" /></button>
      </div>
      <Picture key={image.src} full image={image}
        onLoad={e => setLoaded({image, url: e.currentTarget.currentSrc || e.currentTarget.src})} />
      <div className="ag-view-foot">
        <button type="button" aria-label="Previous image" onClick={() => move(-1)}><Icon name="left" /></button>
        <div aria-live="polite">
          <strong>{image.title}</strong>
          <p>{image.caption || "Canada · Summer 2024"}</p>
        </div>
        <button type="button" aria-label="Next image" onClick={() => move(1)}><Icon name="right" /></button>
      </div>
    </dialog>
  );
}

export default function AgrotunnelResearchSection() {
  const [selected, show] = useState(null);

  return (
    <section className="ag-project" id="agrivoltaic-agrotunnel" aria-labelledby="ag-title">
      <div className="ag-intro">
        <div className="ag-lead">
          <p className="ag-kicker">Agricultural Robotics and Computer Vision</p>
          <h1 id="ag-title">Agrivoltaic Agrotunnel</h1>
          <p className="ag-summary">
            I lead a University&nbsp;of&nbsp;Michigan robotics&nbsp;team. We use
            computer&nbsp;vision to track plant&nbsp;growth and estimate
            crop&nbsp;yield from photos.
          </p>
          <div className="ag-paper">
            <a className="hydrogel-preprint" href={preprint}
              target="_blank" rel="noopener noreferrer"
              aria-label="Read the arXiv preprint on estimating snap bean yield from smartphone images">
              Read the arXiv preprint <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <Photo image={hero} show={show} />
      </div>

      <section className="ag-section">
        <h2 className="skills-project-subheading"><span aria-hidden="true">01</span>Plant phenotyping</h2>
        <p className="ag-copy">
          In our snap bean study, we used smartphone photos to estimate each
          plant’s total pod yield for the season. We measured canopy area from
          above and greenness from the side.
        </p>
        <div className="ag-figures">
          {figures.map(image => <Photo key={image.src} image={image} show={show} />)}
        </div>
      </section>

      <section className="ag-section ag-fieldwork" aria-labelledby="ag-field-title">
        <h2 className="skills-project-subheading" id="ag-field-title"><span aria-hidden="true">02</span>Fieldwork in Canada</h2>
        <p className="ag-copy">
          In summer 2024, I worked with{" "}
          <Reference href="https://en.wikipedia.org/wiki/Joshua_Pearce">Professor Joshua M. Pearce</Reference>{" "}
          and his{" "}
          <Reference href={appropedia + "FAST"} title="Free Appropriate Sustainable Technology (FAST) Research Group">FAST Research Group</Reference>{" "}
          on the Agrivoltaic Agrotunnel. The project combines solar power with
          controlled-environment agriculture.
        </p>
        <h3>Solar arrays</h3>
        <p className="ag-copy">
          We compare how much sunlight reaches the crops through different
          types of solar panels.
        </p>
        <div className="ag-photos">
          {solar.map(image => <Photo key={image.src} image={image} show={show} />)}
        </div>
        <h3>Inside the Agrotunnel</h3>
        <p className="ag-copy">
          Lettuce, kale and strawberries grow on vertical hydroponic-aeroponic
          walls under controlled lighting and irrigation.
        </p>
        <div className="ag-photos">
          {crops.map(image => <Photo key={image.src} image={image} show={show} />)}
        </div>
        <div className="ag-links">
          <Reference className="ag-link" href={appropedia + "Agrivoltaic_agrotunnel"}>Agrotunnel on Appropedia</Reference>
          <Reference className="ag-link" href={appropedia + "User:Justin_Jinchuan_Zheng"}>My Appropedia profile</Reference>
        </div>
      </section>

      <section className="ag-section">
        <h2 className="skills-project-subheading"><span aria-hidden="true">03</span>Ongoing research</h2>
        <p className="ag-copy">
          I formed a team of robotics students at the University of Michigan
          to continue the collaboration remotely. Professor Pearce’s team
          provides the photographs and plant measurements. For our lettuce
          and nasturtium studies, a fixed camera records hundreds of images
          of the growing wall each day.
        </p>
        <h3>Manuscripts in preparation</h3>
        <dl className="ag-studies">
          {studies.map(([name, summary]) => (
            <div key={name}><dt>{name}</dt><dd>{summary}</dd></div>
          ))}
        </dl>
        <Link className="ag-link" to="/publications">All publications <Icon name="right" /></Link>
      </section>
      {selected && <Viewer start={selected} dismiss={() => show(null)} />}
    </section>
  );
}
