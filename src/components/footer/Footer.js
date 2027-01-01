import VisitorMap from "./VisitorMap";
import React from "react";
import StyleContext from "../../contexts/StyleContext";

// Desktop margin on each side, as a percentage of viewport width.
const SIDE_PERCENT = 12;
// Dark-mode artwork opacity. Try 0.6 for a softer drawing or 0.8 for more contrast.
const ART_STRENGTH = 0.7;

const css = `
#root > .route-shell > div:first-child {
  --ink: #f7fafc;
  --edge: #e3eff6;
  --shade: #edf5f9;
  --nav: #f0f6fa;
  --grid: rgba(42,88,127,.046);
  --dot: rgba(42,88,127,.13);
  --ruling: #97b3c6;
  --fillet: #b29452;
  --blue: #336581;
  --paper: #ebf4f9;
  --gold: #a57315;
  --art: 0.51;
  --pitch: clamp(31px,3.125vw,64px);
  --double: calc(var(--pitch) * 2);
  --head: calc(clamp(50px,4.5vw,74px) + 28px);
  --margin: min(${SIDE_PERCENT}vw,26vh,260px);
  --intro-gap: clamp(18px,3.1vh,52px);
  --reading: calc(100% - var(--margin) * 2);
  isolation: isolate;
  position: relative;
  min-height: 100vh;
  background: var(--ink);
}
#root > .route-shell > div:first-child.dark-mode {
  --ink: #0b1929;
  --edge: #142f49;
  --shade: #112940;
  --nav: #102236;
  --grid: rgba(134,186,222,.066);
  --dot: rgba(153,203,241,.18);
  --ruling: #4b7793;
  --fillet: #f5c65d;
  --blue: #9adcff;
  --paper: #162f46;
  --gold: #ffcc42;
  --art: ${ART_STRENGTH};
}
#root > .route-shell > div:first-child::before {
  content: "";
  pointer-events: none;
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: -2;
  background:
    linear-gradient(90deg,transparent 5%,var(--ink) 42%,var(--ink) 58%,transparent 95%),
    radial-gradient(circle,var(--dot) 1px,transparent 1.45px) .5px .5px / var(--double) var(--double),
    linear-gradient(var(--grid) 1px,transparent 1px) 0 0 / var(--pitch) var(--pitch),
    linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0 / var(--pitch) var(--pitch),
    radial-gradient(ellipse 37% 62% at 0 64%,var(--edge),transparent),
    radial-gradient(ellipse 38% 64% at 100% 33%,var(--edge),transparent),
    linear-gradient(110deg,var(--shade),var(--ink) 50%,var(--shade));
}
#root .dark-mode .dark-mode:not(.certificate-card):not(.certificate-tag) {
  background-color: transparent;
}
#root .headroom .header {background:var(--nav)!important}
#root .header > .menu {background:transparent!important}
#root .header::after {
  content:"";
  position:absolute;
  bottom:0; left:0; right:0; height:1px;
  background:linear-gradient(90deg,var(--fillet),var(--ruling) 28%,var(--ruling) 72%,var(--fillet));
  opacity:.9;
}
@media(min-width:768px) {
  #root .headroom--unfixed .header {background:transparent!important}
  #root .header {min-height:var(--head);padding:14px 3vw; font-size:clamp(12px,1.25vw,19px)}
  #root .header .logo-title {font-size:clamp(14px,1.8vw,30px)}
  #root .header .logo img {height:clamp(46px,4.5vw,74px)!important}
  #root .header .menu > li > a {padding:12px .91vw}
}

/* Each column fits three full drawings, independent of the page length. */
.jz-sheets {
  position:fixed; z-index:-1; pointer-events:none;
  left:0; right:0; top:var(--head); bottom:0;
  display:flex; justify-content:space-between; color:var(--blue);
  opacity:var(--art);
}
.jz-strip {
  width:var(--margin); position:relative; box-sizing:border-box;
  display:grid; grid-template-rows:repeat(3,minmax(0,1fr));
  padding:1.5vh 1.12vw 1.5vh 1.55vw;
}
.jz-strip:last-child {padding:1.5vh 1.55vw 1.5vh 1.12vw}
.jz-strip::before {
  content:""; position:absolute; left:.8vw; top:0; bottom:0;
  width:7px;
  background:
    linear-gradient(currentColor,currentColor) 0 0 / 1px 100% no-repeat,
    repeating-linear-gradient(currentColor 0 1px,transparent 1px 36px),
    repeating-linear-gradient(currentColor 0 1px,transparent 1px 9px) 0 0 / 3px 100% no-repeat;
  opacity:.25;
}
.jz-strip:last-child::before {left:auto;right:.8vw;transform:scaleX(-1)}
.jz-plate {position:relative; min-height:0;display:flex;align-items:center}
.jz-plate::before {
  content:"";position:absolute;left:calc(-.75vw - 3px);top:50%;
  width:5px;height:5px;margin-top:-3.5px;
  border:1px solid var(--gold);border-radius:50%;background:var(--paper);
}
.jz-strip:last-child .jz-plate::before {left:auto;right:calc(-.75vw - 3px)}
.jz-plate svg {width:100%;height:95%;display:block;overflow:visible}
@media(min-width:901px) and (max-width:1110px) {
  #root .greeting-main {align-items:start}
  #root .greeting-text-p {font-size:17px}
  #root .greeting-text {margin-top:14px}
}
@media(min-width:768px) and (max-width:890px) {
  #root .header {padding:14px 1.8vw;font-size:11px}
  #root .header .menu > li > a {padding:12px .72vw}
  #root .header .logo-title {font-size:1.72vw}
}
#root .greet-main {width:100%; padding:var(--intro-gap) 0 20px; margin:0}
#root .greeting-main {margin:auto}
#root .video-background {max-width:none; margin:0 auto clamp(70px,12vh,170px)}
#root .video-background__video {
  /* Fit the entire 16:9 frame and leave space for its caption on laptops. */
  --fit-width: calc((100vh - var(--head) - var(--intro-gap) - 57px) * 16 / 9);
  width:min(var(--reading),max(112vh,var(--fit-width)),1600px);
  height:auto; aspect-ratio:16/9;
  object-fit:contain; border-radius:6px; box-shadow:0 0 0 1px var(--ruling);
}
#root .video-caption {
  font-size:clamp(14px,1.12vw,18px);
  margin:14px 0 0; line-height:1.5; max-width:var(--reading);
}
#root .dark-mode .video-caption {color:#c3d2dd!important}
@media(min-width:901px) {
  #root .main, #root .research-detail-page #skills.main,
  #root .education-section, #root .greeting-main,
  #root .courses-teaching-section {width:var(--reading);box-sizing:border-box}
  #root .publications-main {max-width:1100px}
  #root .greeting-main {
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,2.6vw,42px)
  }
  #root .greeting-profile-links {display:flex;flex-wrap:wrap;gap:0;margin:-7px;width:calc(100% + 14px)}
  #root .greeting-profile-links .greeting-cta {margin:7px;padding:12px clamp(12px,1.15vw,22px)}
  #root .greeting-image-div {min-width:0}
  #root .greeting-text {font-size:clamp(26px,2.55vw,48px)}
  .jz-sheets.jz-expanded {top:0}
  #root .contact-image-div img {max-width:calc(100% - 1.5rem)}
  #root .contact-detail-email {font-size:clamp(20px,1.8vw,32px)}
}
#root .contact-header {min-width:0;overflow-wrap:anywhere}
#root .research-project-list {display:grid;grid-template-columns:minmax(0,1fr)}
@media(min-width:901px) and (prefers-reduced-motion:no-preference) {
  .jz-sheets {transition:top .2s ease-in-out}
}
@media(min-width:769px) {
  #root .research-project-video, #root .research-project-image {aspect-ratio:2963/1924;object-fit:cover}
  #root #liquid-metal-actuators .research-project-video {object-position:90% center}
  #root .research-project {grid-template-columns:35% minmax(0,1fr);gap:calc(3vw - 1%)}
}
@media(max-width:900px) {
  /* Keep the two side columns on tablets. */
  #root > .route-shell > div:first-child {
    --margin: clamp(30px,10vw,90px);
    --reading: calc(100% - 2 * var(--margin));
  }
  .jz-sheets.jz-expanded {top:0}
  .jz-strip, .jz-strip:last-child {
    grid-template-columns:minmax(0,1fr);
    padding:1vh .95vw;
  }
  .jz-strip::before,.jz-plate::before {display:none}
  .jz-plate svg {height:auto;max-height:95%}
  #root .greet-main {padding:16px 0 0}
  #root .main, #root .research-detail-page #skills.main,
  #root .education-section, #root .courses-teaching-section,
  #root .greeting-main, #root .video-background__video {
    width:var(--reading);
    box-sizing:border-box;
    padding-inline:0;
    margin-inline:auto;
    min-width:0;
  }
  #root .main, #root .education-section, #root .courses-teaching-section {
    overflow-wrap:anywhere;
  }
  #root .research-detail-page #skills.main {padding-top:1.5rem}
  #root main.main,#root .courses-teaching-section {padding-top:1.5rem}
  #root .video-caption {font-size:14px}
}
@media(max-width:767px) {
  /* The drawings share one row under the header and scroll with the page. */
  #root > .route-shell > div:first-child {
    --head:76px;
    --margin:5%;
    --reading:90%;
    --band:clamp(54px,16vw,102px);
  }
  #root .headroom-wrapper {margin-bottom:var(--band)}
  .jz-sheets, .jz-sheets.jz-expanded {
    position:absolute;
    top:var(--head);
    bottom:auto;
    left:var(--margin);
    right:var(--margin);
    height:var(--band);
  }
  .jz-strip, .jz-strip:last-child {
    width:50%;
    padding:0;
    grid-template: minmax(0,1fr) / repeat(3,minmax(0,1fr));
  }
  .jz-plate {justify-content:center;min-width:0}
  .jz-plate svg {width:87%;height:80%}
  #root .greet-main {padding-top:2px}
}
@media(max-width:560px) {
  .jz-sheets {opacity:calc(var(--art) + .1)}
  .jz-plate svg, .jz-plate g#jzRobot {stroke-width:2.7}
  .jz-plate svg [stroke-width] {stroke-width:1.8}
  .jz-plate g#jzHand {stroke-width:7}
  #root .video-caption {font-size:13px}
  #root .contact-page-wrapper {padding-top:0}
  #root #contact.main {margin-top:1.25rem}
  #root #achievements .achievement-heading {font-size:clamp(21px,6.4vw,30px)}
}

/* Keep the theme option in the page footer, outside the decorative drawings. */
.jz-theme-footer {
  display: flex;
  justify-content: center;
  padding: 12px 0 max(20px, env(safe-area-inset-bottom, 0px));
}
.jz-theme-button {
  appearance: none;
  background: transparent;
  border: 0;
  padding: 10px 14px;
  min-height: 44px;
  color: #3a5670;
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
  cursor: pointer;
}
.dark-mode .jz-theme-button {color: #adc5db}
.jz-theme-button:hover {color: #00274c}
.dark-mode .jz-theme-button:hover {color: var(--gold)}
.jz-theme-button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 4px;
}
@media print {
  .jz-theme-footer,.jz-sheets,#root > .route-shell > div:first-child::before,#root .header::after {display:none}
  #root .headroom-wrapper {margin-bottom:0}
  #root > .route-shell > div:first-child {--margin:0px}
}
`;

