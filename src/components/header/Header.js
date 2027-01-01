import React, {useContext, useEffect, useRef, useState} from "react";
import {Link, useHistory, useLocation} from "react-router-dom";
import Headroom from "react-headroom";
import "./Header.scss";
import "./EmailLink.css";
import "./Navigation.css";
import EmailLink from "./EmailLink";
import NavigationSignal from "./NavigationSignal";
import StyleContext from "../../contexts/StyleContext";
import umichLogo from "../../assets/images/umichLogo.png";
import {
  skillsSection,
  blogSection,
  talkSection,
  achievementSection,
  resumeSection,
  publicationsInfo
} from "../../portfolio";

export const PrepareTabContext = React.createContext(() => {});

const links = [
  ["About", "about", skillsSection],
  ["Courses", "courses", achievementSection],
  ["Research", "research", skillsSection],
  ["Publications", "publications", publicationsInfo],
  ["Blogs", "blogs", blogSection],
  ["Talks", "talks", talkSection],
  ["Resume", "resume", resumeSection]
].filter(([, , section]) => section.display);

function currentPage(pathname) {
  const segment = pathname.split("/")[1];
  if (!segment || segment === "education") return "about";
  if (segment === "achievements") return "courses";
  return segment;
}

export default function Header() {
  const {isDark} = useContext(StyleContext);
  const history = useHistory();
  const route = useLocation();
  const {pathname} = route;

  // A repeated link click also creates a new location. Leave Back/Forward alone.
  React.useLayoutEffect(() => {
    if (history.action === "POP") return;
    if (route.pathname === "/courses" || route.pathname === "/publications") {
      window.scrollTo({top: 0, left: 0, behavior: "instant"});
    }
  }, [history, route]);

  const active = currentPage(pathname);
  const [open, setOpen] = useState(false);
  const prepare = useContext(PrepareTabContext);
  const hint = useRef(null);
  function cancelHint() {
    clearTimeout(hint.current);
  }
  function hintTab(slug) {
    cancelHint();
    // Ignore a pointer just passing over adjacent tabs.
    hint.current = setTimeout(() => prepare(slug), 65);
  }
  useEffect(() => () => clearTimeout(hint.current), []);
  useEffect(() => {
    if (open) prepare();
  }, [open, prepare]);

  const toggle = useRef(null);
  const header = useRef(null);
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (header.current && !header.current.contains(event.target))
        setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        if (toggle.current) toggle.current.focus();
      }
    }
    function resize() {
      if (window.matchMedia("(min-width: 768px)").matches) setOpen(false);
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  function goToTop() {
    closeMenu();
    // A tab may still be downloading while the previous header is visible.
    if (history.location.pathname !== "/") history.push("/");
    window.scrollTo({top: 0, behavior: "smooth"});
  }

  function navigate(event, slug) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return;
    closeMenu();
    if (slug !== "about") return;
    // Main scrolls when the route changes. Repeated About clicks need a scroll too.
    if (pathname === "/about" && history.location.pathname === "/about") {
      event.preventDefault();
      const section = document.getElementById("about");
      if (section) section.scrollIntoView({behavior: "smooth", block: "start"});
    }
  }

  return (
    <Headroom onUnpin={closeMenu}>
      <header
        ref={header}
        className={`header jz-email-header jz-navigation${
          isDark ? " dark-menu" : ""
        }${open ? " jz-nav-open" : ""}`}
      >
        <button
          className="logo"
          type="button"
          onClick={goToTop}
          aria-label="Justin J. Zheng, back to top"
        >
          <img
            src={umichLogo}
            alt="University of Michigan logo"
            style={{height: "80px", marginRight: "12px"}}
          />
          <span className="logo-title">
            <span>Justin J. Zheng</span>
            <span className="logo-divider" aria-hidden="true" />
            <span className="logo-description">Research Portfolio</span>
          </span>
        </button>

        <button
          ref={toggle}
          type="button"
          className="jz-nav-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="jz-pages"
          onClick={() => setOpen(value => !value)}
        >
          <span aria-hidden="true" />
        </button>

        <nav id="jz-pages" className="jz-pages" aria-label="Main navigation">
          <div className="jz-page-list">
            {links.map(([label, slug]) => (
              <Link
                key={slug}
                className="jz-page-link"
                aria-current={active === slug ? "page" : undefined}
                to={`/${slug}`}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse") hintTab(slug);
                }}
                onPointerLeave={cancelHint}
                onFocus={() => hintTab(slug)}
                onBlur={cancelHint}
                onPointerDown={event => {
                  if (event.button === 0 && !event.ctrlKey && !event.metaKey &&
                      !event.shiftKey && !event.altKey) prepare(slug);
                }}
                onClick={event => navigate(event, slug)}
              >
                <span>{label}</span>
              </Link>
            ))}
            <NavigationSignal open={open} page={active} dark={isDark} />
          </div>
        </nav>

        <EmailLink className="jz-email-link" onClick={closeMenu} />
      </header>
    </Headroom>
  );
}
