import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard.jsx';
import Icon from '../lib/icons.jsx';
import { toggleSaved, useStore } from '../data/store.js';
import { formatMoney, formatPrice, transactionLabel } from '../lib/format.js';

export default function Saved() {
  const { listings, saved, ui, settings } = useStore();
  const savedListings = saved
    .map((id) => listings.find((l) => l.id === id && l.status === 'live'))
    .filter(Boolean);
  const fmt = (amount) => formatMoney(amount, ui.currency, settings.rates);
  const rates = settings.rates;

  const statusLabel = (l) => {
    if (l.marketStatus === 'sold') return 'Sold';
    if (l.marketStatus === 'rented') return 'Rented';
    return transactionLabel(l.transaction);
  };

  const rows = [
    { label: 'Price', render: (l) => formatPrice(l, ui.currency, rates) },
    { label: 'Status', render: (l) => statusLabel(l) },
    { label: 'Property type', render: (l) => l.type },
    { label: 'Location', render: (l) => `${l.subArea}, ${l.location}` },
    { label: 'Bedrooms', render: (l) => (l.beds > 0 ? l.beds : 'Not applicable') },
    { label: 'Bathrooms', render: (l) => (l.baths > 0 ? l.baths : 'Not applicable') },
    { label: 'Floor area', render: (l) => `${Number(l.sqm).toLocaleString('en-US')} sqm` },
    { label: 'Parking', render: (l) => (l.parking > 0 ? `${l.parking} spaces` : 'Not applicable') },
    { label: 'Title document', render: (l) => l.titleDocument || 'Not stated' },
    { label: 'Year built', render: (l) => (l.yearBuilt > 0 ? l.yearBuilt : 'Not applicable') },
    { label: 'Service charge', render: (l) => (l.serviceCharge > 0 ? `${fmt(l.serviceCharge)} / year` : 'Not applicable') },
    { label: 'Caution fee', render: (l) => (l.cautionFee > 0 ? fmt(l.cautionFee) : 'Not applicable') },
  ];

  return (
    <>
      <section className="page-hero page-hero-compact">
        <div className="container">
          <p className="eyebrow">Saved shortlist</p>
          <h1 className="page-title">Your shortlist</h1>
          <p className="page-intro">
            Keep the homes that matter in one place, then compare them side by side on price, space and title. Your
            shortlist is stored in this browser for the demo.
          </p>
        </div>
      </section>

      <section className="section section-tight-top">
        <div className="container">
          {savedListings.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="heart" size={26} />
              </span>
              <h2>Your shortlist is empty</h2>
              <p>
                Tap the heart on any property card to save it here. You can shortlist as many homes as you like and
                compare them side by side.
              </p>
              <Link to="/listings" className="btn btn-primary">
                Browse listings
              </Link>
            </div>
          ) : (
            <>
              <div className="section-head section-head-tight">
                <div>
                  <h2 className="section-title section-title-sm">
                    {savedListings.length} saved {savedListings.length === 1 ? 'property' : 'properties'}
                  </h2>
                </div>
                <p className="section-note">
                  Currency: {ui.currency}. Currency conversions are demo estimates.
                </p>
              </div>

              <div className="cards-grid">
                {savedListings.map((listing) => (
                  <PropertyCard key={listing.id} listing={listing} />
                ))}
              </div>

              <div className="compare-block">
                <div className="section-head section-head-tight">
                  <div>
                    <p className="eyebrow">Side by side</p>
                    <h2 className="section-title section-title-sm">Compare your shortlist</h2>
                  </div>
                  <p className="section-note">Scroll the table sideways on a small screen to see every column.</p>
                </div>

                <div className="compare-scroll" tabIndex="0" role="region" aria-label="Shortlist comparison table">
                  <table className="compare-table">
                    <thead>
                      <tr>
                        <th scope="col">Attribute</th>
                        {savedListings.map((listing) => (
                          <th scope="col" key={listing.id}>
                            <Link to={`/listings/${listing.id}`} className="compare-prop-link">
                              {listing.title}
                            </Link>
                            <span className="compare-prop-ref">{listing.id}</span>
                            <button
                              type="button"
                              className="compare-remove"
                              onClick={() => toggleSaved(listing.id)}
                              aria-label={`Remove ${listing.title} from shortlist`}
                            >
                              Remove
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.label}>
                          <th scope="row">{row.label}</th>
                          {savedListings.map((listing) => (
                            <td key={listing.id}>{row.render(listing)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