// Liquid-metal actuator study, inspired by the opening video.
const actuator = (
  <g>
    <g strokeWidth=".93" opacity=".68">
      <path strokeDasharray="14 4 2 4" d="M110 3V182M14 92H205" />
      <path d="M51 54H15M51 130H15M21 54V130M52 50V20M168 50V20M52 26H168" />
      <path
        stroke="none"
        fill="var(--gold)"
        d="M21 54l-2.4 9h4.8ZM21 130l-2.4-9h4.8ZM52 26l9-2.4V28.4ZM168 26l-9-2.4V28.4Z"
      />
      <path d="M160 71L188 43H211M48 112L32 127V151H10M151 130L179 158H207" />
    </g>
    <g fill="var(--paper)">
      <path d="M99 173V151Q99 137 80 136H140Q121 137 121 151V173Q110 179 99 173Z" />
      <path d="M52 124V130C52 145 168 145 168 130V124Z" />
      <ellipse cx="110" cy="124" rx="58" ry="11" />
      <path
        d="M54 57Q38 91 54 124C54 137 166 137 166 124Q182 91 166 57Z"
        strokeWidth="2.2"
      />
    </g>
    <g strokeWidth="1.08" opacity=".82">
      <path d="M49 122C50 107 170 107 171 122" strokeDasharray="5 4" />
      <path d="M52 91C52 103 168 103 168 91" opacity=".63" />
      <path d="M61 63Q46 98 61 128M78 68Q69 97 78 132M145 68Q154 96 145 131M160 63Q174 92 160 128" />
      <path d="M86 76Q81 93 86 119M91 77Q88 89 91 110M151 79Q155 93 151 108" />
      <path d="M110 65V133" strokeDasharray="10 4 2 4" />
    </g>
    <g stroke="var(--gold)" strokeWidth="1.74">
      <path d="M66 72Q60 85 62 104M64 111L66 117M156 82Q160 95 155 115" />
      <path d="M56 125C61 136 159 136 164 125M106 146V171M117 146V171" />
    </g>
    <path d="M52 53V59C52 74 168 74 168 59V53Z" fill="var(--paper)" />
    <ellipse cx="110" cy="53" rx="58" ry="11.5" fill="var(--paper)" />
    <ellipse
      cx="110"
      cy="53"
      rx="50"
      ry="8.5"
      strokeWidth=".96"
      opacity=".84"
    />
    <path
      d="M99 11V34Q99 46 79 50C70 58 150 58 141 50Q121 46 121 34V11Z"
      fill="var(--paper)"
    />
    <ellipse cx="110" cy="11" rx="11" ry="3.3" fill="var(--paper)" />
    <path
      d="M105 18V35Q105 46 97 49M117 18V35Q117 46 123 49M56 59C62 69 158 69 164 59"
      stroke="var(--gold)"
      strokeWidth="1.65"
    />
    <path
      d="M94 144C99 148 121 148 126 144M99 164Q110 169 121 164M99 20Q110 25 121 20"
      strokeWidth="1.04"
    />
    <g strokeWidth=".9" opacity=".67">
      <path
        d="M44 59Q22 92 44 125M176 59Q198 92 176 125"
        strokeDasharray="4 4"
      />
      <path d="M45 146V162M175 146V162M45 156H99M121 156H175" />
      <path
        d="M45 156l8-2.4v4.8ZM175 156l-8-2.4v4.8Z"
        fill="var(--gold)"
        stroke="none"
      />
    </g>
    <g fill="var(--gold)" stroke="none">
      <circle cx="160" cy="71" r="2.7" />
      <circle cx="48" cy="112" r="2.5" />
      <circle cx="151" cy="130" r="2.5" />
    </g>
  </g>
);

