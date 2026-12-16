import React, {useEffect, useState} from "react";
import {useLocation} from "react-router-dom";
import EmailLink from "../header/EmailLink";
import "./VisitorMap.css";

const endpoint = "https://justin-zheng-visits.justinjinchuanzheng.workers.dev";
const preference = "jz.visits.off";
const site = "https://justinjinchuanzheng.github.io";
let lastPath;
let landingSource;

// Keep only the external website that led to this document, across SPA routes.
// Do not send the original URL, host port, query, IP literal or private hostname.
function referringSite() {
  if (!document.referrer) return "";
  try {
    const url = new URL(document.referrer);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return "";
    const host = url.hostname
      .toLowerCase()
      .replace(/\.$/, "")
      .replace(/^www\./, "");
    if (
      host.length > 253 ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/.test(
        host
      ) ||
      /\.(?:localhost|local|localdomain|lan|home|arpa|corp|internal|intranet|test|example|invalid|onion)$/.test(
        host
      ) ||
      host === new URL(site).hostname ||
      host === new URL(endpoint).hostname
    )
      return "";
    return host;
  } catch {
    return "";
  }
}

function privacySignal() {
  return (
    navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === "1" ||
    window.doNotTrack === "1"
  );
}

function optedOut() {
  try {
    return window.localStorage.getItem(preference) === "1";
  } catch {
    return true;
  }
}

