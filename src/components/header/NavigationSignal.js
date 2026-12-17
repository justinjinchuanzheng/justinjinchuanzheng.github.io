import React, {useLayoutEffect, useRef, useState} from "react";
import handDark from "./NavigationHand.svg";
import handLight from "./NavigationHandLight.svg";

// Both drawings use a 220 x 250 canvas, with the pinch at (55, 76).
// Plan the wire in the same coordinate system as the measured menu labels.
function trace(x, y, targetX, targetY, scale) {
  const gap = targetX - x;
  const rise = targetY - y;
  const distance = Math.abs(rise);
  const direction = Math.sign(rise);
  const lead = 14 * scale;
  const commands = [];
  function point(a, b) {
    commands.push(
      (commands.length ? "L" : "M") + a.toFixed(2) + " " + b.toFixed(2)
    );
  }
  function wave(a, b, length, vertical = false) {
    const amplitude = Math.min(9 * scale, length * 0.14);
    for (let i = 0; i <= 96; i++) {
      const t = i / 96;
      const phase = Math.PI * t;
      const offset =
        amplitude *
        Math.pow(Math.sin(phase), 3) *
        (0.96 * Math.sin(phase * 16) + 0.26 * Math.sin(phase * 8));
      if (vertical) point(a + offset, b + t * length * direction);
      else point(a + t * length, b + offset);
    }
  }

  point(x, y);
  const elbow = Math.min(distance, Math.max(0, gap - lead - 12 * scale));
  const run = gap - elbow - lead;
  if (run >= 42 * scale) {
    const width = Math.min(76 * scale, run * 0.84);
    wave(x + (run - width) / 2, y, width);
    point(x + run, y);
    point(targetX - lead, targetY);
  } else if (distance >= 45 * scale) {
    // Longer labels such as Publications put the pulse on the vertical leg.
    const bend = Math.min(20 * scale, distance * 0.2, gap * 0.23);
    const spine = targetX - lead - bend;
    const width = Math.min(distance - 2 * bend, 70 * scale);
    point(spine - bend, y);
    point(spine, y + direction * bend);
    wave(spine, y + (rise - direction * width) / 2, width, true);
    point(spine, targetY - direction * bend);
    point(targetX - lead, targetY);
  }
  point(targetX - 6 * scale, targetY);
  return commands.join(" ");
}

function measure(panel) {
  const box = panel.getBoundingClientRect();
  const labels = Array.from(panel.querySelectorAll(".jz-page-link > span"));
  if (!box.width || !labels.length) return null;
  const right = Math.max(
    ...labels.map(label => label.getBoundingClientRect().right - box.left)
  );
  const scale = Math.min(
    box.width / 440,
    box.height / 248,
    (box.width - right - 15) / 250
  );
  if (scale < 0.53) return null;
  const left = box.width - 230 * scale;
  const top = Math.max(box.height - 249 * scale, 17 * scale);
  const targetX = left + 55 * scale;
  const targetY = top + 76 * scale;
  const result = {left, top, scale, targetX, targetY};
  const label = panel.querySelector('[aria-current="page"] > span');
  if (label) {
    const rect = label.getBoundingClientRect();
    const x = rect.right - box.left + 13 * scale;
    const y = rect.top - box.top + rect.height / 2;
    return {...result, x, y, path: trace(x, y, targetX, targetY, scale)};
  }
  return result;
}

export default function NavigationSignal({open, page, dark}) {
  const art = useRef(null);
  const [layout, setLayout] = useState(null);
  useLayoutEffect(() => {
    if (!open) return;
    const panel = art.current.parentElement;
    const update = () => setLayout(measure(panel));
    update();
    // Track late font loads and orientation changes without polling or timers.
    if (window.ResizeObserver) {
      const observer = new window.ResizeObserver(update);
      observer.observe(panel);
      panel
        .querySelectorAll(".jz-page-link > span")
        .forEach(label => observer.observe(label));
      return () => observer.disconnect();
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, page]);

  return (
    <svg
      ref={art}
      className="jz-nav-art"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      {layout && (
        <>
          <image
            href={dark ? handDark : handLight}
            x={layout.left}
            y={layout.top}
            width={220 * layout.scale}
            height={250 * layout.scale}
          />
          {layout.path && (
            <g
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={layout.path} strokeWidth="1.25" />
              <circle
                cx={layout.x}
                cy={layout.y}
                r="2.35"
                fill="currentColor"
                stroke="none"
              />
              <path
                className="jz-nav-pulse"
                d={layout.path}
                pathLength="100"
                strokeWidth="4"
                strokeDasharray="0.4 102"
              />
              <circle
                className="jz-nav-ring"
                cx={layout.targetX}
                cy={layout.targetY}
                r={6 * layout.scale}
              />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
