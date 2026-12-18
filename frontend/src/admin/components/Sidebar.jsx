import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clearAuthSession, getAuthUser, getInitials } from '../../services/api';

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    to: '/students',
    label: 'Students',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    to: '/rooms',
    label: 'Rooms',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 7v11m0-4h18m0 4v-8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
        <path d="M7 11V8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3" />
      </svg>
    ),
  },
  {
    to: '/allocations',
    label: 'Allocations',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
];

function Sidebar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const user = getAuthUser();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/signin', {
      replace: true,
      state: { infoMessage: 'You have been logged out safely.' },
    });
  };

  const renderLinks = (onItemClick) => (
    <nav className="d-flex flex-column gap-1" aria-label="Admin navigation">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onItemClick}
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
        >
          <span aria-hidden="true" className="d-inline-flex">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile Responsive Top Bar */}
      <div className="d-lg-none admin-mobile-header px-3 py-3">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <span
              className="velora-brand-mark"
              style={{ width: 32, height: 32, backgroundColor: '#1D4ED8' }}
              aria-hidden="true"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
              </svg>
            </span>
            <span className="fw-bold fs-5 text-white">Velora Admin</span>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-light px-3"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 pt-3 border-top border-secondary border-opacity-25 velora-fade-in">
            {renderLinks(() => setMobileMenuOpen(false))}
            {user && (
              <div className="d-flex align-items-center gap-2 px-2 py-2 mt-3 rounded-2 bg-white bg-opacity-10">
                <span className="velora-avatar velora-avatar-navy">{getInitials(user.fullName)}</span>
                <div className="min-w-0">
                  <div className="small fw-semibold text-white text-truncate">{user.fullName}</div>
                  <div className="small text-white-50 text-truncate">{user.email}</div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-light btn-sm w-100 mt-3"
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="admin-sidebar admin-sidebar-desktop">
        <div className="admin-sidebar-brand">
          <div className="d-flex align-items-center gap-2">
            <span
              className="velora-brand-mark"
              style={{ width: 34, height: 34, backgroundColor: '#1D4ED8' }}
              aria-hidden="true"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </span>
            <div>
              <div className="fw-bold fs-5 text-white lh-1">Velora</div>
              <small className="text-white-50" style={{ fontSize: '0.75rem' }}>
                Hostel Admin Portal
              </small>
            </div>
          </div>
        </div>

        <div className="p-3 flex-grow-1">
          <div className="admin-sidebar-section-label">Management</div>
          {renderLinks(undefined)}
        </div>

        <div className="admin-sidebar-footer">
          {user && (
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="velora-avatar velora-avatar-navy" aria-hidden="true">
                {getInitials(user.fullName)}
              </span>
              <div className="min-w-0">
                <div className="small fw-semibold text-white text-truncate">{user.fullName}</div>
                <div className="small text-white-50 text-truncate" style={{ fontSize: '0.75rem' }}>
                  {user.email}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
