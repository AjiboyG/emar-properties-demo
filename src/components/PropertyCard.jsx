import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Img from './Img.jsx';
import Icon from '../lib/icons.jsx';
import { useStore, toggleSaved } from '../data/store.js';
import { formatPrice, listingPill, listingArea } from '../lib/format.js';
import { EASE_EDITORIAL, SPRING_TACTILE, VIEWPORT_ONCE } from './Motion.jsx';

export default function PropertyCard({ listing, variant = 'grid', index = 0 }) {
  const { saved, ui, settings } = useStore();
  const isSaved = saved.includes(listing.id);
  const pill = listingPill(listing);
  const href = `/listings/${listing.id}`;

  return (
    <motion.article
      className={`pcard pcard-${variant}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.5, delay: Math.min(index % 6, 5) * 0.045, ease: EASE_EDITORIAL }}
      whileTap={{ scale: 0.992 }}
    >
      <div className="pcard-media">
        <Img
          src={listing.photos[0]}
          alt={listing.title}
          width={variant === 'list' ? 640 : 720}
          className="pcard-img"
        />
        <span className="pcard-media-scrim" aria-hidden="true" />
        <span className={`pill pill-${pill.tone}`}>{pill.label}</span>
        <motion.button
          type="button"
          className={`save-btn ${isSaved ? 'is-saved' : ''}`}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${listing.title} from saved shortlist` : `Save ${listing.title} to shortlist`}
          title={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
          onClick={() => toggleSaved(listing.id)}
          whileHover={{ scale: 1.09 }}
          whileTap={{ scale: 0.84 }}
          animate={isSaved ? { scale: [1, 1.22, 0.96, 1] } : { scale: 1 }}
          transition={SPRING_TACTILE}
        >
          <Icon name="heart" size={18} filled={isSaved} />
        </motion.button>
        {listing.titleDocument && (
          <span className="pcard-doc-tag" aria-label={`Title document: ${listing.titleDocument}`}>
            {listing.titleDocument}
          </span>
        )}
      </div>
      <div className="pcard-body">
        <p className="pcard-loc">
          <Icon name="pin" size={14} />
          <span>{listingArea(listing)}</span>
        </p>
        <h3 className="pcard-title">
          <Link to={href} className="pcard-link">
            {listing.title}
          </Link>
        </h3>
        <p className="pcard-price">{formatPrice(listing, ui.currency, settings.rates)}</p>
        <ul className="pcard-specs" aria-label="Key details">
          {listing.beds > 0 && (
            <li>
              <Icon name="bed" size={15} />
              <span>
                {listing.beds}
                <span className="pcard-spec-word"> beds</span>
                <span className="pcard-spec-abbr" aria-hidden="true"> bd</span>
              </span>
            </li>
          )}
          {listing.baths > 0 && (
            <li>
              <Icon name="bath" size={15} />
              <span>
                {listing.baths}
                <span className="pcard-spec-word"> baths</span>
                <span className="pcard-spec-abbr" aria-hidden="true"> ba</span>
              </span>
            </li>
          )}
          <li>
            <Icon name="area" size={15} />
            <span>
              {Number(listing.sqm).toLocaleString('en-US')}
              <span className="pcard-spec-word"> sqm</span>
              <span className="pcard-spec-abbr" aria-hidden="true"> m²</span>
            </span>
          </li>
          {listing.parking > 0 && (
            <li className="pcard-spec-parking">
              <Icon name="car" size={15} />
              <span>
                {listing.parking}
                <span className="pcard-spec-word"> parking</span>
              </span>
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
    </motion.article>
  );
}
