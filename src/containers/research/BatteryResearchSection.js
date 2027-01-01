import React, {useEffect, useRef, useState} from "react";
import "../skills/Skills.scss";
import "./BatteryResearchSection.scss";

const base = process.env.PUBLIC_URL || "";
// Original SEM numbers are retained for the PNG fallbacks. The images are
// ordered by the magnifications printed on their instrument strips.
const micrographs = [
  [1, 1000, 50, "Cathode surface", "Closely packed particles of different sizes across the cathode surface."],
  [12, 1000, 50, "Particle clusters", "Groups of fine particles surround larger, irregular grains."],
  [2, 5000, 10, "Fibril network", "Fine strands span the spaces between larger particles."],
  [6, 5000, 10, "Elongated particle", "An elongated central particle lies among smaller grains."],
  [8, 5000, 10, "Particle edges", "Angular grains and rough edges surround a cluster of smaller particles."],
  [11, 5000, 10, "Surface cavities", "Two rounded particles have dark cavities on their surfaces."],
  [3, 10000, 5, "Fibril junction", "Several strands meet at the edge of a particle."],
  [5, 10000, 5, "Particle surface", "Fine grains dot the surface of an elongated particle."],
  [7, 10000, 5, "Curved fibrils", "Curved strands cross clusters of fine particles."],
  [10, 10000, 5, "Fibrils at the edge", "Thin strands extend from the edge of a rounded particle."],
  [9, 20000, 2, "Rounded particle", "A close view of a rounded particle with fine grains along its edge."],
  [4, 25000, 2, "Surface detail", "Small grains collect along a ridge on the face of a larger particle."]
].map(([id, mag, scale, title, alt]) => ({
  id, mag, scale, title, alt,
  label: mag.toLocaleString("en-US") + "×",
  file: base + "/battery-sem/sem-" + String(id).padStart(2, "0"),
  fallback: base + "/SEM" + id + ".png"
}));

const levels = [...new Set(micrographs.map(item => item.mag))];
const sizes = "(max-width: 560px) calc(100vw - 40px), (max-width: 800px) 45vw, (max-width: 1460px) 26vw, 376px";
const icons = {
  expand: "M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6",
  close: "M5 5l14 14M19 5 5 19",
  next: "M3 12h18m-7-7 7 7-7 7",
  prev: "M21 12H3m7-7-7 7 7 7",
  down: "M6 9l6 6 6-6",
  open: "M5 19 19 5M6 5h13v13"
};

function Icon({name}) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

// React 16 creates the img before attaching its source element. Assigning
// the fallback after insertion avoids a second request for the large PNG.
function attachFallback(node) {
  if (node && !node.hasAttribute("src")) node.src = node.dataset.png;
}

function Micrograph({item, full = false, onLoad}) {
  const [failed, setFailed] = useState(false);
  const frame = useRef(null);
  const [nearby, setNearby] = useState(full || typeof IntersectionObserver === "undefined");

  // Some browsers eagerly request all 12 lazy thumbnails. Reserve their
  // layout, but request each row only as it approaches the viewport.
  useEffect(() => {
    if (nearby) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setNearby(true);
    }, {rootMargin: "220px 0px"});
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [nearby]);

  const sources = full
    ? item.file + ".webp"
    : [400, 800, 1200].map(w => item.file + "-" + w + ".webp " + w + "w").join(", ");
  if (!nearby) return <picture ref={frame} aria-hidden="true" />;
  return (
    <picture>
      {!failed && <source type="image/webp" srcSet={sources} sizes={full ? undefined : sizes} />}
      <img
        alt={item.alt} data-png={item.fallback} ref={attachFallback}
        decoding="async" loading={full ? "eager" : "lazy"}
        onError={() => setFailed(true)} onLoad={onLoad}
      />
    </picture>
  );
}

