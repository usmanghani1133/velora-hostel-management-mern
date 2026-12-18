import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { signupAdmin } from '../services/api';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const getPasswordStrength = (password) => {
  if (!password) return { label: '', width: '0%', color: 'transparent' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8 && /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', width: '33%', color: '#DC2626' };
  if (score === 2) return { label: 'Fair', width: '66%', color: '#D97706' };
  return { label: 'Strong', width: '100%', color: '#16A34A' };
};

function Signup() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const validateSingleField = (name, value, currentData = formData) => {
    if (name === 'fullName') {
      if (!value.trim()) return 'Full name is required.';
      if (value.trim().length < 2) return 'Full name must be at least 2 characters.';
    }
    if (name === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address.';
    }
    if (name === 'password') {
      if (!value) return 'Password is required.';
      if (value.length < 6) return 'Password must be at least 6 characters.';
    }
    if (name === 'confirmPassword') {
      if (!value) return 'Please confirm your password.';
      if (value !== currentData.password) return 'Passwords do not match.';
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateSingleField(name, value, updated),
      }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateSingleField(name, value, formData),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const nextErrors = {
      fullName: validateSingleField('fullName', formData.fullName),
      email: validateSingleField('email', formData.email),
      password: validateSingleField('password', formData.password),
      confirmPassword: validateSingleField('confirmPassword', formData.confirmPassword),
    };
    setFieldErrors(nextErrors);

    const firstError = Object.values(nextErrors).find(Boolean);
    if (firstError) {
      setError('Please fix the highlighted fields below before submitting.');
      return;
    }

    setLoading(true);
    try {
      const response = await signupAdmin({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      setSuccess(response.message || 'Registration successful! Redirecting to Sign In...');
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = setTimeout(() => {
        navigate('/signin', {
          state: {
            successMessage: 'Account created successfully! Please sign in with your credentials.',
          },
        });
      }, 900);
    } catch (err) {
      setError(err.message || 'Failed to register account.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(formData.password);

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
                          Admin Onboarding
                        </span>
                        <h3 className="text-white fw-bold mb-3">
                          Velora Hostel Management
                        </h3>
                        <p className="small mb-4" style={{ color: '#CBD5E1' }}>
                          Create an administrator account to unlock real-time student management,
                          room capacity tracking, and conflict-free bed allocations.
                        </p>

                        <ul className="velora-auth-aside-list">
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Passwords hashed securely with bcryptjs</span>
                          </li>
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Stateless JWT session protection</span>
                          </li>
                          <li className="velora-auth-aside-item">
                            <span className="velora-auth-aside-check" aria-hidden="true">✓</span>
                            <span>Direct persistence in local MongoDB</span>
                          </li>
                        </ul>
                      </div>

                      <div className="pt-4 mt-4 border-top border-white border-opacity-10 small text-white-50">
                        Single-Admin Educational Portal
                      </div>
                    </div>
                  </div>

                  {/* Right Form Pane */}
                  <div className="col-md-7">
                    <div className="velora-auth-form-pane">
                      <h2 className="fw-bold mb-1">Create Admin Account</h2>
                      <p className="text-secondary small mb-4">
                        Fill in your details below to register for the Velora dashboard.
                      </p>

                      {error && (
                        <div className="velora-alert velora-alert-danger" role="alert">
                          <span>{error}</span>
                        </div>
                      )}

                      {success && (
                        <div className="velora-alert velora-alert-success" role="alert">
                          <span>{success}</span>
                        </div>
                      )}

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                          <label htmlFor="fullName" className="velora-label">
                            Full Name <span className="text-danger">*</span>
                          </label>
                          <input
                            id="fullName"
                            type="text"
                            name="fullName"
                            autoComplete="name"
                            className={`form-control velora-input ${
                              fieldErrors.fullName ? 'is-invalid' : ''
                            }`}
                            placeholder="e.g., Usman Tariq"
                            value={formData.fullName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-describedby="fullName-error"
                            required
                          />
                          {fieldErrors.fullName && (
                            <div id="fullName-error" className="velora-field-error">
                              {fieldErrors.fullName}
                            </div>
                          )}
                        </div>

                        <div className="mb-3">
                          <label htmlFor="email" className="velora-label">
                            Email Address <span className="text-danger">*</span>
                          </label>
                          <input
                            id="email"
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
                            aria-describedby="email-error"
                            required
                          />
                          {fieldErrors.email && (
                            <div id="email-error" className="velora-field-error">
                              {fieldErrors.email}
                            </div>
                          )}
                        </div>

                        <div className="mb-3">
                          <label htmlFor="password" className="velora-label">
                            Password <span className="text-danger">*</span>
                          </label>
                          <div className="input-group">
                            <input
                              id="password"
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              autoComplete="new-password"
                              className={`form-control velora-input ${
                                fieldErrors.password ? 'is-invalid' : ''
                              }`}
                              placeholder="Minimum 6 characters"
                              value={formData.password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              aria-describedby="password-error"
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
                          {formData.password && (
                            <div className="mt-1">
                              <div className="velora-strength-meter">
                                <div
                                  className="velora-strength-bar"
                                  style={{ width: strength.width, backgroundColor: strength.color }}
                                />
                              </div>
                              <small className="text-secondary" style={{ fontSize: '0.75rem' }}>
                                Strength: <strong style={{ color: strength.color }}>{strength.label}</strong>
                              </small>
                            </div>
                          )}
                          {fieldErrors.password && (
                            <div id="password-error" className="velora-field-error">
                              {fieldErrors.password}
                            </div>
                          )}
                        </div>

                        <div className="mb-4">
                          <label htmlFor="confirmPassword" className="velora-label">
                            Confirm Password <span className="text-danger">*</span>
                          </label>
                          <div className="input-group">
                            <input
                              id="confirmPassword"
                              type={showConfirmPassword ? 'text' : 'password'}
                              name="confirmPassword"
                              autoComplete="new-password"
                              className={`form-control velora-input ${
                                fieldErrors.confirmPassword ? 'is-invalid' : ''
                              }`}
                              placeholder="Re-enter your password"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              aria-describedby="confirmPassword-error"
                              required
                            />
                            <button
                              type="button"
                              className="btn velora-password-toggle"
                              onClick={() => setShowConfirmPassword((prev) => !prev)}
                              aria-label={
                                showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                              }
                            >
                              {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>
                          </div>
                          {fieldErrors.confirmPassword && (
                            <div id="confirmPassword-error" className="velora-field-error">
                              {fieldErrors.confirmPassword}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="btn btn-royal w-100 py-2"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                              />
                              Creating Account...
                            </>
                          ) : (
                            'Create Admin Account'
                          )}
                        </button>
                      </form>

                      <p className="text-center small text-secondary mt-4 mb-0">
                        Already have an admin account?{' '}
                        <Link
                          to="/signin"
                          className="fw-semibold text-decoration-none"
                          style={{ color: '#1D4ED8' }}
                        >
                          Sign In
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

export default Signup;