const arm = (
  <g>
    <g opacity=".66" strokeWidth=".82">
      <path d="M158.84 79H207M158.84 130.66H207M202 79V130.66" />
      <path
        fill="var(--gold)"
        stroke="none"
        d="M202 79l-2.2 7h4.4ZM202 130.66l-2.2-7h4.4Z"
      />
      <path d="M73.3 125V14H33M73.3 14H115" opacity=".6" />
    </g>
    <g
      id="jzRobot"
      transform="translate(219 0) scale(-.94 .94)"
      strokeWidth="1.95"
      strokeLinejoin="round"
    >
      <defs>
        <g id="jzJoint">
          <circle r="18" fill="var(--paper)" />
          <circle r="15" strokeDasharray="1 4" />
          <circle r="12" />
          <circle r="10" stroke="var(--gold)" strokeDasharray="25 6" />
          <path d="M-7 0l4-6h6l4 6-4 6h-6ZM-3 0H3M0-3V3" />
        </g>
      </defs>
      <g opacity=".46" strokeWidth=".9">
        <path
          d="M155 194V25M14 139H222M64 34V194M4 59H224M185 17V183"
          strokeDasharray="11 5 1 5"
        />
        <path d="M9 184H224M96 139A59 59 0 0 1 155 80M34 139H174M64 165V78" />
        <path
          d="M86 139A69 69 0 0 1 155 70"
          strokeWidth="5"
          strokeDasharray=".5 3"
        />
        <circle cx="64" cy="139" r="16" strokeDasharray="28 5" />
      </g>
      <path d="M106 139A49 49 0 0 1 140 92M64 94V131" stroke="var(--gold)" />
      <path
        fill="var(--paper)"
        d="M122 184V179L127 176H134L141 166H136V153H173V166H169L176 176H183L188 179V184Z"
      />
      <path d="M122 179H188M134 176H176M141 166H169M136 158H173M169 144C225 136 222 71 185 43Q130 2 106 21" />
      <g transform="translate(155 139) rotate(-68)">
        <path
          fill="var(--paper)"
          d="M0-10L9-19H24L29-16H59L85-11V11L59 16H29L24 19H9L0 10Z"
        />
        <path d="M20-9L25-12H55L66-8V8L55 12H25L20 9ZM27-7H54M27 7H52M35-16V-22H57V-16" />
        <path stroke="var(--gold)" d="M32 3L35-3M37 3L40-3M42 3L45-3" />
      </g>
      <use href="#jzJoint" transform="translate(155 139) scale(1.12)" />
      <g transform="translate(187 59) rotate(-160)">
        <path
          fill="var(--paper)"
          d="M0-14H32L43-11H63L91-8H108V8H91L63 11H43L32 14H0Z"
        />
        <path d="M20-8V8M24-8V8M28-8V8M32-7V7M42-11V11M61-11V11M65-7L84-5V5L65 7ZM95-9V9" />
        <path stroke="var(--gold)" d="M50-11V11H55V-11ZM92-8V8" />
      </g>
      <use href="#jzJoint" transform="translate(187 59)" />
      <path fill="var(--paper)" d="M89 27L72 40V52H56V31L77 14Z" />
      <use href="#jzJoint" transform="translate(82 21) scale(.66)" />
      <use href="#jzJoint" transform="translate(64 34) scale(.5)" />
      <path
        fill="var(--paper)"
        d="M53 45H75V50H53ZM46 56L49 53H79L82 56V62H46ZM54 62L47 68V84H52V71L57 67H71L76 71V84H81V68L74 62Z"
      />
      <path d="M56 41V45M72 41V45M50 50V53M73 50V53" />
      <path d="M52 57H76M57 55V59M71 55V59" />
    </g>
    <g transform="translate(158.84 76)" stroke="var(--gold)" strokeWidth="1.95">
      <path
        d="M-11.2-6.4L0-12.8L11.2-6.4V6.4L0 12.8L-11.2 6.4ZM-11.2-6.4L0 0L11.2-6.4M0 0V12.8"
        fill="var(--paper)"
      />
      <path
        d="M-11.2-6.4L0 0L11.2-6.4L0-12.8Z"
        fill="var(--gold)"
        opacity=".4"
      />
    </g>
  </g>
);