function Viewer({items, start, close}) {
  const popup = useRef(null);
  const closeButton = useRef(null);
  const touch = useRef(null);
  const [index, setIndex] = useState(start);
  const [loaded, setLoaded] = useState(null);
  const item = items[index];
  const ready = loaded && loaded.id === item.id;
  function move(step) {
    if (items.length < 2) return;
    // The full-resolution link disappears while the next image loads.
    if (document.activeElement === popup.current.querySelector("a")) {
      closeButton.current.focus({preventScroll: true});
    }
    setIndex(i => (i + step + items.length) % items.length);
  }

  useEffect(() => {
    const node = popup.current;
    const focus = document.activeElement;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    if (node.showModal) node.showModal();
    else node.setAttribute("open", "");
    closeButton.current.focus({preventScroll: true});
    return () => {
      document.documentElement.style.overflow = previous;
      if (node.open && node.close) node.close();
      if (focus && focus.isConnected) focus.focus({preventScroll: true});
    };
  }, []);

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  }

  function finishSwipe(e) {
    const startAt = touch.current;
    touch.current = null;
    if (!startAt || e.touches.length || !e.changedTouches.length) return;
    const endAt = e.changedTouches[0];
    const dx = endAt.clientX - startAt.clientX;
    const dy = endAt.clientY - startAt.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
  }

  return (
    <dialog ref={popup} className="sem-viewer" aria-label="Electrode micrographs"
      onCancel={close} onKeyDown={onKey}
      onClick={e => { if (e.target === popup.current) close(); }}>
      <div className="sem-bar">
        <span>{index + 1} / {items.length}</span>
        {ready && (
          <a href={loaded.url} target="_blank" rel="noopener noreferrer">
            Full resolution <Icon name="open" />
          </a>
        )}
        <button ref={closeButton} type="button" aria-label="Close viewer" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="sem-stage"
        onTouchStart={e => {
          const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
          touch.current = !zoomed && e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={finishSwipe} onTouchCancel={() => { touch.current = null; }}>
        {!ready && <span className="sem-loading" role="status">Loading micrograph…</span>}
        <Micrograph item={item} full key={item.id} onLoad={e =>
          setLoaded({id: item.id, url: e.currentTarget.currentSrc || e.currentTarget.src})} />
      </div>
      <div className="sem-bar sem-bottom">
        {items.length > 1 && (
          <button type="button" aria-label="Previous micrograph" onClick={() => move(-1)}><Icon name="prev" /></button>
        )}
        <div aria-live="polite" aria-atomic="true">
          <strong>{item.title}</strong>
          <p>{item.label} · {item.scale} µm scale bar</p>
        </div>
        {items.length > 1 && (
          <button type="button" aria-label="Next micrograph" onClick={() => move(1)}><Icon name="next" /></button>
        )}
      </div>
    </dialog>
  );
}

export default function BatteryResearchSection({isDark}) {
  const [level, setLevel] = useState(0);
  const [selected, select] = useState(null);
  const items = level ? micrographs.filter(item => item.mag === level) : micrographs;

  return (
    <section id="liquid-state-batteries" aria-labelledby="sem-title"
      className={isDark ? "sem-project sem-dark" : "sem-project"}>
      <div className="sem-intro">
        <p className="sem-meta">Next-Generation Batteries <span>2024–2025</span></p>
        <h1 id="sem-title">Dry-Processed Sodium-Ion Cathodes</h1>
        <p className="sem-summary">
          I led a project to develop sodium-ion cathodes with mass loadings up to
          about 20&nbsp;mg/cm². I fabricated the electrodes using a PTFE binder and
          hot-roll pressing, then assembled coin cells to compare their cycling
          performance with a lower-loading, wet-processed control.
        </p>
      </div>

      <section className="sem-gallery" aria-labelledby="sem-heading">
        <div className="sem-heading-row">
          <h2 id="sem-heading">Electrode microstructure</h2>
          <div className="sem-filter">
            <select value={level} onChange={e => setLevel(Number(e.target.value))}
              aria-label="Filter micrographs by magnification">
              <option value={0}>All magnifications</option>
              {levels.map(mag => (
                <option key={mag} value={mag}>{mag.toLocaleString("en-US")}×</option>
              ))}
            </select>
            <Icon name="down" />
          </div>
        </div>
        <p className="sem-note">
          Scanning electron microscopy (SEM) shows how PTFE fibrils connect
          particles in the NMF333 cathode.
        </p>
        <div className="sem-grid">
          {items.map((item, index) => (
            <figure key={item.id}>
              <button className="sem-photo" type="button" aria-haspopup="dialog"
                aria-label={"Enlarge " + item.title + ", " + item.label}
                onClick={() => select(index)}>
                <Micrograph item={item} />
                <span className="sem-expand"><Icon name="expand" /></span>
              </button>
              <figcaption>{item.title}<span>{item.label}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
      {selected !== null && <Viewer items={items} start={selected} close={() => select(null)} />}
    </section>
  );
}
