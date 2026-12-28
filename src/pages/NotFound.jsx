import { Link } from 'react-router-dom';
import Icon from '../lib/icons.jsx';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <div className="empty-state">
          <span className="empty-icon">
            <Icon name="map" size={26} />
          </span>
          <p className="eyebrow">Page not found</p>
          <h1>We could not find that page</h1>
          <p>
            The address may have changed or the link may be incomplete. Start again from the homepage or go straight to
            the property collection.
          </p>
          <div className="btn-row btn-row-center">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link to="/listings" className="btn btn-outline">
              Browse listings
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