// Exploded view of the sensor band and electronics.
const cuff = (
  <g>
    <g strokeWidth=".9" opacity=".76">
      <path d="M58 34L9 22M37 74.5L9 67.5M15 23.47V69M160 30L198 39.5V91" />
      <path
        fill="var(--gold)"
        stroke="none"
        d="M15 23.47l-2 8h4ZM15 69l-2-8h4Z"
      />
      <path d="M166 137L193 167H211" />
      <circle cx="166" cy="137" r="2" fill="var(--gold)" stroke="none" />
    </g>
    <g>
      <defs>
        <g id="cuPad">
          <rect x="-6" y="-7" width="12" height="14" rx="3" />
          <circle r="3.5" stroke="var(--gold)" />
          <path d="M-2 0H2M0-2V2" />
        </g>
        <path
          id="cuSide"
          d="M-57-36C-45-45-40-50-25-50H25C58-50 74-27 74 0C74 16 69 27 57 36"
        />
      </defs>
      <g transform="matrix(1 .25 0 1 87 122)">
        <g strokeWidth=".8" opacity=".55">
          <path
            d="M-81 0H85M0 54V-53M-15 11.6L106-82M-8 0H8M0-8V8"
            strokeDasharray="11 3 1 3"
          />
          <path d="M-5 0H5M0-5V5M41-35.5H51M46-40.5V-30.5" />
        </g>
        <path
          fill="var(--paper)"
          d="M-51-31L-5-66.5C-16-58-20-49-20-35.5C-20-8 7 7.5 46 7.5C66 7.5 86 3.5 97-4.5L51 31C40 39 20 43 0 43C-39 43-66 27.5-66 0C-66-13.5-62-23-51-31Z"
        />
        <g strokeWidth="1">
          <path
            d="M-45-35Q-62-16-57 2C-48 32 1 42 60 21M-28-46C-44-10-21 26 69 13"
            opacity=".6"
          />
          <g transform="matrix(1 .09 -.94 .71 14 22)">
            <use x="-17" href="#cuPad" />
            <use x="0" href="#cuPad" />
            <use x="17" href="#cuPad" />
          </g>
          <path
            d="M-61-17L-53-7L-33-22M-57-2L-33-20M-51 5L-27-13M-43 10L-22-6"
            opacity=".72"
          />
        </g>
        <path
          fill="var(--paper)"
          d="M-57-36L-11-71.5C1-80.5 6-85.5 21-85.5H71C104-85.5 120-62.5 120-35.5C120-19.5 115-8.5 103 .5L57 36C69 27 74 16 74 0C74-27 58-50 25-50H-25C-40-50-45-45-57-36Z"
        />
        <g strokeWidth=".9">
          <use href="#cuSide" transform="translate(5 -3.85)" />
          <use href="#cuSide" transform="translate(41 -31.65)" />
          <path d="M63-34L107-68M65-31L110-66M72 16L117-19M69 21L115-14" />
          <path d="M70-21L83-31Q91-36 92-31L94-18Q95-12 89-7L74 5M116-55L103-45Q98-41 99-36L101-23Q102-17 108-22L119-30" />
          <path
            d="M69-11L78-18M72-6L79-12M108-42L117-49M109-35L119-43"
            stroke="var(--gold)"
          />
        </g>
        <path
          fill="var(--paper)"
          fillRule="evenodd"
          d="M-25-50H25C58-50 74-27 74 0C74 16 69 27 57 36C45 45 23 50 0 50C-44 50-74 32-74 0C-74-16-69-27-57-36C-45-45-40-50-25-50ZM-25-43H25C53-43 66-23 66 0C66 14 62 23 51 31C40 39 20 43 0 43C-39 43-66 27.5-66 0C-66-13.5-62-23-51-31C-40-39-37-43-25-43Z"
        />
        <path
          strokeWidth=".85"
          d="M-70 0C-70 30-42 46.5 0 46.5C23 46.5 43 42 53 34M-55-33Q-39-47-25-46.5H25C54-46.5 70-26 70 0"
          opacity=".7"
        />
        <path
          stroke="var(--gold)"
          d="M-50-37L-47-34M-45-40L-42-37M-40-43L-37-40M43-43L40-40M48-40L45-37M53-37L50-34"
        />
        <g fill="var(--paper)">
          <path d="M-29-49V-54L14-87H75V-81L32-49Z" />
          <path d="M-29-54H32L75-87M32-54V-49" />
          <path d="M-22-57H28L62-83H12Z" />
          <g
            transform="matrix(1 0 -1.3 1 20 -70)"
            strokeWidth="1"
            stroke="var(--gold)"
          >
            <path d="M-13-6H13V6H-13ZM-8-3V3M-3-3V3M3-3V3M8-3V3" />
          </g>
        </g>
      </g>
      <g opacity=".67" strokeWidth=".93" strokeDasharray="4 3">
        <path d="M64 35V58M115 48V71M154 27V51M104 18V42M110 8V79" />
      </g>
      <g transform="matrix(1 .25 0 1 58 34)">
        <path
          fill="var(--paper)"
          d="M0 0V6L4 8H56L63 5L102-25V-32L99-34H46L39-30Z"
        />
        <path d="M0 0L4 2H56L63-1L102-31M56 2V8M63-1V5" />
        <path strokeWidth=".86" d="M6 5H26M83-13L98-25M67 0L77-8" />
        <g transform="matrix(1 0 -1.3 1 50 -16)">
          <path
            stroke="var(--gold)"
            d="M-30 5H-21L-18 2H-12M-29-3H-21L-18-6H-11M12 4H20L22 6H28M10-6H18L22-2H29"
          />
          <path d="M-13-10H13V9H-13ZM-9-7H9V6H-9Z" />
          <path
            strokeWidth=".84"
            d="M-9-14V-10M-4-14V-10M1-14V-10M6-14V-10M-9 9V14M-4 9V14M1 9V14M6 9V14M-18-3H-13M-18 3H-13M13 0H18M13 6H18"
          />
          <g strokeWidth=".93">
            <circle cx="-23" cy="-10" r="2.1" />
            <circle cx="22" cy="-10" r="2.1" />
            <circle cx="-23" cy="11" r="2.1" />
            <circle cx="22" cy="11" r="2.1" />
          </g>
        </g>
      </g>
    </g>
  </g>
);

