import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DashboardPreview from '../components/DashboardPreview';

const FEATURES = [
  {
    title: 'JWT Admin Authentication',
    description:
      'Secure administrator signup and sign-in backed by bcryptjs password hashing and signed JSON Web Tokens.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
      </svg>
    ),
  },
  {
    title: 'Rule-Checked Allocation',
    description:
      'Prevent duplicate active student bookings and over-capacity room assignments with server-enforced rules.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    ),
  },
];

const BENEFITS = [
  {
    num: '01',
    title: 'Zero Register Conflicts',
    text: 'Every room assignment verifies student eligibility and free bed capacity before writing to MongoDB.',
  },
  {
    num: '02',
    title: 'Real-Time Occupancy Accuracy',
    text: 'Dashboard cards, room tables, and allocation dropdowns reflect every bed assignment and release instantly.',
  },
  {
    num: '03',
    title: 'Clean, Beginner-Friendly Stack',
    text: 'Organized with clear Public and Admin folders, React functional components, Express controllers, and Mongoose schemas.',
  },
  {
    num: '04',
    title: 'Responsive Across Screens',
    text: 'Engineered with balanced monochrome grids and adaptive side navigation for desktop, tablet, and mobile.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Configure Hostel Rooms',
    text: 'Add Single, Double, Triple, or Shared rooms with bed capacities and monthly fees.',
  },
  {
    step: '02',
    title: 'Register Hostel Students',
    text: 'Maintain searchable student profiles including contact info, CNIC, and address.',
  },
  {
    step: '03',
    title: 'Allocate & Release Beds',
    text: 'Assign available beds safely while automatically updating room occupancy and status.',
  },
];

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