export default function VisitorMap({isDark, children}) {
  const {pathname} = useLocation();
  const [failed, setFailed] = useState(false);
  const theme = isDark ? "dark" : "light";
  const automatic = privacySignal();
  const path = pathname === "/" ? "/about" : pathname;

  useEffect(() => {
    // Count each route change once even when the footer remounts.
    if (lastPath === path) return;
    lastPath = path;
    if (window.location.origin !== site || automatic || optedOut()) return;
    if (landingSource === undefined) landingSource = referringSite();
    fetch(endpoint + "/visit", {
      method: "POST",
      headers: {"Content-Type": "text/plain"},
      body: JSON.stringify({source: landingSource}),
      mode: "cors",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true
    }).catch(() => {
      // Analytics is optional. The site still works when it is blocked.
    });
  }, [path, automatic]);

  return (
    <div className="jz-visitor">
      <div className="jz-visitor-options">
        <small>© {new Date().getFullYear()} Justin Jinchuan Zheng</small>
        <div className="jz-visitor-controls">
          {children}
          <EmailLink id="jz-footer-email" />
        </div>
      </div>

      {/* Top view of the dragonfly millirobot, in the style of the margin drawings. */}
      <div className="jz-wing-study" aria-hidden="true">
        <svg
          viewBox="-165 -65 330 156"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <g strokeWidth=".8" opacity=".46">
            <circle cy="1" r="57" strokeDasharray="3 4" />
            <circle cy="1" r="45" />
            <path d="M-163 0H163M0-64V89" strokeDasharray="10 4 1 4" />
            <path d="M-146-37H146M-140-44V12M140-44V12M-146 39H146M-140 24V45M140 24V45M-31 73H31M-8-56H8" />
          </g>
          <defs>
            <g id="jz-wing-half">
              <path
                stroke="var(--gold)"
                strokeWidth="1"
                d="M-132-40l-8 3 8 3m0 2v-10M-137 36l-6 6"
              />
              <path
                opacity=".6"
                strokeWidth=".9"
                d="M-72-21v23m0 15v34m-28-63v12m-21 23v19M-38 7v19M-52 51h-27m-1-73h14"
                strokeDasharray="3 3"
              />
              <g fill="currentColor" fillOpacity=".065">
                <path d="M-8-7C-30-12-52-16-75-20C-104-25-125-27-136-21Q-145-15-133-8C-116 1-89 1-62-1L-9-3Z" />
                <path d="M-9 0C-46 4-93 5-125 13C-135 16-136 22-123 26C-103 33-61 27-35 19Q-17 14-9 6Z" />
              </g>
              <g strokeWidth=".85" opacity=".88">
                <path d="M-10-6C-48-10-91-23-122-19l-16 3M-10-5L-73-9Q-110-11-132-18M-10-4L-74-5Q-118-5-135-16M-78-20L-68-9-60-1M-86-21Q-98-6-116-3M-61-17L-52-8-46-2M-42-14L-35-7-31-3M-20-9L-16-4M-32-3L-23-7M-46-2l10-6M-60-1l9-7M-75-1l8-8M-90 0l7-10 10-7M-101-1l7-10 9-9M-113-3l8-10 7-7M-126-6l9-10 5-4M-133-8l8-8" />
                <path d="M-10 2Q-74 10-110 13L-132 19M-10 3L-65 15Q-100 21-126 20M-10 5L-50 17Q-95 30-124 23L-131 20M-25 2L-36 12-35 19M-46 4L-57 13-55 24M-70 6L-81 17-79 28M-92 8L-102 19-103 29M-110 10L-120 18-119 27M-31 18L-47 11-56 5M-44 22L-60 14-70 6M-64 26L-76 16-85 7M-87 28L-95 18-100 13M-110 28L-113 19-107 14" />
              </g>
              <path
                stroke="var(--gold)"
                strokeWidth="2.1"
                d="M-114-24l13 .6M-111 10l10-1.5M-10-7l-15-3.4M-10 1l-12 1.2"
              />
              <path d="M-6-6l-8-6-9-1M-5 5l-9 9-9 2M-6 8l-5 13-6 6" />
              <circle cx="-24" cy="-13" r="1.6" stroke="var(--gold)" />
              <circle cx="-24" cy="16" r="1.6" stroke="var(--gold)" />
            </g>
          </defs>
          <use href="#jz-wing-half" />
          <use href="#jz-wing-half" transform="scale(-1 1)" />
          <path
            className="jz-wing-signal"
            stroke="var(--gold)"
            opacity="0"
            strokeWidth="1.9"
            strokeDasharray="32 180"
            d="M-8-7C-30-12-52-16-75-20C-104-25-125-27-136-21M8-7C30-12 52-16 75-20C104-25 125-27 136-21M-9 0C-46 4-93 5-125 13M9 0C46 4 93 5 125 13"
          />
          <g fill="var(--nav)">
            <path d="M-5 8L-3 34L-2 66L0 74L2 66L3 34L5 8Z" />
            <path d="M-5-14L-10-24M5-14L10-24M-5-11Q-9-19 0-20Q9-19 5-11" />
            <circle cx="-5.5" cy="-16" r="3" stroke="var(--gold)" />
            <circle cx="5.5" cy="-16" r="3" stroke="var(--gold)" />
            <rect x="-8" y="-11" width="16" height="24" rx="7" />
            <circle r="10" />
            <circle r="6.5" stroke="var(--gold)" strokeWidth="1.6" />
            <path
              stroke="var(--gold)"
              d="M-4 17h8m-7.7 6h7.4M-3 31h6m-5.8 8h5.6M-2.5 48h5M-2 57h4m-4 8h4"
            />
          </g>
          <circle r="2.5" fill="var(--gold)" stroke="none" />
        </svg>
      </div>
      <a
        className="jz-visitor-link"
        href={endpoint + "/?theme=" + theme}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open visitor map and traffic statistics in a new tab"
        title="Open visitor statistics"
      >
        {failed ? (
          <span className="jz-map-fallback">Visitor map ↗</span>
        ) : (
          <>
            <img
              alt="Visitor map for the past 30 days"
              width="640"
              height="330"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              src={endpoint + "/map.svg?track=0&theme=" + theme}
              onError={() => setFailed(true)}
            />
            <span className="jz-map-title" aria-hidden="true">
              Visitor map
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                width="13"
                height="13"
                focusable="false"
              >
                <path d="M3 13L13 3M4 3H13V12" />
              </svg>
            </span>
          </>
        )}
      </a>
    </div>
  );
}
