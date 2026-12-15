import React, {useLayoutEffect, useRef} from "react";
import umichLogo from "../../assets/images/umichLogo.png";
import {splashScreen} from "../../portfolio";

// App.js owns the intro clock. The drawing never delays navigation.
export default function SplashScreen() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const stage = root.current;
    const animation = setupWearable(stage);
    const duration = Math.max(1, Number(splashScreen.duration) || 2000);
    const motion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : {matches: false};
    let request;
    const start = performance.now();

    function tick() {
      const t = motion.matches
        ? 1
        : Math.min(1, (performance.now() - start) / duration);
      animation.frame(t);
      if (t < 1) request = requestAnimationFrame(tick);
    }

    function resize() {
      cancelAnimationFrame(request);
      animation.layout();
      tick();
    }

    resize();
    window.addEventListener("resize", resize);
    if (motion.addEventListener) motion.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("resize", resize);
      if (motion.removeEventListener)
        motion.removeEventListener("change", resize);
    };
  }, []);

  return (
    <div
      className="jjz-wear"
      role="status"
      aria-label="Loading portfolio"
      ref={root}
    >
      <div className="wear-field">
        {drawing}
        <img
          className="wear-seal"
          alt="University of Michigan"
          src={umichLogo}
          width="460"
          height="460"
        />
      </div>
      <style>{styles}</style>
    </div>
  );
}

