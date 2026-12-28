import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Img from '../components/Img.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import ViewingForm from '../components/ViewingForm.jsx';
import Icon from '../lib/icons.jsx';
import { recordView, toggleSaved, useStore } from '../data/store.js';
import {
  formatMoney,
  formatPrice,
  listingArea,
  listingPill,
  periodSuffix,
  transactionBreakdown,
} from '../lib/format.js';

function SpecItem({ icon, label, value }) {
  return (
    <div className="spec-item">
      <span className="spec-icon">
        <Icon name={icon} size={19} />
      </span>
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { listings, saved, ui, settings } = useStore();
  const listing = listings.find((l) => l.id === id && l.status === 'live');

  const [photoIndex, setPhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const enquiryRef = useRef(null);
  const enquireRequested = params.get('enquire') === '1';

  useEffect(() => {
    setPhotoIndex(0);
    setLightboxOpen(false);
  }, [id]);

  useEffect(() => {
    if (listing) recordView(listing.id);
  }, [listing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!listing || !enquireRequested) return undefined;
    const timer = setTimeout(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      enquiryRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 250);
    return () => clearTimeout(timer);
  }, [listing, enquireRequested]);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const photos = listing?.photos || [];
  const photoCount = photos.length;

  const goNext = useCallback(() => {
    if (photoCount < 2) return;
    setPhotoIndex((i) => (i + 1) % photoCount);
  }, [photoCount]);

  const goPrev = useCallback(() => {
    if (photoCount < 2) return;
    setPhotoIndex((i) => (i - 1 + photoCount) % photoCount);
  }, [photoCount]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') setLightboxOpen(false);
      else if (event.key === 'ArrowRight') goNext();
      else if (event.key === 'ArrowLeft') goPrev();
    }
    window.addEventListener('keydown', onKey);
    document.body.classList.add('overlay-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('overlay-open');
    };
  }, [lightboxOpen, goNext, goPrev]);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: listing.title, text: `${listing.title} on ${settings.brand}`, url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast('Link copied to your clipboard.');
        return;
      }
      showToast('Copy this page link from the address bar.');
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      showToast('Copy this page link from the address bar.');
    }
  }

  if (!listing) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name="building" size={26} />
            </span>
            <h1>This property is not available</h1>
            <p>
              The listing may have been removed, renamed or hidden in the admin console. Browse the live collection to
              find another home.
            </p>
            <Link to="/listings" className="btn btn-primary">
              Browse all listings
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isSaved = saved.includes(listing.id);
  const pill = listingPill(listing);
  const breakdown = transactionBreakdown(listing);
  const fmt = (amount) => formatMoney(amount, ui.currency, settings.rates);

  const similarPool = listings.filter(
    (l) => l.status === 'live' && l.id !== listing.id && (l.location === listing.location || l.category === listing.category),
  );
  const fallbackPool = listings.filter((l) => l.status === 'live' && l.id !== listing.id && l.featured && !similarPool.includes(l));
  const similar = [...similarPool, ...fallbackPool].slice(0, 3);

  const serviceChargeText =
    listing.serviceCharge > 0 ? `${fmt(listing.serviceCharge)} / year` : 'Not applicable';
  const cautionFeeText = listing.cautionFee > 0 ? fmt(listing.cautionFee) : 'Not applicable';
  const yearText = listing.yearBuilt > 0 ? String(listing.yearBuilt) : 'Not applicable';

  return (
    <>
      <div className="container detail-wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <Icon name="chevron-right" size={14} />
          <Link to="/listings">Listings</Link>
          <Icon name="chevron-right" size={14} />
          <span aria-current="page">{listing.title}</span>
        </nav>

        <div className="detail-grid">
          <div className="detail-main">
            <header className="detail-head">
              <div className="detail-title-wrap">
                <div className="chip-row chip-row-tight">
                  <span className={`pill pill-${pill.tone}`}>{pill.label}</span>
                  <span className="chip chip-static">{listing.type}</span>
                  <span className="chip chip-static">Ref {listing.id}</span>
                </div>
                <h1 className="detail-title">{listing.title}</h1>
                <p className="detail-loc">
                  <Icon name="pin" size={17} />
                  <span>
                    {listingArea(listing)}, {listing.city}
                  </span>
                </p>
              </div>
              <div className="detail-actions">
                <button
                  type="button"
                  className={`btn btn-outline btn-sm ${isSaved ? 'is-saved' : ''}`}
                  aria-pressed={isSaved}
                  onClick={() => toggleSaved(listing.id)}
                >
                  <Icon name="heart" size={17} filled={isSaved} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={share}>
                  <Icon name="share" size={17} />
                  <span>Share</span>
                </button>
              </div>
            </header>

            {/* Gallery */}
            <div className="gallery">
              <figure className="gallery-main">
                <button
                  type="button"
                  className="gallery-open"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Open photo ${photoIndex + 1} of ${photoCount} in full screen`}
                >
                  <Img
                    src={photos[photoIndex]}
                    alt={`${listing.title}, photo ${photoIndex + 1} of ${photoCount}`}
                    width={1300}
                    className="gallery-img"
                    eager
                  />
                </button>
                {photoCount > 1 && (
                  <>
                    <button type="button" className="gallery-arrow gallery-arrow-prev" aria-label="Previous photo" onClick={goPrev}>
                      <Icon name="chevron-left" size={22} />
                    </button>
                    <button type="button" className="gallery-arrow gallery-arrow-next" aria-label="Next photo" onClick={goNext}>
                      <Icon name="chevron-right" size={22} />
                    </button>
                  </>
                )}
                <span className="gallery-counter">
                  {photoIndex + 1} / {photoCount}
                </span>
                <span className="gallery-hint">Tap the photo to enlarge</span>
              </figure>

              {photoCount > 1 && (
                <div className="gallery-thumbs" role="group" aria-label="Photo thumbnails">
                  {photos.map((photo, index) => (
                    <button
                      key={`${photo}-${index}`}
                      type="button"
                      className={`gallery-thumb ${index === photoIndex ? 'is-active' : ''}`}
                      aria-label={`Show photo ${index + 1}`}
                      aria-current={index === photoIndex}
                      onClick={() => setPhotoIndex(index)}
                    >
                      <Img src={photo} alt="" width={220} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Specs */}
            <section className="detail-block" aria-labelledby="specs-title">
              <h2 id="specs-title" className="detail-block-title">
                Property details
              </h2>
              <dl className="specs-grid">
                <SpecItem icon="building" label="Property type" value={listing.type} />
                <SpecItem icon="area" label="Floor area" value={`${Number(listing.sqm).toLocaleString('en-US')} sqm`} />
                <SpecItem
                  icon="bed"
                  label="Bedrooms and bathrooms"
                  value={
                    listing.beds > 0 || listing.baths > 0
                      ? `${listing.beds} beds, ${listing.baths} baths`
                      : 'Not applicable'
                  }
                />
                <SpecItem icon="car" label="Parking" value={listing.parking > 0 ? `${listing.parking} spaces` : 'Not applicable'} />
                <SpecItem icon="shield" label="Title document" value={listing.titleDocument || 'Not stated'} />
                <SpecItem icon="calendar" label="Year built" value={yearText} />
                <SpecItem icon="services" label="Service charge" value={serviceChargeText} />
                <SpecItem icon="key" label="Caution fee" value={cautionFeeText} />
              </dl>
            </section>

            {/* Description */}
            <section className="detail-block" aria-labelledby="desc-title">
              <h2 id="desc-title" className="detail-block-title">
                About this property
              </h2>
              <p className="detail-desc">{listing.description}</p>
            </section>

            {/* Amenities */}
            {listing.amenities.length > 0 && (
              <section className="detail-block" aria-labelledby="amenities-title">
                <h2 id="amenities-title" className="detail-block-title">
                  Amenities and features
                </h2>
                <ul className="amenities">
                  {listing.amenities.map((amenity) => (
                    <li key={amenity}>
                      <span className="amenity-check">
                        <Icon name="check" size={14} strokeWidth={2} />
                      </span>
                      <span>{amenity}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Transaction breakdown */}
            <section className="detail-block" aria-labelledby="costs-title">
              <h2 id="costs-title" className="detail-block-title">
                Estimated transaction breakdown
              </h2>
              <div className="cost-card">
                <dl className="breakdown">
                  {breakdown.rows.map((row) => (
                    <div key={row.label} className="breakdown-row">
                      <dt>{row.label}</dt>
                      <dd>{fmt(row.amount)}</dd>
                    </div>
                  ))}
                  <div className="breakdown-row breakdown-total">
                    <dt>Estimated total</dt>
                    <dd>{fmt(breakdown.total)}</dd>
                  </div>
                </dl>
                <p className="fine-print">
                  Illustrative estimate in {ui.currency} at the demo rates. Statutory fees, service charges and deposits
                  vary by transaction and are confirmed in writing before any commitment.
                </p>
              </div>
            </section>
          </div>

          {/* Sticky enquiry column */}
          <aside className="detail-aside" ref={enquiryRef} aria-label="Price and viewing enquiry">
            <div className="aside-card">
              <div className="aside-price-block">
                <p className="aside-label">{listing.transaction === 'sale' ? 'Guide price' : listing.transaction === 'rent' ? 'Annual rent' : 'Nightly rate'}</p>
                <p className="aside-price">
                  {formatPrice(listing, ui.currency, settings.rates, { suffix: false })}
                  <span>{periodSuffix(listing.period)}</span>
                </p>
                <p className="fine-print">
                  Shown in {ui.currency}. Currency conversions are demo estimates.
                </p>
              </div>

              <div className="aside-contact">
                <p>
                  <Icon name="pin" size={15} />
                  <span>{settings.offices.join(' · ')}</span>
                </p>
                <p>
                  <Icon name="phone" size={15} />
                  <a href={`tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`}>{settings.contact.phone}</a>
                </p>
              </div>

              <div className="aside-divider" />

              <h2 className="aside-title">Arrange a viewing</h2>
              <p className="aside-text">Choose a date and tell us how you would like to see the property.</p>
              <ViewingForm listing={listing} />
            </div>
          </aside>
        </div>
      </div>

      {/* Similar properties */}
      {similar.length > 0 && (
        <section className="section section-ice">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">You may also like</p>
                <h2 className="section-title">Similar properties</h2>
              </div>
              <Link to="/listings" className="text-link">
                View all listings <Icon name="arrow-right" size={16} />
              </Link>
            </div>
            <div className="cards-grid">
              {similar.map((item) => (
                <PropertyCard key={item.id} listing={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Photos of ${listing.title}`}>
          <button type="button" className="lightbox-backdrop" aria-label="Close photo viewer" onClick={() => setLightboxOpen(false)} />
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <span>
                {listing.title} · {photoIndex + 1} of {photoCount}
              </span>
              <button type="button" className="lightbox-close" aria-label="Close photo viewer" onClick={() => setLightboxOpen(false)}>
                <Icon name="close" size={22} />
              </button>
            </div>
            <div className="lightbox-stage">
              {photoCount > 1 && (
                <button type="button" className="lightbox-arrow lightbox-arrow-prev" aria-label="Previous photo" onClick={goPrev}>
                  <Icon name="chevron-left" size={26} />
                </button>
              )}
              <Img
                key={photos[photoIndex]}
                src={photos[photoIndex]}
                alt={`${listing.title}, photo ${photoIndex + 1} of ${photoCount}`}
                width={1600}
                className="lightbox-img"
                eager
              />
              {photoCount > 1 && (
                <button type="button" className="lightbox-arrow lightbox-arrow-next" aria-label="Next photo" onClick={goNext}>
                  <Icon name="chevron-right" size={26} />
                </button>
              )}
            </div>
            {photoCount > 1 && (
              <div className="lightbox-thumbs">
                {photos.map((photo, index) => (
                  <button
                    key={`lb-${photo}-${index}`}
                    type="button"
                    className={`gallery-thumb ${index === photoIndex ? 'is-active' : ''}`}
                    aria-label={`Show photo ${index + 1}`}
                    onClick={() => setPhotoIndex(index)}
                  >
                    <Img src={photo} alt="" width={180} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Icon name="check" size={16} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
