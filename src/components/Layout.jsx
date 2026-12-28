import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import MobileTabBar from './MobileTabBar.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { EASE_EDITORIAL, SPRING_SNAPPY, ScrollProgressBar, ScrollReveal } from './Motion.jsx';

export function DemoNotice({ inAdmin = false }) {
  const { settings } = useStore();
  if (!settings.demoNoticeEnabled) return null;
  return (
    <div className={`demo-bar ${inAdmin ? 'demo-bar-admin' : ''}`} role="note" aria-label="Demo notice">
      <div className="container demo-bar-inner">
        <span className="demo-tag">Demo from Riel</span>
        <p>{settings.demoNotice}</p>
      </div>
    </div>
  );
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
        else window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }, 90);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash]);
  return null;
}

export function PageHero({ eyebrow, title, intro, children }) {
  return (
    <section className="page-hero">
      <motion.div
        className="container"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, ease: EASE_EDITORIAL }}
      >
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {intro && <p className="page-intro">{intro}</p>}
        {children}
      </motion.div>
    </section>
  );
}

export function CtaBand() {
  const { settings } = useStore();
  return (
    <section className="section cta-section">
      <div className="container">
        <ScrollReveal className="cta-band" y={24}>
          <div className="cta-band-copy">
            <p className="eyebrow eyebrow-light">Start a conversation</p>
            <h2 className="cta-title">Tell us what home should feel like.</h2>
            <p className="cta-text">
              Share your preferred corridor, budget and timing. An advisor will reply with a shortlist and a clear view
              of costs, usually within one business day.
            </p>
          </div>
          <div className="cta-band-actions">
            <motion.a
              href={`mailto:${settings.contact.email}`}
              className="btn btn-light"
              whileHover={{ y: -2, scale: 1.015 }}
              whileTap={{ scale: 0.965 }}
              transition={SPRING_SNAPPY}
            >
              <Icon name="mail" size={18} />
              <span>Email an advisor</span>
            </motion.a>
            <motion.a
              href={`tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`}
              className="btn btn-ghost-light"
              whileHover={{ y: -2, scale: 1.015 }}
              whileTap={{ scale: 0.965 }}
              transition={SPRING_SNAPPY}
            >
              <Icon name="phone" size={18} />
              <span>{settings.contact.phone}</span>
            </motion.a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default function PublicLayout() {
  return (
    <div className="site">
      <ScrollToTop />
      <ScrollProgressBar />
      <DemoNotice />
      <Header />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
