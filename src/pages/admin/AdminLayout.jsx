import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Brand from '../../components/Brand.jsx';
import CurrencySwitch from '../../components/CurrencySwitch.jsx';
import Icon from '../../lib/icons.jsx';
import { DemoNotice } from '../../components/Layout.jsx';
import { lockAdmin, useStore } from '../../data/store.js';
import { EASE_EDITORIAL, SPRING_SNAPPY, SPRING_TACTILE } from '../../components/Motion.jsx';

const NAV = [
  { to: '/admin', label: 'Overview', icon: 'chart', end: true },
  { to: '/admin/listings', label: 'Listings', icon: 'building', end: true },
  { to: '/admin/listings/new', label: 'Add listing', icon: 'plus', end: true },
  { to: '/admin/enquiries', label: 'Enquiries', icon: 'message' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  { to: '/admin/data', label: 'Data', icon: 'database' },
];

function currentSectionLabel(pathname) {
  if (pathname === '/admin') return 'Overview';
  if (pathname === '/admin/listings/new') return 'Add listing';
  if (pathname.startsWith('/admin/listings')) return 'Listings';
  if (pathname.startsWith('/admin/enquiries')) return 'Enquiries';
  if (pathname.startsWith('/admin/settings')) return 'Settings';
  if (pathname.startsWith('/admin/data')) return 'Data';
  return 'Admin console';
}

export default function AdminLayout() {
  const { enquiries } = useStore();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const newCount = enquiries.filter((e) => e.status === 'new').length;
  const sectionLabel = currentSectionLabel(pathname);

  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('overlay-open', sidebarOpen);
    return () => document.body.classList.remove('overlay-open');
  }, [sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') setSidebarOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  function renderNavItems(onSelect) {
    return (
      <nav className="admin-nav" aria-label="Admin sections">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
            {item.label === 'Enquiries' && newCount > 0 && (
              <motion.span
                key={newCount}
                className="count-badge"
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={SPRING_TACTILE}
              >
                {newCount}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>
    );
  }

  function renderFooterActions(onSelect) {
    return (
      <div className="admin-side-foot">
        <a
          href={import.meta.env.BASE_URL}
          className="admin-nav-link"
          target="_blank"
          rel="noreferrer"
          aria-label="View public site in a new tab"
          title="View public site"
          onClick={onSelect}
        >
          <Icon name="external" size={18} />
          <span>View public site</span>
        </a>
        <motion.button
          type="button"
          className="admin-nav-link admin-lock-btn"
          onClick={() => {
            onSelect?.();
            lockAdmin();
          }}
          aria-label="Lock console"
          title="Lock console"
          whileTap={{ scale: 0.97 }}
          transition={SPRING_SNAPPY}
        >
          <Icon name="logout" size={18} />
          <span>Lock console</span>
        </motion.button>
        <p className="fine-print">Demo data is saved in this browser only.</p>
      </div>
    );
  }

  return (
    <div className="admin-site">
      <DemoNotice inAdmin />
      <div className={`admin-shell ${desktopCollapsed ? 'is-collapsed' : ''}`}>
        {/* Desktop persistent slide-toggle sidebar */}
        <aside className="admin-side admin-side-desktop" aria-label="Admin sidebar">
          <div className="admin-side-brand">
            <div className="admin-side-brand-row">
              <Brand to="/admin" compact dark />
              <motion.button
                type="button"
                className="admin-side-toggle"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                onClick={() => setDesktopCollapsed(true)}
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
              >
                <Icon name="chevron-left" size={18} />
              </motion.button>
            </div>
            <span className="admin-side-label">Admin console</span>
          </div>

          {renderNavItems()}
          {renderFooterActions()}
        </aside>

        <div className="admin-content-col">
          {/* Top bar with slide-out menu button */}
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <motion.button
                type="button"
                className="admin-menu-trigger admin-menu-trigger-mobile"
                aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
                aria-expanded={sidebarOpen}
                aria-controls="admin-slide-menu"
                onClick={() => setSidebarOpen((v) => !v)}
                whileTap={{ scale: 0.92 }}
                transition={SPRING_SNAPPY}
              >
                <Icon name={sidebarOpen ? 'close' : 'menu'} size={20} />
              </motion.button>
              {desktopCollapsed && (
                <motion.button
                  type="button"
                  className="admin-menu-trigger admin-menu-trigger-desktop"
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  onClick={() => setDesktopCollapsed(false)}
                  whileTap={{ scale: 0.92 }}
                  transition={SPRING_SNAPPY}
                >
                  <Icon name="menu" size={20} />
                </motion.button>
              )}
              <div className="admin-topbar-title">
                <span className="admin-topbar-kicker">Admin</span>
                <strong>{sectionLabel}</strong>
              </div>
            </div>

            <div className="admin-topbar-right">
              <CurrencySwitch label="Admin display currency" />
              <motion.button
                type="button"
                className="icon-btn"
                onClick={lockAdmin}
                aria-label="Lock console"
                title="Lock console"
                whileTap={{ scale: 0.92 }}
                transition={SPRING_SNAPPY}
              >
                <Icon name="logout" size={18} />
              </motion.button>
            </div>
          </header>

          <main className="admin-main">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>

      {/* Mobile / tablet slide-out sidebar menu */}
      {createPortal(
        <AnimatePresence>
          {sidebarOpen && (
            <div className="admin-drawer-layer">
              <motion.button
                type="button"
                className="drawer-backdrop"
                aria-label="Close admin menu"
                onClick={() => setSidebarOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              />
              <motion.aside
                id="admin-slide-menu"
                className="admin-side admin-side-drawer"
                aria-label="Admin menu"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              >
                <div className="admin-side-brand">
                  <div className="admin-side-brand-row">
                    <Brand to="/admin" compact dark />
                    <motion.button
                      type="button"
                      className="admin-side-toggle"
                      aria-label="Close admin menu"
                      onClick={() => setSidebarOpen(false)}
                      whileTap={{ scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                    >
                      <Icon name="close" size={19} />
                    </motion.button>
                  </div>
                  <span className="admin-side-label">Admin console</span>
                </div>

                {renderNavItems(() => setSidebarOpen(false))}
                {renderFooterActions(() => setSidebarOpen(false))}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
