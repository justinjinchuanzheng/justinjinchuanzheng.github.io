import React, {useLayoutEffect, useEffect, useState} from "react";

import "./App.scss";

import {
  HashRouter,
  Route,
  Redirect,
  matchPath,
  useHistory,
  useLocation
} from "react-router-dom";
import {PrepareTabContext} from "./components/header/Header";
import Main from "./containers/Main";
import SplashScreen from "./containers/splashScreen/SplashScreen";
import {splashScreen} from "./portfolio";
import {StyleProvider} from "./contexts/StyleContext";
import {useLocalStorage} from "./hooks/useLocalStorage";

const loadProject = () => import("./containers/research/ResearchDetailPage");
const pages = [
  {
    path: ["/", "/about", "/education", "/blogs", "/talks", "/resume"],
    Page: Main
  },
  {
    path: ["/courses", "/achievements"],
    load: () => import("./containers/courses/Courses")
  },
  {path: "/contact", load: () => import("./containers/contact/ContactPage")},
  {
    path: "/publications",
    load: () => import("./containers/publications/PublicationsPage")
  },
  {path: "/research", load: () => import("./containers/research/ResearchPage")},
  ...[
    ["soft-robotics", "Soft Robotics"],
    ["wearable-electronics", "Wearable Electronics"],
    ["next-generation-batteries", "Next-Generation Batteries"],
    ["agrivoltaic-agrotunnel", "Agrivoltaic Agrotunnel"]
  ].map(([pageId, title]) => ({
    path: "/research/" + pageId,
    load: loadProject,
    props: {pageId, title}
  }))
];

const loaded = new Map();
const pending = new Map();

// A hint and a click may overlap. Only the navigation changes the visible page.
function loadPage(load) {
  if (!pending.has(load)) {
    const request = load()
      .then(({default: Page}) => {
        loaded.set(load, Page);
        return Page;
      })
      .finally(() => pending.delete(load));
    pending.set(load, request);
  }
  return pending.get(load);
}

function findPage(pathname) {
  return pages.find(({path}) => matchPath(pathname, {path, exact: true}));
}

function canPrepare() {
  const connection = navigator.connection;
  return (
    !document.hidden &&
    navigator.onLine !== false &&
    !(
      connection &&
      (connection.saveData ||
        /2g|3g/.test(connection.effectiveType) ||
        (connection.downlink > 0 && connection.downlink < 3))
    )
  );
}

