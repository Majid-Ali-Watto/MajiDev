import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";

const SIDE = 6; // px of the tab on each side of the link

// The tab behind the open page's link. It has the colour of the page's panel, which starts at the header's lower edge, so
// link and page read as one surface. It slides to the new link on a route change. Hidden with the links on small screens.
export default function NavTab({ headerRef }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const left = useMotionValue(0);
  const width = useMotionValue(0);
  const placed = useRef(false);

  useEffect(() => {
    const header = headerRef.current;
    const place = (slide) => {
      const link = header.querySelector("nav a.active")?.getBoundingClientRect();
      if (!link?.width) return; // the links are hidden
      const transition = { duration: slide && placed.current && !reduced ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] };
      animate(left, link.left - SIDE, transition);
      animate(width, link.width + 2 * SIDE, transition);
      placed.current = true;
    };
    place(true);
    // The window, the font or the brand name changed size. It also reports once on start, which is not a change.
    let started = false;
    const observer = new ResizeObserver(() => {
      if (started) place(false);
      started = true;
    });
    observer.observe(header);
    observer.observe(header.querySelector("nav ul"));
    return () => observer.disconnect();
  }, [pathname, reduced, headerRef, left, width]);

  return <motion.div className="nav-tab" aria-hidden style={{ left, width }} />;
}
NavTab.propTypes = { headerRef: PropTypes.shape({ current: PropTypes.object }).isRequired };
