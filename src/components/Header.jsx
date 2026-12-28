import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Link, useLocation } from 'react-router-dom';
import Brand from './Brand.jsx';
import CurrencySwitch from './CurrencySwitch.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';

const NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/listings', label: 'Listings', icon: 'listings' },
  { to: '/services', label: 'Services', icon: 'services' },
  { to: '/about', label: 'About', icon: 'building' },
  { to: '/contact', label: 'Contact', icon: 'mail' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { saved, settings } = useStore();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    return () => document.body.classList.remove('menu-open');
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />

        <nav className="main-nav" aria-label="Main navigation">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <CurrencySwitch />
          <Link to="/saved" className="header-save" aria-label={`Saved shortlist, ${saved.length} saved`}>
            <Icon name="heart" size={19} filled={saved.length > 0} />
            <span>Shortlist</span>
            {saved.length > 0 && <span className="count-badge">{saved.length}</span>}
          </Link>
          <Link to="/contact" className="btn btn-primary btn-sm">
            Book a viewing
          </Link>
        </div>

        <div className="header-mobile-tools">
          <CurrencySwitch label="Display currency (mobile)" />
          <button
            type="button"
            className="menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {open &&
        createPortal(
        <div className="mobile-menu-layer">
          <button type="button" className="mobile-menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside id="mobile-menu" className="mobile-menu" aria-label="Site menu">
            <div className="mobile-menu-head">
              <Brand compact />
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <Icon name={item.icon} size={19} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
              <NavLink
                to="/saved"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
                onClick={() => setOpen(false)}
              >
                <Icon name="heart" size={19} filled={saved.length > 0} />
                <span>Saved shortlist</span>
                {saved.length > 0 && <span className="count-badge">{saved.length}</span>}
              </NavLink>
            </nav>
            <div className="mobile-menu-foot">
              <Link to="/contact" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                Book a viewing
              </Link>
              <p className="fine-print">
                {settings.contact.email}
                <br />
                {settings.contact.phone}
              </p>
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </header>
  );
}