// Concept animation. The signal and hand landmarks are illustrative.
function setupWearable(root) {
  const view = root.querySelector("svg");
  const parts = {};
  view.querySelectorAll("[data-part]").forEach(el => {
    parts[el.getAttribute("data-part")] = el;
  });
  const attr = (id, key, value) => parts[id].setAttribute(key, value);
  const move = (id, value) => attr(id, "transform", value);
  const path = (id, value) => attr(id, "d", value);
  const shift = (x, y) => "translate(" + x + " " + y + ")";
  const fade = (id, value) => attr(id, "opacity", value);
  const ease = (time, from, to) => {
    const s = Math.max(0, Math.min(1, (time - from) / (to - from)));
    return s * s * (3 - 2 * s);
  };
  const pt = (x, y) => x.toFixed(1) + " " + y.toFixed(1) + " ";
  let length;

  function layout() {
    const ratio = root.clientWidth / Math.max(1, root.clientHeight);
    const tall = ratio <= 1.08;
    const width = tall ? 1130 : 1600;
    const height = tall ? Math.min(2200, Math.max(1210, width / ratio)) : 900;
    const left = tall ? 320 : 349;
    const right = tall ? 882 : 1300;
    const y = tall ? 946 + (height - 1210) * 0.63 : 664;
    const seal = tall ? y - 771 - (height - 1210) * 0.105 : 365;
    const field = root.firstElementChild;
    field.style.width =
      Math.min(root.clientWidth, (root.clientHeight * width) / height) + "px";
    field.style.setProperty("--badge-y", (seal * 100) / height + "%");
    field.style.setProperty(
      "--badge-size",
      (tall ? 31100 : 28200) / width + "%"
    );
    view.setAttribute("viewBox", "0 0 " + width + " " + height);
    move("timer", shift(width / 2, seal + (tall ? 186 : 176)));
    attr("timer", "stroke-width", tall ? 5 : 3.8);
    attr("marker", "r", tall ? 6.5 : 5);
    move("sourceHand", shift(left, y));
    move("model", shift(right, y));
    const a = jointChain(1, 1)[3],
      b = jointChain(0, 1)[3];
    const portion = a.r / (a.r + b.r);
    const contactX = a.x + (b.x - a.x) * portion,
      contactY = a.y + (b.y - a.y) * portion;
    move("recognized", shift(right + contactX, y + contactY));
    move("touch", shift(contactX, contactY));
    path("palmMesh", palmGrid());
    let guide = "";
    for (const i of [0, 1]) {
      for (let j = 0; j <= 18; j++) {
        const tip = jointChain(i, j / 18)[3];
        guide += (j ? "L" : "M") + pt(tip.x, tip.y);
      }
    }
    path("flight", guide);
    move("wires", shift(left + 84, y));
    const span = right - left - 84;
    path("rails", [-54, 0, 54].map(n => "M0 " + n + "h" + span).join(""));
    // Three simulated channels with short bursts of activity.
    for (let channel = -1; channel <= 1; channel++) {
      let d = "";
      for (let i = 0; i <= 208; i++) {
        const u = i / 208,
          a = u + channel * 0.036;
        const burst = (c, s) => Math.exp(-Math.pow((a - c) / s, 2));
        const envelope =
          (2 +
            18 * burst(0.27, 0.045) +
            43 * burst(0.52, 0.1) +
            18 * burst(0.71, 0.038)) *
          ease(u, 0.04, 0.14) *
          (1 - ease(u, 0.78, 0.94));
        const signal =
          Math.sin(193 * a) +
          0.53 * Math.cos(312 * a) +
          0.26 * Math.sin(534 * a);
        const v =
          channel * 51 * ease(u, 0, 0.18) * (1 - ease(u, 0.82, 1)) +
          signal * envelope * (channel ? 0.48 : 1);
        d += (i ? "L" : "M") + pt(u * span, v);
      }
      if (channel === 0) {
        path("baseline", d);
        path("trace", d);
        length = parts.trace.getTotalLength();
        attr("trace", "stroke-dasharray", length + " " + length);
      } else path(channel < 0 ? "echo" : "echo2", d);
    }
  }

  // Projected finger chains. Forward kinematics keeps the segment lengths
  // constant as the fingers close. Angles are measured from the vertical.
  const chains = [
    [-78, -122, [100, 74, 59], [65, 57, 43], [55, 39, 17], [33, 29, 24, 22.5]],
    [-80, -310, [95, 64, 48], [16, 32, 42], [43, 96, 147], [27, 23, 20, 18.2]],
    [-22, -327, [111, 68, 43], [6, 10, 11], [-3, 0, 5], [27, 23, 20.5, 18.6]],
    [35, -316, [99, 62, 42], [-6, -3, 1], [-16, -12, -7], [25, 21, 19, 17.8]],
    [
      86,
      -285,
      [75, 46, 34],
      [-20, -18, -13],
      [-35, -32, -26],
      [21, 18.5, 16.5, 15.2]
    ]
  ];
  const rad = Math.PI / 180;
  const point = p => pt(p.x, p.y);
  const side = (p, off, along = 0) =>
    pt(
      p.x + off * Math.cos(p.angle) - along * Math.sin(p.angle),
      p.y - off * Math.sin(p.angle) - along * Math.cos(p.angle)
    );
  function jointChain(i, k) {
    const [x, y, span, rest, closed, radii] = chains[i];
    const angles = rest.map((a, j) => (a + (closed[j] - a) * k) * rad);
    const p = [{x, y, angle: angles[0], r: radii[0]}];
    span.forEach((l, j) => {
      const a = angles[j];
      p.push({
        x: p[j].x - l * Math.sin(a),
        y: p[j].y - l * Math.cos(a),
        angle: j === 2 ? a : (a + angles[j + 1]) / 2,
        r: radii[j + 1]
      });
    });
    return p;
  }

  // Join both sides of a finger along the joint normals and round the pad.
  function outline(points, first) {
    const tip = points[3],
      r = tip.r;
    let d = "";
    for (const direction of [-1, 1]) {
      const step = -direction;
      if (direction === 1) {
        d +=
          "C" +
          side(tip, -r, r * 0.55) +
          side(tip, -r * 0.55, r) +
          side(tip, 0, r) +
          "C" +
          side(tip, r * 0.55, r) +
          side(tip, r, r * 0.55) +
          side(tip, r);
      }
      for (
        let j = step > 0 ? first : 3;
        j !== (step > 0 ? 3 : first);
        j += step
      ) {
        const a = points[j],
          b = points[j + step];
        const w = Math.hypot(b.x - a.x, b.y - a.y) * 0.32 * step;
        d +=
          "C" +
          side(a, direction * (a.r - 0.9), w) +
          side(b, direction * (b.r - 1.2), -w) +
          side(b, direction * b.r);
      }
    }
    return d;
  }

  function palmGrid() {
    let d = "",
      previous,
      facets = "";
    for (let j = 0; j < 29; j++) {
      const y = -312 + j * 45;
      const w =
        y < 0
          ? 70 + 40 * ease(-y, 85, 293)
          : 70 + 60 * (1 - Math.exp(-y / 350));
      const row = [];
      for (let i = 0; i <= 5; i++) {
        const x = (i * 0.4 - 1 + (i && i < 5 ? ((j % 2) - 0.5) * 0.28 : 0)) * w;
        const v =
          y +
          (j === 0
            ? [5, 0, -11, 0, 14, 34][i]
            : 8 * Math.cos(i * 1.1 + j * 0.3));
        row.push(pt(x, v));
      }
      d += "M" + row.join("L");
      if (previous) {
        for (let i = 0; i < row.length; i++) {
          const v = row[i];
          d += "M" + previous[i] + "L" + v;
          const next = i + (j % 2 ? 1 : -1);
          if (previous[next]) {
            d += "L" + previous[next];
            if ((i + 2 * j) % 4 === 0 || (i === 4 && j % 3)) {
              facets += "M" + previous[i] + "L" + v + previous[next] + "Z";
            }
          }
        }
      }
      previous = row;
    }
    path("facets", facets);
    return d;
  }

  let physical, digital;
  function drawHand(k, model) {
    if (model ? k === digital : k === physical) return;
    if (model) digital = k;
    else physical = k;
    const digit = chains.map((_, i) => jointChain(i, k));
    let edge = "M-129 2600L-129 820Q-129 314-78 60C-65-34-65-72-107-114";
    let creases = "",
      net = "",
      bars = "",
      grip = "",
      palm = "M0 0";
    digit.forEach((p, i) => {
      const first = i === 0 ? 1 : 0;
      const base = p[first],
        tip = p[3];
      const left = side(base, -base.r);
      if (!i) edge += "C-134-141 " + side(base, -29, -20) + left;
      else if (i === 1)
        edge += "C" + side(digit[0][1], 29, -38) + "-95-242 " + left;
      else {
        const prev = digit[i - 1][0];
        edge +=
          "C" +
          side(prev, prev.r - 3, -25) +
          side(base, 3 - base.r, -22) +
          left;
      }
      edge += outline(p, first);
      if (model) {
        let links = "";
        p.forEach((q, j) => {
          move("dot" + i + j, shift(q.x, q.y));
          links += (j ? "L" : "M") + point(q);
        });
        if (!i) {
          net +=
            "M-65-92L" +
            side(p[1], -28) +
            "L-101-221L-55-182L-96-147L-68-95" +
            "M-113-131L-95-188L" +
            side(p[1], 20) +
            "L-85-119M-89-159L" +
            side(p[1], -23);
        }
        if (i < 2) grip += links;
        else bars += links;
        palm += "L" + point(p[0]);
        if (i === 2 || i === 3) bars += "M0 0L" + point(p[0]);
        for (let j = first; j < 3; j++) {
          const a = p[j],
            b = p[j + 1];
          const n = j === 0 ? 4 : j === 1 ? 3 : 2;
          let last = "";
          for (let h = 0; h <= n; h++) {
            const t = h / n;
            const len = Math.hypot(b.x - a.x, b.y - a.y);
            const span = t * (1 - t) * len;
            const q = {
              x:
                a.x +
                (b.x - a.x) * t +
                span * (t * Math.sin(b.angle) - (1 - t) * Math.sin(a.angle)) +
                (1 - 2 * t) * t * (1 - t) * (a.x - b.x),
              y:
                a.y +
                (b.y - a.y) * t +
                span * (t * Math.cos(b.angle) - (1 - t) * Math.cos(a.angle)) +
                (1 - 2 * t) * t * (1 - t) * (a.y - b.y),
              angle: a.angle + (b.angle - a.angle) * t
            };
            const w = a.r + (b.r - a.r) * t - 0.65;
            const u = side(q, -w),
              v = side(q, w);
            net += "M" + u + "Q" + side(q, 0, 6) + v;
            if (last) net += "L" + last;
            last = u;
          }
        }
      } else {
        const turn = q => shift(q.x, q.y) + " rotate(" + -q.angle / rad + ")";
        const roll = (i < 2 ? (i ? 1 : -1) : 0) * k;
        move(
          "nail" + i,
          turn(tip) +
            shift(roll * 6, 1) +
            " scale(" +
            (tip.r / 19) * (1 - 0.35 * Math.abs(roll)) +
            " " +
            (i === 0 ? 1.12 : 0.94) +
            ")"
        );
        for (let j = 1; j <= 2; j++)
          move("fold" + i + j, turn(p[j]) + " scale(" + p[j].r / 22 + ")");
        creases +=
          "M" +
          side(base, -base.r + 6, 14) +
          "Q" +
          side(base, -base.r + 4, 29) +
          side(base, -base.r + 7, 43);
      }
    });
    edge +=
      "C" +
      side(digit[4][0], 22, -44) +
      "100-167 76-123Q58-83 78 60Q129 314 129 820L129 2600";
    if (model) {
      path("silhouette", edge);
      path("net", net);
      path("bones", bars);
      path("pinch", grip);
      path("joints", palm + "L0 0");
    } else {
      path("skin", edge);
      path("creases", creases);
    }
  }

  function frame(t) {
    const x = -104 + 208 * t;
    attr("elapsed", "x2", x);
    attr("marker", "cx", x);
    drawHand(ease(t, 0.02, 0.396), false);
    drawHand(ease(t, 0.466, 0.842), true);
    const signal = ease(t, 0.128, 0.485);
    attr("trace", "stroke-dashoffset", length * (1 - signal));
    fade("active", 0.24 + 0.76 * ease(t, 0.045, 0.205));
    fade("touch", ease(t, 0.37, 0.405) - 0.53 * ease(t, 0.48, 0.7));
    fade("wave", 1 - ease(t, 0.4, 0.55));
    attr("wave", "r", 13 + 28 * ease(t, 0.389, 0.55));
    fade("links", 0.59 + 0.41 * ease(t, 0.37, 0.6));
    fade("mesh", 0.44 + 0.28 * ease(t, 0.405, 0.74));
    fade("pinch", 0.35 + 0.65 * ease(t, 0.41, 0.76));
    fade("paths", 0.52 * ease(t, 0.22, 0.45) - 0.3 * ease(t, 0.8, 0.985));
    fade("recognized", ease(t, 0.82, 0.853));
    fade("ripple", 1 - ease(t, 0.846, 0.998));
    attr("ripple", "r", 14 + 33 * ease(t, 0.835, 0.998));
  }
  return {layout, frame};
}

