import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { isTokenValid, saveAuthSession, signinAdmin } from '../../services/api';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function Signin() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(location.state?.errorMessage || '');
  const [info, setInfo] = useState(
    location.state?.successMessage || location.state?.infoMessage || ''
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isTokenValid()) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const validateSingleField = (name, value) => {
    if (name === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address.';
      return '';
    }
    if (name === 'password') {
      if (!value) return 'Password is required.';
      return '';
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateSingleField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setFieldErrors((prev) => ({ ...prev, [name]: validateSingleField(name, value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');

    const nextErrors = {
      email: validateSingleField('email', formData.email),
      password: validateSingleField('password', formData.password),
    };
    setFieldErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      setError('Please enter valid sign-in credentials.');
      return;
    }

    setLoading(true);
    try {
      const response = await signinAdmin({
        email: formData.email.trim(),
        password: formData.password,
      });

      saveAuthSession(response.token, response.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="velora-public d-flex flex-column min-vh-100">
      <Navbar />

      <main className="bw-auth-wrapper">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10 col-xl-9">
              <motion.div
                className="bw-auth-shell"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="row g-0">
                  {/* Left Obsidian Brand Panel */}
                  <div className="col-md-5">
                    <div className="bw-auth-aside">
                      <div>
                        <span className="bw-auth-pill mb-3">Protected Access</span>
                        <h3 className="fw-bold mb-3">Welcome Back to Velora</h3>
                        <p className="small mb-4" style={{ color: '#a1a1aa' }}>
                          Sign in to your hostel administrator workspace to review live occupancy
                          statistics, manage students, and allocate available beds.
                        </p>

                        <ul className="bw-auth-aside-list">
                          <li className="bw-auth-aside-item">
                            <span className="bw-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Real-time Dashboard KPI overview</span>
                          </li>
                          <li className="bw-auth-aside-item">
                            <span className="bw-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Instant student &amp; room search</span>
                          </li>
                          <li className="bw-auth-aside-item">
                            <span className="bw-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Automatic capacity synchronization</span>
                          </li>
                        </ul>
                      </div>

                      <div className="pt-4 mt-4 border-top border-white border-opacity-10 small" style={{ color: '#a1a1aa' }}>
                        JWT Token Secured Session
                      </div>
                    </div>
                  </div>

                  {/* Right Monochrome Form Pane */}
                  <div className="col-md-7">
                    <div className="bw-auth-form-pane">
                      <h2 className="fw-bold mb-1">Admin Sign In</h2>
                      <p className="text-secondary small mb-4">
                        Enter your registered administrator email and password.
                      </p>

                      {info && (
                        <div className="velora-alert velora-alert-success" role="alert">
                          <span>{info}</span>
                        </div>
                      )}

                      {error && (
                        <div className="velora-alert velora-alert-danger" role="alert">
                          <span>{error}</span>
                        </div>
                      )}

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                          <label htmlFor="signinEmail" className="velora-label">
                            Email Address <span className="text-danger">*</span>
                          </label>
                          <input
                            id="signinEmail"
                            type="email"
                            name="email"
                            autoComplete="email"
                            className={`form-control velora-input ${
                              fieldErrors.email ? 'is-invalid' : ''
                            }`}
                            placeholder="admin@velorahostel.edu"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-describedby="signinEmail-error"
                            required
                          />
                          {fieldErrors.email && (
                            <div id="signinEmail-error" className="velora-field-error">
                              {fieldErrors.email}
                            </div>
                          )}
                        </div>

                        <div className="mb-4">
                          <label htmlFor="signinPassword" className="velora-label">
                            Password <span className="text-danger">*</span>
                          </label>
                          <div className="input-group">
                            <input
                              id="signinPassword"
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              autoComplete="current-password"
                              className={`form-control velora-input ${
                                fieldErrors.password ? 'is-invalid' : ''
                              }`}
                              placeholder="Enter your password"
                              value={formData.password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              aria-describedby="signinPassword-error"
                              required
                            />
                            <button
                              type="button"
                              className="btn bw-password-toggle"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              {showPassword ? 'Hide' : 'Show'}
                            </button>
                          </div>
                          {fieldErrors.password && (
                            <div id="signinPassword-error" className="velora-field-error">
                              {fieldErrors.password}
                            </div>
                          )}
                        </div>

                        <motion.button
                          type="submit"
                          className="bw-btn-primary w-100 py-2"
                          disabled={loading}
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                        >
                          {loading ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm"
                                role="status"
                                aria-hidden="true"
                              />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            'Sign In to Dashboard'
                          )}
                        </motion.button>
                      </form>

                      <p className="text-center small text-secondary mt-4 mb-0">
                        Don&apos;t have an admin account?{' '}
                        <Link to="/signup" className="bw-inline-link">
                          Get Started
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Signin;
