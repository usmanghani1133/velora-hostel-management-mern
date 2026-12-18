import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { isTokenValid } from '../../services/api';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = isTokenValid();
  const shouldReduceMotion = useReducedMotion();

  const handleSectionClick = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname === '/') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <header className="bw-navbar sticky-top">
      <nav className="container py-3" aria-label="Primary navigation">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Monochrome Brand Logo */}
          <Link
            className="d-flex align-items-center gap-2 text-decoration-none"
            to="/"
            onClick={() => handleSectionClick('home')}
          >
            <span className="bw-brand-mark" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </span>
            <span className="bw-brand-wordmark">Velora</span>
          </Link>

          {/* Desktop Section Links */}
          <ul className="d-none d-lg-flex list-unstyled align-items-center gap-1 mb-0">
            <li>
              <button
                type="button"
                className="bw-nav-link"
                onClick={() => handleSectionClick('home')}
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                className="bw-nav-link"
                onClick={() => handleSectionClick('about')}
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                className="bw-nav-link"
                onClick={() => handleSectionClick('features')}
              >
                Features
              </button>
            </li>
            <li>
              <button
                type="button"
                className="bw-nav-link"
                onClick={() => handleSectionClick('contact')}
              >
                Contact
              </button>
            </li>
          </ul>

          {/* Desktop Auth CTAs */}
          <div className="d-none d-lg-flex align-items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard" className="bw-btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/signin" className="bw-btn-outline">
                  Sign In
                </Link>
                <motion.div whileHover={shouldReduceMotion ? undefined : { y: -1 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
                  <Link to="/signup" className="bw-btn-primary">
                    Get Started
                  </Link>
                </motion.div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="d-lg-none bw-btn-outline py-2 px-2"
            aria-controls="veloraPublicMobileNav"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.div
              id="veloraPublicMobileNav"
              className="d-lg-none bw-mobile-drawer mt-3 pt-3"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="d-flex flex-column gap-1 mb-3">
                <button type="button" className="bw-nav-link text-start" onClick={() => handleSectionClick('home')}>
                  Home
                </button>
                <button type="button" className="bw-nav-link text-start" onClick={() => handleSectionClick('about')}>
                  About
                </button>
                <button type="button" className="bw-nav-link text-start" onClick={() => handleSectionClick('features')}>
                  Features
                </button>
                <button type="button" className="bw-nav-link text-start" onClick={() => handleSectionClick('contact')}>
                  Contact
                </button>
              </div>

              <div className="d-flex flex-column gap-2 pb-1">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="bw-btn-primary" onClick={() => setMenuOpen(false)}>
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/signin" className="bw-btn-outline" onClick={() => setMenuOpen(false)}>
                      Sign In
                    </Link>
                    <Link to="/signup" className="bw-btn-primary" onClick={() => setMenuOpen(false)}>
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

export default Navbar;
