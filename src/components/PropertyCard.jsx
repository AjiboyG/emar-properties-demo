import { Link } from 'react-router-dom';
import Img from './Img.jsx';
import Icon from '../lib/icons.jsx';
import { useStore, toggleSaved } from '../data/store.js';
import { formatPrice, listingPill, listingArea } from '../lib/format.js';

export default function PropertyCard({ listing, variant = 'grid' }) {
  const { saved, ui, settings } = useStore();
  const isSaved = saved.includes(listing.id);
  const pill = listingPill(listing);
  const href = `/listings/${listing.id}`;

  return (
    <article className={`pcard pcard-${variant}`}>
      <div className="pcard-media">
        <Link to={href} aria-label={`View ${listing.title}`} className="pcard-media-link">
          <Img
            src={listing.photos[0]}
            alt={listing.title}
            width={variant === 'list' ? 640 : 720}
            className="pcard-img"
          />
        </Link>
        <span className={`pill pill-${pill.tone}`}>{pill.label}</span>
        <button
          type="button"
          className={`save-btn ${isSaved ? 'is-saved' : ''}`}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${listing.title} from saved shortlist` : `Save ${listing.title} to shortlist`}
          title={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
          onClick={() => toggleSaved(listing.id)}
        >
          <Icon name="heart" size={18} filled={isSaved} />
        </button>
      </div>
      <div className="pcard-body">
        <p className="pcard-loc">
          <Icon name="pin" size={14} />
          <span>{listingArea(listing)}</span>
        </p>
        <h3 className="pcard-title">
          <Link to={href}>{listing.title}</Link>
        </h3>
        <p className="pcard-price">{formatPrice(listing, ui.currency, settings.rates)}</p>
        <ul className="pcard-specs" aria-label="Key details">
          {listing.beds > 0 && (
            <li>
              <Icon name="bed" size={16} />
              <span>{listing.beds} beds</span>
            </li>
          )}
          {listing.baths > 0 && (
            <li>
              <Icon name="bath" size={16} />
              <span>{listing.baths} baths</span>
            </li>
          )}
          <li>
            <Icon name="area" size={16} />
            <span>{Number(listing.sqm).toLocaleString('en-US')} sqm</span>
          </li>
          {listing.parking > 0 && (
            <li>
              <Icon name="car" size={16} />
              <span>{listing.parking} parking</span>
            </li>
          )}
        </ul>
        {variant === 'list' && (
          <div className="pcard-list-extra">
            <p className="pcard-desc">{listing.description}</p>
            <div className="pcard-list-meta">
              <span>
                <strong>Type:</strong> {listing.type}
              </span>
              <span>
                <strong>Title:</strong> {listing.titleDocument}
              </span>
              {listing.yearBuilt > 0 && (
                <span>
                  <strong>Built:</strong> {listing.yearBuilt}
                </span>
              )}
              <Link to={href} className="text-link">
                View property <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