const styles = `
  .jjz-wear {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    height: 100vh;
    height: 100dvh;
    width: 100%;
    background-color: #081628;
    --step: clamp(25px, 3.125vw, 68px);
    --cross: calc(2 * var(--step));
    background-image:
      radial-gradient(ellipse at 50% 57%, #061322 3%, rgba(5, 19, 33, .6) 26%, transparent 64%),
      radial-gradient(circle, rgba(154,205,243,.2) 1.2px, transparent 1.8px),
      linear-gradient(rgba(116,195,255,.065) 1px, transparent 1px),
      linear-gradient(90deg, rgba(116,195,255,.065) 1px, transparent 1px),
      linear-gradient(112deg,#102d4a,#081829 48%,#0d2a47);
    background-size: cover, var(--cross) var(--cross), var(--step) var(--step),
      var(--step) var(--step), cover;
    background-position: center, 0 0, 0 0, 0 0, center;
  }
  .jjz-wear .wear-field {
    width: min(100vw, 177.78vh);
    position: relative;
  }
  .jjz-wear .wear-field svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  .jjz-wear .wear-seal {
    position: absolute;
    display: block;
    top: var(--badge-y,42%);
    left: 50%;
    width: var(--badge-size,18%);
    height: auto;
    transform: translate(-50%, -50%);
  }
  @media (prefers-reduced-motion: reduce) {
    .jjz-wear [data-part="timer"] { display: none; }
  }
`;