function prepareTab(tab) {
  if (!canPrepare()) return;
  // Never compete with the About photo or a video still starting up.
  const photo = document.querySelector(
    ".mobile-award-photo img, .greeting-profile-image"
  );
  const player = document.querySelector(".video-background video");
  if (photo && !photo.complete) return;
  if (
    player &&
    !player.error &&
    player.readyState < 4 &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  // On touch screens, opening the menu is the first sign of intent.
  const tabs = tab ? [tab] : ["research", "courses", "publications"];
  for (const slug of tabs) {
    const page = findPage("/" + slug);
    if (page && page.load && !loaded.has(page.load)) {
      // A failed speculative request is retried normally on selection.
      loadPage(page.load).catch(() => {});
    }
  }
}

// A phone gets a head start when the menu opens. On laptops, wait until
// the award photo and the entire opening video are already on the device.
function prepareAfterAbout() {
  const desktop = window.matchMedia("(min-width: 768px) and (hover: hover)");
  if (!desktop.matches || !canPrepare()) return;
  const video = document.querySelector(".video-background video");
  const photo = document.querySelector(
    ".mobile-award-photo img, .greeting-profile-image"
  );
  if (!video || !photo) return;

  let idle;
  const useIdle = window.requestIdleCallback && window.cancelIdleCallback;
  function ready() {
    const buffered = video.buffered;
    return (
      desktop.matches &&
      canPrepare() &&
      photo.complete &&
      photo.naturalWidth > 0 &&
      !video.paused &&
      video.currentTime >= 0.2 &&
      video.readyState === 4 &&
      video.duration > 0 &&
      buffered.length === 1 &&
      buffered.start(0) < 0.05 &&
      buffered.end(0) >= video.duration - 0.05
    );
  }
  function schedule() {
    if (!ready()) return;
    video.removeEventListener("timeupdate", schedule);
    const run = () => {
      if (ready()) prepareTab();
    };
    idle = useIdle ? window.requestIdleCallback(run) : setTimeout(run, 200);
  }
  video.addEventListener("timeupdate", schedule);
  schedule();
  return () => {
    video.removeEventListener("timeupdate", schedule);
    if (idle !== undefined) {
      if (useIdle) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    }
  };
}

// Keep the last page mounted with its own location while the next chunk loads.
// This wrapper stays mounted so the initial page fade runs only once.
function PageView() {
  const route = useLocation();
  const history = useHistory();
  const page = findPage(route.pathname);
  const firstRoute = React.useRef(route);
  const [view, setView] = useState(null);
  const [failed, setFailed] = useState(null);
  const [slow, setSlow] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    if (!page) return;
    const cached = page.Page || loaded.get(page.load);
    if (cached) {
      setView({Page: cached, page, route});
      return;
    }

    let current = true;
    const timer = setTimeout(() => setSlow(route), 450);
    loadPage(page.load).then(
      Page => {
        clearTimeout(timer);
        if (current) setView({Page, page, route});
      },
      () => {
        clearTimeout(timer);
        if (current) setFailed(route);
      }
    );
    return () => {
      clearTimeout(timer);
      current = false;
    };
  }, [page, route, attempt]);

  useLayoutEffect(() => {
    if (
      view &&
      history.action !== "POP" &&
      /^\/research(?:\/|$)/i.test(view.route.pathname)
    ) {
      window.scrollTo({top: 0, left: 0, behavior: "instant"});
    }
  }, [history, view]);

  useEffect(() => {
    if (view && view.Page === Main && view.route === route) {
      return prepareAfterAbout();
    }
  }, [view, route]);

  if (!page) return <Redirect to="/" />;
  const error = failed === route;
  const waiting = view && view.route !== route && slow === route;
  return (
    <div className="route-shell">
      {view ? (
        <Route
          exact
          path={view.page.path}
          location={view.route}
          render={() => (
            <view.Page
              initialView={view.route === firstRoute.current}
              {...view.page.props}
            />
          )}
        />
      ) : (
        !error && (
          <div
            className="route-loading"
            role="status"
            style={{minHeight: "100vh"}}
          >
            <span className="route-loading-spinner" aria-hidden="true" />
            <span>Loading…</span>
          </div>
        )
      )}
      {(error || waiting) && (
        <div
          role={error ? "alert" : "status"}
          style={{
            position: "fixed",
            bottom: 16,
            left: 16,
            zIndex: 10010,
            borderRadius: 6,
            pointerEvents: error ? "auto" : "none",
            padding: 12,
            textAlign: "center",
            background: "var(--page-background)",
            color: "var(--page-text)"
          }}
        >
          {error ? (
            <>
              This page couldn't load.{" "}
              <button
                type="button"
                onClick={() => {
                  setSlow(null);
                  setFailed(null);
                  setAttempt(n => n + 1);
                }}
              >
                Retry
              </button>
            </>
          ) : (
            "Loading…"
          )}
        </div>
      )}
    </div>
  );
}

function App() {
  const [isDark] = useLocalStorage("isDark", true);
  const [showIntro, setShowIntro] = useState(splashScreen.enabled);

  // Clean up empty fragments left by old homepage links and redirects.
  React.useLayoutEffect(() => {
    function cleanHome() {
      const {href, hash} = window.location;
      if (!hash && href.endsWith("#")) {
        window.history.replaceState(
          window.history.state,
          "",
          href.slice(0, -1)
        );
      }
    }

    cleanHome();
    window.addEventListener("hashchange", cleanHome);
    return () => window.removeEventListener("hashchange", cleanHome);
  }, []);

  useEffect(() => {
    if (!showIntro) return;

    const timer = setTimeout(() => setShowIntro(false), splashScreen.duration);

    return () => clearTimeout(timer);
  }, [showIntro]);

  return (
    <HashRouter hashType="noslash">
      {showIntro ? (
        <StyleProvider value={{isDark}}>
          <SplashScreen />
        </StyleProvider>
      ) : (
        <PrepareTabContext.Provider value={prepareTab}>
          <PageView />
        </PrepareTabContext.Provider>
      )}
    </HashRouter>
  );
}

export default App;
