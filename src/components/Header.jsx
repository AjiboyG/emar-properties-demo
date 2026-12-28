import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Brand from './Brand.jsx';
import CurrencySwitch from './CurrencySwitch.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { EASE_EDITORIAL, ReactiveLink, SPRING_SNAPPY, SPRING_TACTILE } from './Motion.jsx';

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
            {saved.length > 0 && (
              <motion.span
                key={saved.length}
                className="count-badge"
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={SPRING_TACTILE}
              >
                {saved.length}
              </motion.span>
            )}
          </Link>
          <ReactiveLink to="/contact" className="btn btn-primary btn-sm">
            Book a viewing
          </ReactiveLink>
        </div>

        <div className="header-mobile-tools">
          <CurrencySwitch label="Display currency (mobile)" />
          <motion.button
            type="button"
            className="menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </motion.button>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="mobile-menu-layer">
              <motion.button
                type="button"
                className="mobile-menu-backdrop"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              />
              <motion.aside
                id="mobile-menu"
                className="mobile-menu"
                aria-label="Site menu"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
              >
                <div className="mobile-menu-head">
                  <Brand compact />
                  <motion.button
                    type="button"
                    className="icon-btn"
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                    whileTap={{ scale: 0.9 }}
                    transition={SPRING_SNAPPY}
                  >
                    <Icon name="close" size={20} />
                  </motion.button>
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
                  <ReactiveLink to="/contact" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                    Book a viewing
                  </ReactiveLink>
                  <p className="fine-print">
                    {settings.contact.email}
                    <br />
                    {settings.contact.phone}
                  </p>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}
