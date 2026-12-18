import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isTokenValid } from '../services/api';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = isTokenValid();

  const handleSectionClick = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname === '/') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg velora-navbar sticky-top py-3">
      <div className="container">
        <Link
          className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
          to="/"
          onClick={() => handleSectionClick('home')}
        >
          <span className="velora-brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 21h18" />
              <path d="M5 21V7l7-4 7 4v14" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </span>
          <span className="velora-brand-title fs-5">Velora</span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-controls="veloraNavbar"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="veloraNavbar">
          <ul className="navbar-nav mx-auto mb-3 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <button
                type="button"
                className="nav-link velora-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionClick('home')}
              >
                Home
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link velora-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionClick('about')}
              >
                About
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link velora-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionClick('features')}
              >
                Features
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link velora-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionClick('contact')}
              >
                Contact
              </button>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn btn-royal px-4"
                onClick={() => setMenuOpen(false)}
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="btn btn-outline-navy px-3"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="btn btn-royal px-4"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
