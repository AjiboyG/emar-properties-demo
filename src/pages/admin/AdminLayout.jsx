import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Brand from '../../components/Brand.jsx';
import Icon from '../../lib/icons.jsx';
import { DemoNotice } from '../../components/Layout.jsx';
import { lockAdmin, useStore } from '../../data/store.js';

const NAV = [
  { to: '/admin', label: 'Overview', icon: 'chart', end: true },
  { to: '/admin/listings', label: 'Listings', icon: 'building' },
  { to: '/admin/enquiries', label: 'Enquiries', icon: 'message' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  { to: '/admin/data', label: 'Data', icon: 'database' },
];

export default function AdminLayout() {
  const { enquiries } = useStore();
  const { pathname } = useLocation();
  const newCount = enquiries.filter((e) => e.status === 'new').length;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="admin-site">
      <DemoNotice inAdmin />
      <div className="admin-shell">
        <aside className="admin-side">
          <div className="admin-side-brand">
            <Brand to="/admin" compact dark />
            <span className="admin-side-label">Admin console</span>
          </div>

          <nav className="admin-nav" aria-label="Admin sections">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {item.label === 'Enquiries' && newCount > 0 && <span className="count-badge count-badge-dark">{newCount}</span>}
              </NavLink>
            ))}
          </nav>

          <div className="admin-side-foot">
            <a
              href={import.meta.env.BASE_URL}
              className="admin-nav-link"
              target="_blank"
              rel="noreferrer"
              aria-label="View public site in a new tab"
              title="View public site"
            >
              <Icon name="external" size={18} />
              <span>View public site</span>
            </a>
            <button
              type="button"
              className="admin-nav-link admin-lock-btn"
              onClick={lockAdmin}
              aria-label="Lock console"
              title="Lock console"
            >
              <Icon name="logout" size={18} />
              <span>Lock console</span>
            </button>
            <p className="fine-print">Demo data is saved in this browser only.</p>
          </div>
        </aside>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