const lens = (
  <g>
    <g strokeWidth=".9" opacity=".73">
      <path
        d="M130 57.2L118 36.4M13.42 115.29L5.42 101.43M7.42 104.89L120 39.89"
        opacity=".86"
      />
      <path
        fill="var(--gold)"
        stroke="none"
        d="M7.42 104.89l8.6-2.6-2.2-3.6ZM120 39.89l-8.6 2.6 2.2 3.6Z"
      />
      <path d="M165 124L88 168.45H58" />
      <circle cx="165" cy="124" r="2.2" fill="var(--gold)" stroke="none" />
    </g>
    <g>
      <defs>
        <g id="lcbolt" strokeWidth="1.45">
          <circle r="3.2" />
          <path d="M-1.35 0h2.7" />
        </g>
        <g id="lcgrip" strokeWidth=".94">
          <path d="M0 0h11m-11 4h11m-11 4h11m-11 4h11" />
        </g>
      </defs>
      <g transform="translate(142 78)" strokeLinejoin="round">
        <g fill="var(--paper)">
          <path d="M-26-44l3-2 42-24 44 33 5 6v51l-3 2-42 24-46-33-3-5Z" />
          <path d="M21-13l5 6v51l-3 2-46-33-3-5v-52l3-2Z" />
          <path d="M21-13l42-24 5 6L26-7Z" />
        </g>
        <path strokeWidth=".95" d="M13-66.57l44 33 5 6v51M26 44l42-24" />
        <g transform="matrix(.668 .478 .744 -.429 0 -29.1)">
          <path d="M-31 7H27V44H-31Z" strokeWidth="1.5" />
          <path
            d="M-24 13H20M-24 19H20M-24 25H20M-24 31H20M-24 37H20"
            strokeWidth="2.1"
          />
        </g>
        <g transform="matrix(.744 -.429 0 .766 26 18.6)">
          <path d="M5-28H45V29H5Z" />
          <use href="#lcbolt" x="11" y="-22" />
          <use href="#lcbolt" x="39" y="-22" />
          <use href="#lcbolt" x="11" y="23" />
          <use href="#lcbolt" x="39" y="23" />
          <path d="M10-15H40V14H10Z" />
          <path d="M15-10H35M15-5H35M15 0H35M15 5H25" />
          <circle
            cx="33"
            cy="8"
            r="2.3"
            stroke="var(--gold)"
            strokeWidth="2.5"
          />
        </g>
        <g transform="matrix(.668 .478 0 .766 0 0)">
          <path d="M-34-32H30L34-28V30H-30L-34 26Z" />
          <use href="#lcbolt" x="-28" y="-26" />
          <use href="#lcbolt" x="28" y="-26" />
          <use href="#lcbolt" x="-28" y="24" />
          <use href="#lcbolt" x="28" y="24" />
        </g>
        <g transform="rotate(-30)">
          <path fill="var(--paper)" d="M0-24A12.3 24 0 0 1 0 24H-7V-24Z" />
          <ellipse cx="-7" rx="12.3" ry="24" fill="var(--paper)" />
          <ellipse cx="-7" rx="10" ry="19.5" />
          <ellipse cx="-7" rx="8.3" ry="16.3" stroke="var(--gold)" />
          <path d="M-13-8h12V8h-12ZM-11-5.5h8v11h-8Z" />
          <g strokeWidth=".85" opacity=".7">
            <path d="M-7 0H-130M-7-20H-130M-7 20H-130" />
          </g>
          <g transform="translate(5)">
            <g fill="var(--paper)">
              <path d="M-36-23A11.8 23 0 0 1-36 23H-48V-23Z" />
              <path d="M-40-23A11.8 23 0 0 1-40 23M-44-23A11.8 23 0 0 1-44 23" />
              <path d="M-45-27A13.8 27 0 0 1-45 27H-62V-27Z" />
              <path
                d="M-49-27A13.8 27 0 0 1-49 27"
                stroke="var(--gold)"
                strokeWidth="2"
              />
              <path d="M-54-30A15.4 30 0 0 1-54 30H-67V-30Z" />
              <g strokeWidth=".94">
                <path d="M-62-29h11M-60-27h11M-57-24h11M-56-21h11M-55-18h11M-54-15h11" />
                <use href="#lcgrip" x="-53" y="-12" />
                <use href="#lcgrip" x="-53" y="4" />
                <path d="M-55 19h11M-57 22h11M-59 25h11M-61 28h11" />
              </g>
              <ellipse cx="-67" rx="15.4" ry="30" />
              <ellipse cx="-67" rx="13.5" ry="26.4" />
              <ellipse cx="-67" rx="11.2" ry="22" />
              <path d="M-67-22A9 22 0 0 1-67 22A11.25 22 0 0 1-67-22Z" />
              <ellipse cx="-69" rx="8" ry="18" />
            </g>
            <path d="M-70-14Q-78-4-73 10M-67-12Q-64-8-64 0" strokeWidth="1" />
            <path d="M-67 0H-81m12-4v8" strokeWidth=".85" />
          </g>
          <g fill="var(--paper)">
            <path d="M-96-22A11.3 22 0 0 1-96 22A11.3 22 0 0 1-96-22Z" />
            <ellipse cx="-96" rx="8" ry="22" />
            <path
              d="M-95-16Q-89-5-92 10M-98-11Q-102-4-100 7"
              strokeWidth="1.2"
              stroke="var(--gold)"
            />
          </g>
          <g fill="var(--paper)">
            <path
              fillRule="evenodd"
              d="M-130-32H-125A16.4 32 0 0 1-125 32H-130A16.4 32 0 0 1-130-32ZM-130-25A12.8 25 0 1 0-130 25A12.8 25 0 1 0-130-25Z"
            />
          </g>
          <path d="M-130-32A16.4 32 0 0 1-130 32M-130-25A12.8 25 0 0 0-130 25" />
          <ellipse cx="-130" rx="14.7" ry="28.6" />
          <path d="M-130-25A10 25 0 0 0-130 25M-144-16l3 3M-144 16l3-3" />
          <path
            strokeWidth=".84"
            opacity=".75"
            d="M-96-27v54M-96 0H-155M-130-38v76"
          />
        </g>
      </g>
    </g>
  </g>
);

