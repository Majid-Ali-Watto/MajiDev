import { useEffect, useRef, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { GiHamburgerMenu } from "react-icons/gi";
import { FiArrowRight } from "react-icons/fi";
import { NavLink, useLocation } from "react-router-dom";
import { navLinks } from "../data/nav-links";
import { siteUrl } from "../data/generic-data";
import useContent from "../hooks/useContent";
import { motion, AnimatePresence } from "framer-motion";
import NavTab from "../ui/NavTab";

function Header() {
  const { brandName } = useContent("settings");
  const [burger, setBurger] = useState(false);
  const { pathname } = useLocation();
  const headerRef = useRef(null);

  // Close the mobile menu after navigating
  useEffect(() => {
    setBurger(false);
  }, [pathname]);

  function openLink() {
    window.location.href = siteUrl;
  }

  function Links() {
    return (
      <ul className="nav-links">
        {navLinks.map((item, index) => {
          return (
            <li key={index}>
              <NavLink to={item.path} end={item.path === "/"}>
                {item.pathTitle}
              </NavLink>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <header className="header" ref={headerRef}>
      <div className="logo">
        <h1 style={{ cursor: "pointer" }} onClick={openLink}>
          {brandName}
        </h1>
      </div>
      <NavTab headerRef={headerRef} />
      <nav className="nav-links">
        <Links />
      </nav>
      <button
        type="button"
        className="nav-links-burger"
        aria-label={burger ? "Close menu" : "Open menu"}
        aria-expanded={burger}
        aria-controls="mobile-menu"
        onClick={() => setBurger((open) => !open)}
      >
        {burger ? (
          <AiOutlineClose className="close-icon" />
        ) : (
          <GiHamburgerMenu className="burger-icon" />
        )}
      </button>
      <AnimatePresence>
        {burger && (
          <motion.div
            className="burger-links-menu"
            initial={{ opacity: 0, x: "110%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ duration: 0.7 }}
          >
            <nav id="mobile-menu" aria-label="Main">
              <ul className="mobile-menu-list">
                {navLinks.map((item, index) => (
                  <li key={item.path} className="mobile-menu-item">
                    <NavLink to={item.path} end={item.path === "/"} className="mobile-menu-link">
                      <span className="mobile-menu-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item.pathTitle}
                      <FiArrowRight className="mobile-menu-arrow" aria-hidden />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;
