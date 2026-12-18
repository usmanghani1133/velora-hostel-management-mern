import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { saveAuthSession, signinAdmin } from '../services/api';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function Signin() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state || {};

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(routeState.errorMessage || '');
  const [info, setInfo] = useState(routeState.successMessage || routeState.infoMessage || '');
  const [loading, setLoading] = useState(false);

  const validateSingleField = (name, value) => {
    if (name === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address.';
    }
    if (name === 'password') {
      if (!value) return 'Password is required.';
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateSingleField(name, value),
      }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateSingleField(name, value),
    }));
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
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <main className="velora-auth-wrapper">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10 col-xl-9">
              <div className="velora-auth-shell">
                <div className="row g-0">
                  {/* Left Brand Panel */}
                  <div className="col-md-5">
                    <div className="velora-auth-aside">
                      <div>
                        <span className="velora-pill mb-3" style={{ backgroundColor: 'rgba(29, 78, 216, 0.35)', color: '#BFDBFE' }}>
                          Protected Access
                        </span>
                        <h3 className="text-white fw-bold mb-3">
                          Welcome Back to Velora
                        </h3>
                        <p className="small mb-4" style={{ color: '#CBD5E1' }}>
                          Sign in to your hostel administrator workspace to review live occupancy
                          statistics, manage students, and allocate available beds.
                        </p>

                        <ul className="velora-auth-aside-list">
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Real-time Dashboard KPI overview</span>
                          </li>
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Instant student &amp; room search</span>
                          </li>
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Automatic capacity synchronization</span>
                          </li>
                        </ul>
                      </div>

                      <div className="pt-4 mt-4 border-top border-white border-opacity-10 small text-white-50">
                        JWT Token Secured Session
                      </div>
                    </div>
                  </div>

                  {/* Right Form Pane */}
                  <div className="col-md-7">
                    <div className="velora-auth-form-pane">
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
                              className="btn velora-password-toggle"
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

                        <button
                          type="submit"
                          className="btn btn-navy w-100 py-2"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                              />
                              Signing In...
                            </>
                          ) : (
                            'Sign In to Dashboard'
                          )}
                        </button>
                      </form>

                      <p className="text-center small text-secondary mt-4 mb-0">
                        Don&apos;t have an admin account?{' '}
                        <Link
                          to="/signup"
                          className="fw-semibold text-decoration-none"
                          style={{ color: '#1D4ED8' }}
                        >
                          Get Started
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Signin;
