import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const user = getAuthUser();
  const shouldReduceMotion = useReducedMotion();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/signin', {
      replace: true,
      state: { infoMessage: 'You have been logged out safely.' },
    });
  };

  const renderLinks = (onItemClick, isCompact = false) => (
    <nav className="d-flex flex-column gap-1" aria-label="Admin navigation">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onItemClick}
          title={isCompact ? item.label : undefined}
          className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
        >
          <span aria-hidden="true" className="d-inline-flex flex-shrink-0">
            {item.icon}
          </span>
          {!isCompact && <span>{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile Responsive Top Bar */}
      <div className="d-lg-none admin-mobile-header px-3 py-3">
        <div className="d-flex align-items-center justify-content-between">
          <Link to="/dashboard" className="d-flex align-items-center gap-2 text-decoration-none">
            <span className="admin-brand-mark" style={{ width: 32, height: 32 }} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </span>
            <span className="fw-bold fs-5 text-white">Velora Admin</span>
          </Link>

          <button
            type="button"
            className="btn btn-sm admin-logout-btn px-3"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              className="mt-3 pt-3 border-top border-white border-opacity-10 overflow-hidden"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderLinks(() => setMobileMenuOpen(false), false)}
              {user && (
                <div className="d-flex align-items-center gap-2 px-2 py-2 mt-3 rounded-2 bg-white bg-opacity-10">
                  <span className="velora-avatar velora-avatar-navy" aria-hidden="true">
                    {getInitials(user.fullName)}
                  </span>
                  <div className="flex-grow-1" style={{ minWidth: 0, overflow: 'hidden' }}>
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
                className="btn admin-logout-btn btn-sm w-100 mt-3 py-2"
              >
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Obsidian Collapsible Sidebar */}
      <aside
        className={`admin-sidebar admin-sidebar-desktop ${collapsed ? 'is-collapsed' : ''}`}
        aria-label="Sidebar"
      >
        <div className="admin-sidebar-brand">
          <Link
            to="/dashboard"
            className="d-flex align-items-center gap-2 text-decoration-none overflow-hidden"
            title="Velora Admin Dashboard"
          >
            <span className="admin-brand-mark" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 21v-6h6v6" />
              </svg>
            </span>
            {!collapsed && (
              <div>
                <div className="fw-bold fs-5 text-white lh-1">Velora</div>
                <small style={{ fontSize: '0.72rem', color: '#a1a1aa' }}>
                  Hostel Console
                </small>
              </div>
            )}
          </Link>

          <button
            type="button"
            className="admin-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              {collapsed ? (
                <polyline points="9 18 15 12 9 6" />
              ) : (
                <polyline points="15 18 9 12 15 6" />
              )}
            </svg>
          </button>
        </div>

        <div className="p-3 flex-grow-1">
          {!collapsed && <div className="admin-sidebar-section-label">Management</div>}
          {renderLinks(undefined, collapsed)}
        </div>

        <div className="admin-sidebar-footer">
          {user && !collapsed && (
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="velora-avatar velora-avatar-navy" aria-hidden="true">
                {getInitials(user.fullName)}
              </span>
              <div className="flex-grow-1" style={{ minWidth: 0, overflow: 'hidden' }}>
                <div className="small fw-semibold text-white text-truncate">{user.fullName}</div>
                <div className="small text-truncate" style={{ fontSize: '0.74rem', color: '#a1a1aa' }}>
                  {user.email}
                </div>
              </div>
            </div>
          )}

          <motion.button
            type="button"
            onClick={handleLogout}
            title="Logout"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
            className="btn admin-logout-btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!collapsed && <span>Logout</span>}
          </motion.button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
