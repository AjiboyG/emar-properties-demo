import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { SPRING_TACTILE } from './Motion.jsx';

const TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/listings', label: 'Listings', icon: 'search' },
  { to: '/saved', label: 'Saved', icon: 'heart' },
  { to: '/services', label: 'Services', icon: 'services' },
  { to: '/contact', label: 'Contact', icon: 'mail' },
];

export default function MobileTabBar() {
  const { saved } = useStore();
  return (
    <nav className="tabbar" aria-label="Quick navigation">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => `tabbar-link ${isActive ? 'is-active' : ''}`}
        >
          <span className="tabbar-icon">
            <Icon name={tab.icon} size={21} filled={tab.icon === 'heart' && saved.length > 0} />
            {tab.icon === 'heart' && saved.length > 0 && (
              <motion.span
                key={saved.length}
                className="tabbar-badge"
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={SPRING_TACTILE}
              >
                {saved.length}
              </motion.span>
            )}
          </span>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