const hand = (
  <g>
    <g strokeWidth=".9" opacity=".62">
      <path d="M15 75.8H208M55 29V160M120 9V181" strokeDasharray="16 4 1.5 4" />
      <path d="M57 152A82 82 0 1 1 184 151M96 176H159M10 76H75M55 56V96" />
      <circle cx="55" cy="76" r="15" />
      <circle cx="55" cy="76" r="21" strokeWidth="1.5" strokeDasharray="1 5" />
      <path
        stroke="var(--gold)"
        d="M120 159L178 42M120 159L99 31M106 71A89 89 0 0 1 159.4 79.3"
      />
      <path d="M171 49L196 49M114 10H196M192 10V49" />
      <path
        d="M192 10l-2 7h4ZM192 49l-2-7h4Z"
        fill="var(--gold)"
        stroke="none"
      />
    </g>
    <g id="jzHand" transform="translate(120 164) scale(.28)" strokeWidth="6.6">
      <path
        fill="var(--paper)"
        d="M-71 28Q-57-82-107-114C-153-154-185-134-228-226L-245-287Q-249-314-227-314Q-205-315-201-286C-195-230-163-222-140-201Q-100-174-100-292Q-142-411-212-336Q-222-304-244-317Q-262-332-229-373C-173-448-87-379-60-328Q-47-305-48-341L-38-547Q-22-588-1-550L5-326Q6-303 12-327L63-516Q84-549 98-511L60-309Q53-282 69-297L155-423Q186-445 182-409L103-273C79-236 100-167 76-123Q60-77 73 28Z"
      />
      <path
        opacity=".42"
        strokeWidth="3.1"
        d="M-109-133L86-285L-43-207L35-316L-74-270L-22-327L58-270L-78-122L-89-253L68-97L-55-14L-85-245L10-277L60-134L-73-160L26-40L82-188L-42-244L-78-122M-41-421L6-451L-38-473L-3-501L-37-524M34-404L84-433L51-458L94-479M101-337L156-354L133-391"
      />
      <path
        d="M0 0L-78-122L-80-310L-22-327L35-316L86-285L0 0L-22-327M0 0L35-316"
        strokeWidth="4.8"
      />
      <g stroke="var(--gold)">
        <polyline
          points="-78,-122 -160,-179 -206,-237 -224,-293"
          strokeWidth="5.2"
        />
        <circle transform="translate(-78,-122)" r="8" fill="var(--paper)" />
        <circle transform="translate(-160,-179)" r="8" fill="var(--paper)" />
        <circle transform="translate(-206,-237)" r="8" fill="var(--paper)" />
        <circle transform="translate(-224,-293)" r="8" fill="var(--paper)" />
      </g>
      <g stroke="var(--gold)">
        <polyline
          points="-80,-310 -145,-379 -208,-373 -235,-333"
          strokeWidth="5.2"
        />
        <circle transform="translate(-80,-310)" r="8" fill="var(--paper)" />
        <circle transform="translate(-145,-379)" r="8" fill="var(--paper)" />
        <circle transform="translate(-208,-373)" r="8" fill="var(--paper)" />
        <circle transform="translate(-235,-333)" r="8" fill="var(--paper)" />
      </g>
      <g stroke="currentColor">
        <polyline
          points="-22,-327 -16,-438 -16,-506 -20,-549"
          strokeWidth="5.2"
        />
        <circle transform="translate(-22,-327)" r="8" fill="var(--paper)" />
        <circle transform="translate(-16,-438)" r="8" fill="var(--paper)" />
        <circle transform="translate(-16,-506)" r="8" fill="var(--paper)" />
        <circle transform="translate(-20,-549)" r="8" fill="var(--paper)" />
      </g>
      <g stroke="currentColor">
        <polyline points="35,-316 62,-411 75,-472 80,-513" strokeWidth="5.2" />
        <circle transform="translate(35,-316)" r="8" fill="var(--paper)" />
        <circle transform="translate(62,-411)" r="8" fill="var(--paper)" />
        <circle transform="translate(75,-472)" r="8" fill="var(--paper)" />
        <circle transform="translate(80,-513)" r="8" fill="var(--paper)" />
      </g>
      <g stroke="currentColor">
        <polyline
          points="86,-285 129,-346 153,-385 168,-416"
          strokeWidth="5.2"
        />
        <circle transform="translate(86,-285)" r="8" fill="var(--paper)" />
        <circle transform="translate(129,-346)" r="8" fill="var(--paper)" />
        <circle transform="translate(153,-385)" r="8" fill="var(--paper)" />
        <circle transform="translate(168,-416)" r="8" fill="var(--paper)" />
      </g>
      <path fill="var(--paper)" d="M-74-32Q0-14 74-32L81 32Q0 52-81 32Z" />
      <path
        stroke="var(--gold)"
        d="M-76-21Q0-3 76-21M-80 22Q0 40 80 22M-60 1H60"
      />
      <path fill="var(--paper)" d="M-22-17H22V25H-22Z" />
      <path fill="var(--gold)" stroke="none" d="M-12-7H12V15H-12Z" />
    </g>
    <g transform="translate(55 76)" stroke="var(--gold)" strokeWidth="2">
      <circle r="6" fill="var(--paper)" />
      <circle r="2.2" fill="var(--gold)" />
    </g>
  </g>
);

