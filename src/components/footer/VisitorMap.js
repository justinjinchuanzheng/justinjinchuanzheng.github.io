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
        <small>© {new Date().getFullYear()} Justin J. Zheng</small>
        <div className="jz-visitor-controls">
          {children}
          <EmailLink id="jz-footer-email" />
        </div>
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
          <span>Visitor map ↗</span>
        ) : (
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
        )}
      </a>
    </div>
  );
}
