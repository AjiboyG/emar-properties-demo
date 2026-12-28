import { Link } from 'react-router-dom';
import { useStore } from '../data/store.js';

export default function Brand({ dark = false, to = '/', compact = false }) {
  const { settings } = useStore();
  return (
    <Link to={to} className={`brand ${dark ? 'brand-dark' : ''} ${compact ? 'brand-compact' : ''}`} aria-label={`${settings.brand} home`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="30" height="30">
          <rect width="32" height="32" rx="4" fill="currentColor" />
          <path d="M7 25V12l9-5 9 5v13M12 25v-8h8v8M16 7v6" fill="none" stroke="#FFFFFF" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name">{settings.brand}</span>
        {!compact && <span className="brand-sub">{settings.tagline}</span>}
      </span>
    </Link>
  );
}
