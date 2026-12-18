import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import heroHostelImg from '../assets/hero-hostel.svg';

const FEATURES = [
  {
    title: 'JWT Admin Authentication',
    description:
      'Secure administrator signup and sign-in backed by bcryptjs password hashing and signed JSON Web Tokens.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    title: 'Live Hostel Dashboard',
    description:
      'Track total students, rooms, open vacancies, bed occupancy rates, and recent activity directly from MongoDB.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 3v18h18" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
      </svg>
    ),
  },
  {
    title: 'Student Directory CRUD',
    description:
      'Add, view, search, edit, and remove student records with full name, email, phone, CNIC, address, and date.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: 'Room Capacity Management',
    description:
      'Configure Single, Double, Triple, and Shared rooms with automatic available bed counts and status indicators.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
      </svg>
    ),
  },
  {
    title: 'Rule-Checked Allocation',
    description:
      'Prevent duplicate active student bookings and over-capacity room assignments with server-enforced rules.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    title: 'Instant Bed Release Sync',
    description:
      'Release any active allocation to decrement occupied beds and automatically restore room availability.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    ),
  },
];

const BENEFITS = [
  {
    title: 'Zero Register Conflicts',
    text: 'Every room assignment verifies student eligibility and free bed capacity before writing to MongoDB.',
  },
  {
    title: 'Real-Time Occupancy Accuracy',
    text: 'Dashboard cards, room tables, and allocation dropdowns reflect every bed assignment and release instantly.',
  },
  {
    title: 'Clean, Beginner-Friendly Stack',
    text: 'Organized with React functional components, modular CSS tokens, Express controllers, and Mongoose schemas.',
  },
  {
    title: 'Responsive Across Screens',
    text: 'Designed with Bootstrap 5 and responsive side navigation so wardens can manage hostels on desktop or mobile.',
  },
];