function Landing() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      }
    }
  }, [location.hash, shouldReduceMotion]);

  return (
    <div className="velora-public d-flex flex-column min-vh-100">
      <Navbar />

      <main>
        {/* Cinematic Black & White Hero Section */}
        <section id="home" className="bw-hero">
          <div className="bw-hero-grid" aria-hidden="true" />
          <div className="container position-relative">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <motion.div
                  variants={shouldReduceMotion ? undefined : heroContainerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <motion.div variants={shouldReduceMotion ? undefined : heroItemVariants} className="mb-3">
                    <span className="bw-eyebrow-badge">
                      <span className="bw-pulse-dot" aria-hidden="true" />
                      <span>MERN Stack Hostel Administration</span>
                    </span>
                  </motion.div>

                  <motion.h1
                    variants={shouldReduceMotion ? undefined : heroItemVariants}
                    className="bw-hero-title mb-3"
                  >
                    Velora Hostel Management System
                  </motion.h1>

                  <motion.p
                    variants={shouldReduceMotion ? undefined : heroItemVariants}
                    className="bw-hero-subtitle mb-4"
                  >
                    Organize student admissions, enforce room capacities, and synchronize real-time
                    bed allocations in one calm, monochrome workspace backed by MongoDB.
                  </motion.p>

                  <motion.div
                    variants={shouldReduceMotion ? undefined : heroItemVariants}
                    className="d-flex flex-wrap gap-3"
                  >
                    <motion.div
                      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    >
                      <Link to="/signup" className="bw-btn-primary py-3 px-4">
                        <span>Get Started</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </Link>
                    </motion.div>

                    <motion.div
                      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    >
                      <Link to="/signin" className="bw-btn-outline py-3 px-4">
                        Sign In
                      </Link>
                    </motion.div>
                  </motion.div>

                  <motion.div
                    variants={shouldReduceMotion ? undefined : heroItemVariants}
                    className="bw-hero-metrics-strip"
                  >
                    <div>
                      <div className="bw-hero-metric-label">Authentication</div>
                      <div className="bw-hero-metric-val">JWT &amp; bcrypt</div>
                    </div>
                    <div>
                      <div className="bw-hero-metric-label">Data Layer</div>
                      <div className="bw-hero-metric-val">MongoDB + Mongoose</div>
                    </div>
                    <div>
                      <div className="bw-hero-metric-label">Bed Integrity</div>
                      <div className="bw-hero-metric-val">Rule-Enforced Sync</div>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              <div className="col-lg-6">
                <DashboardPreview />
              </div>
            </div>
          </div>
        </section>

        {/* About Velora & Three-Step Workflow */}
        <section id="about" className="bw-section">
          <div className="container">
            <div className="row align-items-center g-5">
              <motion.div
                className="col-lg-6"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="bw-section-eyebrow">About Velora</span>
                <h2 className="bw-heading-lg mb-3">
                  Built to Replace Manual Hostel Registers with Real-Time Precision
                </h2>
                <p className="text-secondary mb-3" style={{ lineHeight: 1.7 }}>
                  Paper registers and static spreadsheets make it easy to lose track of vacant beds,
                  duplicate student assignments, or outdated monthly fee records.
                </p>
                <p className="text-secondary mb-0" style={{ lineHeight: 1.7 }}>
                  Velora separates its public experience from the protected admin portal—making it
                  clean for hostel wardens to operate and transparent for Software Engineering
                  students to explain during a viva.
                </p>
              </motion.div>

              <div className="col-lg-6">
                <motion.div
                  className="bw-card p-4 p-md-4"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">Three-Step Administration Workflow</h5>
                    <span className="bw-mono small text-secondary">01 &ndash; 03</span>
                  </div>

                  <div className="d-flex flex-column gap-4">
                    {WORKFLOW_STEPS.map((item, idx) => (
                      <motion.div
                        key={item.step}
                        className="d-flex align-items-start gap-3"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.35, delay: idx * 0.08 }}
                      >
                        <span className="bw-step-badge">{item.step}</span>
                        <div>
                          <h6 className="fw-bold mb-1">{item.title}</h6>
                          <p className="small text-secondary mb-0">{item.text}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Features Section */}
        <section id="features" className="bw-section bw-section-alt">
          <div className="container">
            <motion.div
              className="text-center mx-auto mb-5"
              style={{ maxWidth: 640 }}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
            >
              <span className="bw-section-eyebrow">Main Features</span>
              <h2 className="bw-heading-lg mb-2">
                Complete Tooling for Daily Hostel Operations
              </h2>
              <p className="text-secondary mb-0">
                Every workflow connects directly to validated Express REST endpoints and MongoDB
                collections.
              </p>
            </motion.div>

            <div className="row g-4">
              {FEATURES.map((feature, index) => (
                <div key={feature.title} className="col-md-6 col-lg-4">
                  <motion.div
                    className="bw-card p-4 h-100"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.4,
                      delay: (index % 3) * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  >
                    <div className="bw-feature-icon" aria-hidden="true">
                      {feature.icon}
                    </div>
                    <h5 className="fw-bold mb-2">{feature.title}</h5>
                    <p className="text-secondary small mb-0" style={{ lineHeight: 1.65 }}>
                      {feature.description}
                    </p>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Velora (Dark Contrast Section) */}
        <section id="why-velora" className="bw-section-dark">
          <div className="container">
            <motion.div
              className="text-center mx-auto mb-5"
              style={{ maxWidth: 640 }}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
            >
              <span className="bw-section-eyebrow">Why Choose Velora</span>
              <h2 className="bw-heading-lg mb-2">
                Designed for Clarity, Data Integrity, and Ease of Use
              </h2>
            </motion.div>

            <div className="row g-4">
              {BENEFITS.map((item, idx) => (
                <div key={item.title} className="col-md-6">
                  <motion.div
                    className="bw-dark-card h-100"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  >
                    <div className="bw-mono small mb-2" style={{ color: '#a1a1aa' }}>
                      {item.num} / ARCHITECTURE
                    </div>
                    <h5 className="fw-bold mb-2">{item.title}</h5>
                    <p className="mb-0" style={{ color: '#d4d4d8', lineHeight: 1.65 }}>
                      {item.text}
                    </p>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact & Launch Monolith */}
        <section id="contact" className="bw-section bw-section-alt">
          <div className="container">
            <motion.div
              className="bw-contact-monolith"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="row align-items-center g-4">
                <div className="col-lg-7">
                  <span className="bw-section-eyebrow" style={{ color: '#a1a1aa' }}>
                    Contact &amp; Support
                  </span>
                  <h2 className="bw-heading-lg mb-3">
                    Ready to Manage Your Hostel Digitally?
                  </h2>
                  <p className="mb-4" style={{ color: '#d4d4d8', maxWidth: 520 }}>
                    Create your administrator account to explore the live dashboard, or contact the
                    hostel administration desk for documentation and assistance.
                  </p>

                  <div className="row g-3">
                    <div className="col-sm-6">
                      <div className="bw-contact-info-tile">
                        <div className="small fw-semibold mb-1" style={{ color: '#a1a1aa' }}>
                          Administration Email
                        </div>
                        <a
                          href="mailto:admin@velorahostel.edu"
                          className="fw-semibold text-white text-decoration-none"
                        >
                          admin@velorahostel.edu
                        </a>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="bw-contact-info-tile">
                        <div className="small fw-semibold mb-1" style={{ color: '#a1a1aa' }}>
                          Office Hours
                        </div>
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
                      <Link to="/signup" className="bw-btn-primary py-2">
                        Get Started &mdash; Sign Up
                      </Link>
                      <Link to="/signin" className="bw-btn-outline py-2">
                        Sign In to Dashboard
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