// Flexible electrode patch with a sensor signal.
const sensorPatch = (
  <g>
    <g opacity=".63" strokeWidth=".98">
      <path d="M5 32H117M26 6V52" strokeDasharray="12 4 2 4" />
      <path d="M11 10H16M11 21H16M11 43H16M11 54H16M15 121V151M103 113V151M15 145H103M88 104L142 158H158" />
      <path d="M184 55H214M203 8V84M186 19H210" opacity=".73" />
      <path
        d="M15 145l9-2.4v4.8ZM103 145l-9-2.4v4.8Z"
        fill="var(--gold)"
        stroke="none"
      />
    </g>
    <g fill="var(--paper)" strokeWidth="2.18">
      <path d="M211 117C192 111 180 101 157 92C132 82 118 74 107 71L85 61Q80 59 74 60L55 62Q50 62 44 66L21 79Q15 83 19 87Q21 89 26 87L13 94C6 98 9 107 16 104L23 101Q13 109 19 112Q22 114 28 111L37 107C31 112 34 118 40 116L59 108Q67 106 74 104Q71 111 63 115L54 120C47 124 51 132 59 130Q73 126 85 117Q99 105 108 111C127 124 142 140 159 151Q172 162 188 172" />
      <path
        d="M26 87L49 75L63 72M23 101L52 85L67 82M37 107L56 95L68 92"
        strokeWidth="1.53"
      />
      <path
        d="M74 104Q82 101 83 95M73 111Q80 108 84 102M88 110Q95 98 101 100M105 96Q108 82 115 78M111 104Q111 93 117 86M144 132Q153 141 174 147M184 117L204 124M192 160L196 151M202 139L207 127"
        strokeWidth="1.18"
        opacity=".86"
      />
    </g>
    <path d="M188 172L191 143L205 148L211 117" strokeWidth="1.18" />
    <g opacity=".78" strokeWidth="1.05">
      <path d="M51 66L53 69M54 77L56 80M55 87L58 91M58 97L60 100M34 77L36 79M32 88L34 92M35 98L37 100M45 107L46 109M63 119L65 122M67 68L80 69M70 76L91 79M73 86L92 85M78 95L93 91M109 86L106 92M119 82L118 85" />
      <path d="M73 65Q79 62 85 66M74 75Q81 73 84 76M77 84Q81 81 85 83M35 92L24 98M31 104L25 108M47 108L41 111" />
    </g>
    <g transform="translate(154 112) rotate(30)">
      <path
        fill="var(--paper)"
        strokeWidth="2"
        d="M-29-16Q-7-20 26-18Q39-17 40-5L39 8Q38 17 27 18Q2 15-30 17Q-40 16-40 6L-40-5Q-39-14-29-16Z"
      />
      <path
        d="M-31-12Q-4-15 29-14Q36-13 36-6L35 8Q35 13 27 14Q2 11-31 13Q-36 13-36 6L-36-5Q-36-11-31-12Z"
        opacity=".64"
        strokeWidth="1"
      />
      <g id="jzPads" stroke="var(--gold)" strokeWidth="1.84">
        <circle cx="27" cy="-6" r="3.65" />
        <circle cx="27" cy="6" r="3.65" />
        <path d="M23-6H21C18-6 20-1 17-1C14-1 16-6 13-6H9M23 6H20C17 6 19 2 16 2S15 6 12 6H9" />
      </g>
      <use href="#jzPads" transform="scale(-1 1)" />
      <path d="M-8-6L-6-8H8V8H-8ZM-5-10V-8M0-10V-8M5-10V-8M-5 8V10M0 8V10M5 8V10" />
      <path d="M-3-3H3V3H-3Z" fill="var(--gold)" stroke="var(--gold)" />
    </g>
    <g>
      <path
        d="M12 32H29L32 30L36 34L40 31L43 36L47 26L51 40L55 17L60 45L64 9L69 49L74 20L78 41L82 28L86 36L90 30L94 33L99 32H108"
        stroke="var(--gold)"
        strokeWidth="2.15"
      />
      <path
        d="M11 32V54H108L151 78V104"
        strokeWidth="1.1"
        strokeDasharray="5 4"
        opacity=".77"
      />
      <g strokeWidth="1.35" transform="translate(0 -5)">
        <path d="M107 37H118M118 37L135 20L156 30L176 37L156 46L135 54ZM135 20L156 46L135 37L156 30L135 54M118 37H135" />
        <path d="M176 37H192M192 37L185 33M192 37L185 41" opacity=".9" />
        <g fill="var(--paper)" strokeWidth="1.85">
          <circle cx="118" cy="37" r="3.4" />
          <circle cx="135" cy="20" r="3.7" />
          <circle cx="135" cy="37" r="3.7" />
          <circle cx="135" cy="54" r="3.7" />
          <circle cx="156" cy="30" r="3.7" />
          <circle cx="156" cy="46" r="3.7" />
          <circle cx="176" cy="37" r="4.1" stroke="var(--gold)" />
        </g>
      </g>
    </g>
  </g>
);

