import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bw-footer py-5 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="bw-brand-mark bw-brand-mark-inverted" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M3 21h18" />
                  <path d="M5 21V7l7-4 7 4v14" />
                  <path d="M9 21v-6h6v6" />
                </svg>
              </span>
              <h5 className="fw-bold mb-0">Velora Hostel Management</h5>
            </div>
            <p className="small mb-0" style={{ maxWidth: 410 }}>
              A structured MERN Stack hostel administration platform built for real-time student
              records, capacity tracking, and conflict-free bed allocations backed by MongoDB.
            </p>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-semibold mb-3">Navigation</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <Link to="/#home" className="bw-footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/#about" className="bw-footer-link">
                  About Velora
                </Link>
              </li>
              <li>
                <Link to="/#features" className="bw-footer-link">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#contact" className="bw-footer-link">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-4">
            <h6 className="fw-semibold mb-3">Admin Portal</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <Link to="/signin" className="bw-footer-link">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="bw-footer-link">
                  Get Started (Admin Signup)
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="bw-footer-link">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: 'rgba(255,255,255,0.12)' }} />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small">
          <span>&copy; {new Date().getFullYear()} Velora Hostel Management System</span>
          <span>BS Software Engineering &mdash; MERN Stack Project</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
