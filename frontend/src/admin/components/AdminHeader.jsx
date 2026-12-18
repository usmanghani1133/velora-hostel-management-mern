import { getAuthUser, getInitials } from '../../services/api';

function AdminHeader({ title, breadcrumb, subtitle, actions }) {
  const user = getAuthUser();

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-inner">
        <div>
          <nav className="admin-breadcrumb" aria-label="Breadcrumb">
            <span>Velora Admin</span>
            <span aria-hidden="true">/</span>
            <span className="admin-breadcrumb-current">{breadcrumb}</span>
          </nav>
          <h1 className="admin-topbar-title">{title}</h1>
          <p className="admin-topbar-subtitle">
            {subtitle ||
              `Welcome back${user?.fullName ? `, ${user.fullName}` : ''}. Live MongoDB workspace.`}
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3">
          {actions}

          {user && (
            <div className="admin-profile-chip d-none d-md-inline-flex" title={user.email}>
              <span
                className="velora-avatar"
                style={{ width: 30, height: 30, fontSize: '0.72rem', backgroundColor: '#09090b', color: '#ffffff' }}
                aria-hidden="true"
              >
                {getInitials(user.fullName)}
              </span>
              <div className="lh-1 pe-1">
                <div className="fw-semibold" style={{ fontSize: '0.8rem', color: '#09090b' }}>
                  {user.fullName}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#71717a' }}>Administrator</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