const drawing = (
  <svg
    viewBox="0 0 1600 900"
    stroke="#79c8f7"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="we-skin" x2="1" y2=".18">
        <stop stopColor="#1e5373" />
        <stop offset=".33" stopColor="#0d2947" />
        <stop offset=".75" stopColor="#113654" />
        <stop offset="1" stopColor="#124267" />
      </linearGradient>
      <linearGradient id="we-shade" x2="0" y2="1">
        <stop stopColor="#55bdff" stopOpacity=".24" />
        <stop offset=".65" stopColor="#0576ab" stopOpacity=".1" />
        <stop offset="1" stopColor="#0d263f" stopOpacity="0" />
      </linearGradient>
      <path id="we-replica" data-part="silhouette" />
      <clipPath id="we-surface">
        <use xlinkHref="#we-replica" />
      </clipPath>
      <g id="we-guides" strokeWidth="1.4" stroke="#579ed0">
        <path d="M-10 0H10M0-10V10" transform="translate(-245 -490)" />
        <path
          d="M-305 0H301M0 85V-637M-274-309H288M-245-180V-539M-294-490H259"
          strokeDasharray="23 8 3 8"
        />
        <path d="M-230-417A259 259 0 0 1-51-548M44-552A259 259 0 0 1 257-309M258-298A259 259 0 0 1 204-137" />
        <path
          d="M-235-419A264 264 0 0 1-55-552M52-556A264 264 0 0 1 262-309"
          strokeLinecap="butt"
          strokeWidth="11"
          strokeDasharray="1.7 7"
        />
        <path
          d="M-263-373H-208M141-142H262M146-135H279M-218-58V74M-237-58H-86M-237 63H-100M245-566V-83"
          opacity=".54"
        />
        <path d="M-232-58h28m-14-12v24m-14 109h28m-14-12v24M231-309h28m-14-12v24" />
        <circle cy="-309" cx="245" r="6" />
        <circle cx="-218" r="6" />
      </g>
      <g id="we-nail">
        <path
          d="M-13-4Q-12-12-1-12Q12-12 12-4L12 14Q12 22 1 22Q-12 22-13 15Z"
          fill="#205073"
          stroke="#99ceec"
          strokeWidth="1.7"
        />
        <path
          d="M-10-5Q0-10 10-4M-10 16Q-2 11 8 15"
          strokeWidth="1.35"
          stroke="#6eb0d9"
        />
      </g>
      <g id="we-fold" strokeWidth="1.65" stroke="#6ca9d2">
        <path d="M-15-3Q0-9 13-4M-11 0Q1-3 9 0M-14 3Q1 11 12 3" />
      </g>
      <g id="we-dot">
        <circle r="9.4" fill="#102844" stroke="#ffcd44" strokeWidth="2.85" />
        <circle r="4.2" stroke="none" fill="#ffd255" />
      </g>
      <g id="we-hit" stroke="#ffcb36" strokeWidth="1.8">
        <circle r="12" fill="#ffcb36" fillOpacity=".09" />
        <circle r="4.2" stroke="none" fill="#ffd052" />
      </g>
    </defs>
    <g data-part="sourceHand">
      <use xlinkHref="#we-guides" opacity=".33" />
      <path
        data-part="skin"
        fill="url(#we-skin)"
        stroke="#a0dcff"
        strokeWidth="3.1"
      />
      <path data-part="creases" strokeWidth="1.55" stroke="#579aca" />
      <path d="M-62-85Q-83-138-140-165M-106-203Q-62-180-53-117M-85-233Q-78-225-52-206M-91-255Q-101-274-92-298M-43-269Q-46-248-53-230M11-260Q9-243 11-217M57-261Q53-245 53-230M-102 396Q-85 144-68 82M49 72Q78 98 99 340M-43 74L-71 311M-32 76Q-33 105-31 146M5 78Q-10 113-4 285M69 79L84 178M-67-77Q-30-64 9-73M15-78Q57-79 61-82" />
      <path
        d="M-78-305Q-48-216-25-92M-20-320Q-8-187-10-103M35-301Q16-196 3-112M84-275Q42-174 28-97M60-103Q64-146 87-190M-137-185Q-88-164-48-114"
        strokeWidth="7"
        stroke="#3077a6"
        opacity=".32"
      />
      <path
        d="M-78-305Q-48-216-25-92M-20-320Q-8-187-10-103M35-301Q16-196 3-112M84-275Q42-174 28-97"
        strokeWidth="1.85"
        stroke="#498cbb"
      />
      <path d="M-91-301Q-80-310-68-308M-42-326Q-26-337-10-329M19-315Q33-324 49-315M74-282Q84-287 98-280" />
      <use data-part="fold01" xlinkHref="#we-fold" />
      <use data-part="fold02" xlinkHref="#we-fold" />
      <use data-part="nail0" xlinkHref="#we-nail" />
      <use data-part="fold11" xlinkHref="#we-fold" />
      <use data-part="fold12" xlinkHref="#we-fold" />
      <use data-part="nail1" xlinkHref="#we-nail" />
      <use data-part="fold21" xlinkHref="#we-fold" />
      <use data-part="fold22" xlinkHref="#we-fold" />
      <use data-part="nail2" xlinkHref="#we-nail" />
      <use data-part="fold31" xlinkHref="#we-fold" />
      <use data-part="fold32" xlinkHref="#we-fold" />
      <use data-part="nail3" xlinkHref="#we-nail" />
      <use data-part="fold41" xlinkHref="#we-fold" />
      <use data-part="fold42" xlinkHref="#we-fold" />
      <use data-part="nail4" xlinkHref="#we-nail" />
      <g
        stroke="#83cefa"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <defs>
          <linearGradient id="we-c-wrap" x2="1" y2="0">
            <stop stopColor="#07192e" />
            <stop offset=".16" stopColor="#216087" />
            <stop offset=".45" stopColor="#123b60" />
            <stop offset=".84" stopColor="#1a5177" />
            <stop offset="1" stopColor="#06162b" />
          </linearGradient>
        </defs>
        <path
          d="M-75-54Q-73-68-60-62Q0-44 60-62Q73-68 75-54L84 40Q85 50 75 53Q0 75-75 53Q-85 50-84 40Z"
          fill="url(#we-c-wrap)"
        />
        <path
          d="M-74-56Q0-31 74-56M-83 42Q0 67 83 42M-75-50Q0-25 75-50M-83 36Q0 61 83 36"
          strokeWidth="1.2"
        />
        <path
          d="M-64-33Q-64-44-53-42L-28-39L-20-31H20L28-39L53-42Q64-44 64-33L69 28Q70 37 61 39L29 42L20 34H-20L-29 42L-61 39Q-70 37-69 28Z"
          stroke="#b0e2ff"
          fill="#081e37"
          fillOpacity=".9"
        />
        <g id="we-c-side">
          <path
            d="M68-37L74 31M72-32L78 26M64-18L78-20M66 10L81 8M24-11H32L39-5H58M24 12H33L40 6H58M38-32L47-33M40 33L51 32"
            strokeWidth="1.5"
          />
          <path
            d="M17-12H23C32-12 23-29 32-29C39-29 32-17 41-17L47-18M22 0H29C32-9 36-9 38 0S44 9 46 0H53M17 12H23C32 12 23 30 32 30C39 30 32 18 41 18H48"
            stroke="#ffcc4a"
            strokeWidth="2.8"
          />
          <path d="M52-20h.1M55 19h.1" stroke="#ffcc4a" strokeWidth="21" />
          <path d="M52-20h.1M55 19h.1" stroke="#123752" strokeWidth="16" />
          <circle cx="55" r="4.4" fill="#86d8fa" stroke="none" />
        </g>
        <use xlinkHref="#we-c-side" transform="scale(-1 1)" />
        <path
          d="M-13-25V25M-6-25V25M0-25V25M6-25V25M13-25V25M-23-6H23M-24 0H24M-23 6H23"
          strokeWidth="3.2"
        />
        <path
          d="M-19-13L-13-19H16L19-16V16L16 19H-16L-19 16Z"
          stroke="#d1efff"
          fill="#071d36"
        />
        <rect
          x="-12"
          y="-12"
          width="24"
          height="24"
          rx="2"
          fill="#16496e"
          strokeWidth="1.5"
        />
        <g data-part="active" stroke="#ffcc42">
          <path d="M52-20h.1M55 19h.1M-52-20h.1M-55 19h.1" strokeWidth="10" />
          <path d="M-7 7V-4L-4-7H7V7Z" fill="#ffcc42" />
        </g>
      </g>
      <g data-part="touch" opacity="0">
        <use xlinkHref="#we-hit" />
        <circle data-part="wave" r="20" stroke="#ffdf85" strokeWidth="2" />
      </g>
    </g>
    <g data-part="wires">
      <path
        data-part="rails"
        stroke="#4686ad"
        strokeDasharray="14 6 2 6"
        strokeWidth="1.35"
        opacity=".54"
      />
      <path
        data-part="echo"
        strokeWidth="1.75"
        opacity=".63"
        stroke="#50baf6"
      />
      <path
        data-part="echo2"
        strokeWidth="1.75"
        opacity=".63"
        stroke="#50baf6"
      />
      <path data-part="baseline" stroke="#5283a5" strokeWidth="2.3" />
      <path
        data-part="trace"
        strokeDasharray="1 1"
        stroke="#ffcc43"
        strokeWidth="3.3"
      />
    </g>
    <g data-part="model">
      <use xlinkHref="#we-guides" opacity=".33" />
      <use
        xlinkHref="#we-replica"
        fill="url(#we-shade)"
        strokeWidth="1.7"
        opacity=".61"
      />
      <g data-part="mesh" clipPath="url(#we-surface)">
        <path
          data-part="facets"
          fill="#60c1f4"
          fillOpacity=".21"
          stroke="none"
        />
        <path data-part="palmMesh" stroke="#529dcc" strokeWidth="1.35" />
        <path data-part="net" stroke="#73bbde" strokeWidth="1.35" />
      </g>
      <g
        data-part="paths"
        stroke="#8ac7e9"
        strokeWidth="2.2"
        strokeDasharray="1 9"
        opacity=".5"
      >
        <path data-part="flight" />
      </g>
      <g data-part="links">
        <path data-part="bones" strokeWidth="4.2" stroke="#9adcff" />
        <path data-part="pinch" strokeWidth="4.4" stroke="#ffc941" />
        <path data-part="joints" strokeWidth="3.4" stroke="#8cd9ff" />
        <g strokeWidth="2.8" fill="#102c49" stroke="#a1e1ff">
          <circle data-part="dot00" r="7.4" />
          <circle data-part="dot01" r="6.6" />
          <circle data-part="dot02" r="6.6" />
          <use data-part="dot03" xlinkHref="#we-dot" />
          <circle data-part="dot10" r="7.4" />
          <circle data-part="dot11" r="6.6" />
          <circle data-part="dot12" r="6.6" />
          <use data-part="dot13" xlinkHref="#we-dot" />
          <circle data-part="dot20" r="7.4" />
          <circle data-part="dot21" r="6.6" />
          <circle data-part="dot22" r="6.6" />
          <use data-part="dot23" xlinkHref="#we-dot" />
          <circle data-part="dot30" r="7.4" />
          <circle data-part="dot31" r="6.6" />
          <circle data-part="dot32" r="6.6" />
          <use data-part="dot33" xlinkHref="#we-dot" />
          <circle data-part="dot40" r="7.4" />
          <circle data-part="dot41" r="6.6" />
          <circle data-part="dot42" r="6.6" />
          <use data-part="dot43" xlinkHref="#we-dot" />
          <circle r="13" stroke="#ffcf58" />
          <circle r="6" fill="#ffcf58" stroke="none" />
        </g>
      </g>
    </g>
    <g data-part="recognized" opacity="0">
      <use xlinkHref="#we-hit" />
      <circle data-part="ripple" r="20" stroke="#ffdd74" strokeWidth="2.4" />
    </g>
    <g data-part="timer" strokeWidth="3.8">
      <path d="M-104 0H104" stroke="#36516a" />
      <line data-part="elapsed" x1="-104" x2="-104" stroke="#ffcb05" />
      <circle data-part="marker" r="5" fill="#ffcb05" stroke="none" />
    </g>
  </svg>
);