function Plate({children}) {
  return (
    <div className="jz-plate">
      <svg
        viewBox="0 0 220 185"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.72"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </div>
  );
}

// All six illustrations are local vector elements. No assets or timers to load.
export default function Footer() {
  const {isDark, changeTheme} = React.useContext(StyleContext);
  const sheets = React.useRef(null);
  React.useEffect(() => {
    // Match the space left by the auto-hiding navigation, without listening to scroll.
    const art = sheets.current;
    if (!art || !art.parentElement) return;
    const nav = art.parentElement.querySelector(".headroom");
    if (!nav || !window.MutationObserver) return;
    const sync = () => {
      art.classList.toggle(
        "jz-expanded",
        nav.classList.contains("headroom--unpinned")
      );
    };
    sync();
    const observer = new window.MutationObserver(sync);
    observer.observe(nav, {attributes: true, attributeFilter: ["class"]});
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <style>{css}</style>
      <div ref={sheets} className="jz-sheets" aria-hidden="true">
        <div className="jz-strip">
          <Plate>{actuator}</Plate>
          <Plate>{arm}</Plate>
          <Plate>{sensorPatch}</Plate>
        </div>
        <div className="jz-strip">
          <Plate>{lens}</Plate>
          <Plate>{hand}</Plate>
          <Plate>{cuff}</Plate>
        </div>
      </div>
      <footer className="jz-theme-footer">
        <VisitorMap isDark={isDark}>
          <button
            type="button"
            className="jz-theme-button"
            onClick={changeTheme}
          >
            {isDark ? "Switch to light mode" : "Switch to dark mode"}
          </button>
        </VisitorMap>
      </footer>
    </>
  );
}
