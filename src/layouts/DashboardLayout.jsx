import React, { useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { DaoVoteLogo, Icons } from '../components/common/Icons';
import { ConfirmDialog } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: Icons.Overview },
  { to: '/proposals', label: 'Proposals', icon: Icons.Proposals },
  { to: '/voting', label: 'Voting', icon: Icons.Voting },
  { to: '/results', label: 'Results', icon: Icons.Results },
  { to: '/verification', label: 'Verification', icon: Icons.Verification },
  { to: '/history', label: 'Vote History', icon: Icons.History },
  { to: '/audit', label: 'Audit Center', icon: Icons.Audit },
  { to: '/dsa-explorer', label: 'DSA Explorer', icon: Icons.DSA },
  { to: '/settings', label: 'Settings', icon: Icons.Settings },
];

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function DashboardLayout({ title, breadcrumbs = [], children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const displayName = profile?.full_name || user?.email || 'Voter';
  const initials = getInitials(profile?.full_name, user?.email);

  const handleLogout = async () => {
    setLogoutConfirmOpen(false);
    try {
      await signOut();
      addToast('Signed out successfully.', 'success');
      navigate('/login', { replace: true });
    } catch {
      addToast('Failed to sign out.', 'danger');
    }
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-header">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <DaoVoteLogo />
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <Icons.Close />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Governance</div>
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label">Verification &amp; DSA</div>
          {NAV_ITEMS.slice(4, 8).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label">Account</div>
          {NAV_ITEMS.slice(8).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            Stage 2: Supabase Connected
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {profile?.role === 'admin' ? 'Admin Role' : 'Voter Role'}
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Icons.Menu />
            </button>
            <div className="topbar-title-group">
              {breadcrumbs.length > 0 && (
                <div className="breadcrumbs" aria-label="Breadcrumb">
                  {breadcrumbs.map((crumb, idx) => (
                    <React.Fragment key={crumb.label}>
                      {idx > 0 && <span>/</span>}
                      {crumb.to ? (
                        <Link to={crumb.to} style={{ color: 'var(--text-muted)' }}>
                          {crumb.label}
                        </Link>
                      ) : (
                        <span>{crumb.label}</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
              <h1 className="topbar-title">{title}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0 10px' }}
              aria-label="Notifications"
              onClick={() => addToast('No new governance notifications.', 'info')}
            >
              <Icons.Bell />
            </button>

            <Link
              to="/settings"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-control)',
                backgroundColor: 'var(--bg-raised)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-sm)',
              }}
              title="Account Settings"
            >
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '9999px',
                  backgroundColor: 'var(--accent-blue-fill)',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                {initials}
              </span>
              <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayName}
              </span>
            </Link>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setLogoutConfirmOpen(true)}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="main-content page-enter" key={location.pathname}>
          {children}
        </main>
      </div>

      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to sign out of your DAO VOTE session?"
        confirmLabel="Sign Out"
        variant="danger"
      />
    </div>
  );
}
