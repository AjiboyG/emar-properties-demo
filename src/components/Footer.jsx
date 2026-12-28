import { Link } from 'react-router-dom';
import Brand from './Brand.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { CURRENCY_NOTE } from '../data/seed.js';

export default function Footer() {
  const { settings } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand dark />
          <p className="footer-blurb">
            A calm, considered property showcase for prime addresses across Lagos and Abuja. Every listing is presented
            with the detail a serious buyer or tenant needs.
          </p>
          {settings.demoNoticeEnabled && <p className="footer-notice">{settings.demoNotice}</p>}
        </div>

        <div className="footer-col">
          <h3 className="footer-title">Explore</h3>
          <ul className="footer-links">
            <li>
              <Link to="/listings">All listings</Link>
            </li>
            <li>
              <Link to="/listings?txn=sale">For sale</Link>
            </li>
            <li>
              <Link to="/listings?txn=rent">For rent</Link>
            </li>
            <li>
              <Link to="/listings?txn=shortlet">Shortlets</Link>
            </li>
            <li>
              <Link to="/saved">Saved shortlist</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-title">Company</h3>
          <ul className="footer-links">
            <li>
              <Link to="/services">Services</Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/contact#faq">Questions</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-title">Offices and contact</h3>
          <ul className="footer-contact">
            {settings.offices.map((office) => (
              <li key={office}>
                <Icon name="pin" size={16} />
                <span>{office}</span>
              </li>
            ))}
            <li>
              <Icon name="mail" size={16} />
              <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>
            </li>
            <li>
              <Icon name="phone" size={16} />
              <a href={`tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`}>{settings.contact.phone}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-base">
        <p className="footer-rates">
          {CURRENCY_NOTE} Demo rates: ₦{Number(settings.rates.USD).toLocaleString('en-US')} per $1 and ₦
          {Number(settings.rates.GBP).toLocaleString('en-US')} per £1.
        </p>
        <p className="footer-credit">{settings.credit}</p>
        <div className="footer-meta">
          <span>© {year} {settings.brand}. Placeholder demo for evaluation.</span>
          <Link to="/admin" className="admin-entry">
            Demo admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