function Landing() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section id="home" className="velora-hero-section">
          <div className="container">
            <div className="row align-items-center g-5">
              <div className="col-lg-6 velora-fade-in">
                <span className="velora-pill velora-pill-brand mb-3">
                  MERN Stack Hostel Administration
                </span>
                <h1 className="velora-hero-title mb-3">
                  Velora Hostel Management System
                </h1>
                <p className="velora-hero-lead mb-4">
                  Organize student admissions, track room capacities, and manage bed allocations in
                  one clear, reliable web application backed by MongoDB.
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <Link to="/signup" className="btn btn-royal btn-lg px-4">
                    Get Started
                  </Link>
                  <Link to="/signin" className="btn btn-outline-navy btn-lg px-4">
                    Sign In
                  </Link>
                </div>

                <div className="velora-hero-highlights">
                  <div className="velora-hero-highlight-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>JWT &amp; bcrypt Security</span>
                  </div>
                  <div className="velora-hero-highlight-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Live MongoDB Metrics</span>
                  </div>
                  <div className="velora-hero-highlight-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D4ED8" strokeWidth="2.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Capacity Rule Enforcement</span>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="velora-hero-frame">
                  <img
                    src={heroHostelImg}
                    alt="Velora Hostel Management System Dashboard and Residence Overview"
                    className="img-fluid rounded-3"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Velora */}
        <section id="about" className="velora-landing-section">
          <div className="container">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <span className="velora-section-eyebrow">About Velora</span>
                <h2 className="fw-bold mb-3">
                  Built to Replace Manual Hostel Registers with Real-Time Precision
                </h2>
                <p className="text-secondary mb-3">
                  Paper registers and static spreadsheets make it easy to lose track of vacant beds,
                  duplicate student assignments, or outdated monthly fee records.
                </p>
                <p className="text-secondary mb-0">
                  Velora brings student profiles, room inventories, and bed allocations together into
                  one unified MERN Stack portal—simple for hostel administrators to operate and
                  straightforward for Software Engineering students to explain in detail.
                </p>
              </div>

              <div className="col-lg-6">
                <div className="velora-card p-4 p-md-4">
                  <h5 className="fw-bold mb-4">Three-Step Administration Workflow</h5>
                  <div className="d-flex flex-column gap-4">
                    <div className="d-flex align-items-start gap-3">
                      <span className="velora-step-number">1</span>
                      <div>
                        <h6 className="fw-bold mb-1">Configure Hostel Rooms</h6>
                        <p className="small text-secondary mb-0">
                          Add Single, Double, Triple, or Shared rooms with bed capacities and monthly fees.
                        </p>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-3">
                      <span className="velora-step-number">2</span>
                      <div>
                        <h6 className="fw-bold mb-1">Register Hostel Students</h6>
                        <p className="small text-secondary mb-0">
                          Maintain searchable student profiles including contact info, CNIC, and address.
                        </p>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-3">
                      <span className="velora-step-number">3</span>
                      <div>
                        <h6 className="fw-bold mb-1">Allocate &amp; Release Beds</h6>
                        <p className="small text-secondary mb-0">
                          Assign available beds safely while automatically updating room occupancy and status.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Features */}
        <section id="features" className="velora-landing-section velora-landing-section-alt">
          <div className="container">
            <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
              <span className="velora-section-eyebrow">Main Features</span>
              <h2 className="fw-bold mb-2">
                Complete Tooling for Daily Hostel Operations
              </h2>
              <p className="text-secondary mb-0">
                Every view connects directly to validated Express REST endpoints and MongoDB collections.
              </p>
            </div>

            <div className="row g-4">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="col-md-6 col-lg-4">
                  <div className="velora-card velora-card-interactive p-4 h-100">
                    <div className="velora-feature-icon" aria-hidden="true">
                      {feature.icon}
                    </div>
                    <h5 className="fw-bold mb-2">{feature.title}</h5>
                    <p className="text-secondary small mb-0">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Velora */}
        <section className="velora-landing-section">
          <div className="container">
            <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
              <span className="velora-section-eyebrow">Why Choose Velora</span>
              <h2 className="fw-bold mb-2">
                Designed for Clarity, Data Integrity, and Ease of Use
              </h2>
            </div>

            <div className="row g-4">
              {BENEFITS.map((item) => (
                <div key={item.title} className="col-md-6">
                  <div className="velora-card velora-why-card p-4 h-100">
                    <h5 className="fw-bold mb-2">{item.title}</h5>
                    <p className="text-secondary mb-0">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="velora-landing-section velora-landing-section-alt">
          <div className="container">
            <div className="velora-contact-box">
              <div className="row align-items-center g-4">
                <div className="col-lg-7">
                  <span
                    className="velora-section-eyebrow"
                    style={{ color: '#93C5FD' }}
                  >
                    Contact &amp; Support
                  </span>
                  <h2 className="text-white fw-bold mb-3">
                    Ready to Manage Your Hostel Digitally?
                  </h2>
                  <p className="mb-4" style={{ color: '#CBD5E1', maxWidth: 540 }}>
                    Create your administrator account to explore the live dashboard, or contact the
                    hostel administration desk for project documentation and assistance.
                  </p>

                  <div className="row g-3">
                    <div className="col-sm-6">
                      <div className="p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                        <div className="small text-white-50 fw-semibold">Administration Email</div>
                        <a
                          href="mailto:admin@velorahostel.edu"
                          className="fw-semibold text-white text-decoration-none"
                        >
                          admin@velorahostel.edu
                        </a>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                        <div className="small text-white-50 fw-semibold">Office Hours</div>
                        <div className="fw-semibold text-white">
                          Mon &ndash; Fri, 9:00 AM &ndash; 5:00 PM
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="bg-white rounded-4 p-4 text-dark">
                    <h5 className="fw-bold mb-2">Launch Admin Workspace</h5>
                    <p className="small text-secondary mb-3">
                      Register a new admin account or sign in to access your hostel dashboard.
                    </p>
                    <div className="d-grid gap-2">
                      <Link to="/signup" className="btn btn-royal py-2">
                        Get Started &mdash; Sign Up
                      </Link>
                      <Link to="/signin" className="btn btn-outline-navy py-2">
                        Sign In to Dashboard
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
