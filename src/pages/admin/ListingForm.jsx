import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PropertyCard from '../../components/PropertyCard.jsx';
import Img from '../../components/Img.jsx';
import Icon from '../../lib/icons.jsx';
import { AdminToast, StatusBadge, useToast } from './AdminUi.jsx';
import { normalizeListing, saveListing, useStore } from '../../data/store.js';
import {
  AMENITY_SUGGESTIONS,
  CATEGORIES,
  CITIES,
  LISTING_TYPES,
  LOCATIONS,
  MARKET_STATUSES,
  PERIODS,
  TITLE_DOCUMENTS,
  TRANSACTIONS,
} from '../../data/seed.js';
import { formatPrice } from '../../lib/format.js';

const TYPE_CATEGORY = {
  'Waterfront Villa': 'villa',
  'Hillside Villa': 'villa',
  Penthouse: 'penthouse',
  'Detached Duplex': 'duplex',
  'Semi-Detached Duplex': 'duplex',
  'Terraced Duplex': 'duplex',
  Apartment: 'apartment',
  'Serviced Apartment': 'apartment',
  'Shortlet Apartment': 'shortlet',
  'Commercial Floor': 'commercial',
  Land: 'land',
};

const PERIOD_FOR_TXN = { sale: 'total', rent: 'yr', shortlet: 'night' };

const BLANK = {
  id: '',
  title: '',
  type: '',
  category: 'apartment',
  transaction: 'sale',
  location: '',
  subArea: '',
  city: 'Lagos',
  price: '',
  period: 'total',
  beds: '',
  baths: '',
  sqm: '',
  parking: '',
  titleDocument: "C of O",
  yearBuilt: '',
  serviceCharge: '',
  cautionFee: '',
  description: '',
  amenities: [],
  photos: [],
  status: 'draft',
  marketStatus: 'available',
  featured: false,
  coords: null,
};

function toForm(listing) {
  if (!listing) return { ...BLANK, photos: [], amenities: [] };
  return {
    ...listing,
    price: listing.price > 0 ? String(listing.price) : '',
    beds: listing.beds > 0 ? String(listing.beds) : listing.beds === 0 ? '0' : '',
    baths: listing.baths > 0 ? String(listing.baths) : listing.baths === 0 ? '0' : '',
    sqm: listing.sqm > 0 ? String(listing.sqm) : '',
    parking: listing.parking > 0 ? String(listing.parking) : listing.parking === 0 ? '0' : '',
    yearBuilt: listing.yearBuilt > 0 ? String(listing.yearBuilt) : '',
    serviceCharge: listing.serviceCharge > 0 ? String(listing.serviceCharge) : '',
    cautionFee: listing.cautionFee > 0 ? String(listing.cautionFee) : '',
    photos: [...(listing.photos || [])],
    amenities: [...(listing.amenities || [])],
  };
}

function FormField({ id, label, error, hint, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, ui, settings } = useStore();
  const editing = Boolean(id);
  const existing = editing ? listings.find((l) => l.id === id) || null : null;

  const [form, setForm] = useState(() => toForm(existing));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [amenityInput, setAmenityInput] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoError, setPhotoError] = useState('');
  const { toast, showToast } = useToast();

  // Reset the form when moving between listings without unmounting the route.
  useEffect(() => {
    setForm(toForm(editing ? listings.find((l) => l.id === id) || null : null));
    setErrors({});
    setFormError('');
    setAmenityInput('');
    setPhotoUrl('');
    setPhotoError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const previewListing = useMemo(
    () =>
      normalizeListing({
        ...form,
        id: form.id || 'PREVIEW',
        status: 'live',
        createdAt: existing?.createdAt,
      }),
    [form, existing],
  );

  if (editing && !existing) {
    return (
      <div className="admin-card admin-empty-block">
        <h1 className="admin-title">Listing not found</h1>
        <p className="admin-empty">
          No listing uses the reference {id}. It may have been deleted. Go back to the listings table to pick another
          one.
        </p>
        <Link to="/admin/listings" className="btn btn-primary btn-sm">
          Back to listings
        </Link>
      </div>
    );
  }

  function clearError(key) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function update(field, value, errorKey = field) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errorKey) clearError(errorKey);
    if (formError) setFormError('');
  }

  function handleType(value) {
    setForm((f) => ({
      ...f,
      type: value,
      category: TYPE_CATEGORY[value] || f.category,
    }));
    clearError('type');
  }

  function handleTransaction(value) {
    setForm((f) => ({
      ...f,
      transaction: value,
      period: PERIOD_FOR_TXN[value] || f.period,
    }));
    clearError('period');
  }

  function addAmenity(value) {
    const clean = String(value || '').trim();
    if (!clean) return;
    setForm((f) =>
      f.amenities.some((a) => a.toLowerCase() === clean.toLowerCase())
        ? f
        : { ...f, amenities: [...f.amenities, clean] },
    );
    setAmenityInput('');
  }

  function removeAmenity(value) {
    setForm((f) => ({ ...f, amenities: f.amenities.filter((a) => a !== value) }));
  }

  function addPhoto() {
    const url = photoUrl.trim();
    if (!/^(https?:\/\/|data:image\/)/i.test(url)) {
      setPhotoError('Enter a full image URL that starts with http:// or https://.');
      return;
    }
    setForm((f) => ({ ...f, photos: [...f.photos, url] }));
    setPhotoUrl('');
    setPhotoError('');
    clearError('photos');
  }

  function updatePhoto(index, value) {
    setForm((f) => ({ ...f, photos: f.photos.map((p, i) => (i === index ? value : p)) }));
  }

  function movePhoto(index, direction) {
    setForm((f) => {
      const target = index + direction;
      if (target < 0 || target >= f.photos.length) return f;
      const next = [...f.photos];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...f, photos: next };
    });
  }

  function removePhoto(index) {
    setForm((f) => ({ ...f, photos: f.photos.filter((_, i) => i !== index) }));
  }

  function submit(mode) {
    const payload = { ...form, status: mode === 'live' ? 'live' : 'draft' };
    const result = saveListing(payload, mode);
    if (!result.ok) {
      setErrors(result.issues || {});
      setFormError(
        mode === 'live'
          ? 'This listing cannot go live yet. Fix the highlighted fields, then publish again.'
          : 'Fix the highlighted fields before saving.',
      );
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }
    const title = form.title.trim();
    let flash;
    if (mode === 'draft') {
      flash = form.status === 'live' ? `"${title}" moved to drafts and hidden from the public site.` : `Saved "${title}" as a draft.`;
    } else if (form.status === 'live') {
      flash = `Saved changes to "${title}". The public site is updated.`;
    } else {
      flash = `Published "${title}". It is now live on the public site.`;
    }
    navigate('/admin/listings', { state: { flash } });
  }

  const pricePreview =
    Number(form.price) > 0
      ? formatPrice({ price: Number(form.price), period: form.period }, ui.currency, settings.rates)
      : 'Enter an amount in Naira to see the display price';

  const suggestions = AMENITY_SUGGESTIONS.filter(
    (item) => !form.amenities.some((a) => a.toLowerCase() === item.toLowerCase()),
  );

  return (
    <>
      <header className="admin-head">
        <div>
          <Link to="/admin/listings" className="text-link text-link-sm admin-back">
            <Icon name="chevron-left" size={15} /> All listings
          </Link>
          <h1 className="admin-title">{editing ? 'Edit listing' : 'Add a listing'}</h1>
          <p className="admin-sub">
            {editing ? (
              <>
                Reference <strong>{existing.id}</strong> · <StatusBadge status={existing.status} label={existing.status === 'live' ? 'Live' : 'Draft'} />
              </>
            ) : (
              'New listings start as drafts. A reference number is assigned when you save.'
            )}
          </p>
        </div>
      </header>

      {formError && (
        <div className="admin-alert" role="alert">
          <strong>{formError}</strong>
          <ul>
            {Object.values(errors).map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
          <button type="button" className="admin-alert-close" aria-label="Dismiss message" onClick={() => setFormError('')}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      <form
        className="admin-form"
        onSubmit={(event) => {
          event.preventDefault();
          // The submit button is always the primary action: publish a draft or
          // save changes to a live listing.
          submit('live');
        }}
        noValidate
      >
        <div className="admin-form-grid">
          <div className="admin-form-main">
            {/* Basics */}
            <section className="admin-card">
              <h2 className="admin-card-title">Basics</h2>
              <p className="admin-card-sub">The headline facts shown on cards, search and the property page.</p>

              <FormField id="lf-title" label="Listing title" error={errors.title}>
                <input
                  id="lf-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? 'lf-title-error' : undefined}
                  placeholder="For example, Four-Bedroom Detached Duplex, Lekki Phase 1"
                />
              </FormField>

              <div className="form-grid form-grid-3">
                <FormField id="lf-type" label="Property type" error={errors.type}>
                  <span className="select-wrap">
                    <select
                      id="lf-type"
                      value={form.type}
                      onChange={(e) => handleType(e.target.value)}
                      aria-invalid={Boolean(errors.type)}
                      aria-describedby={errors.type ? 'lf-type-error' : undefined}
                    >
                      <option value="">Select a type</option>
                      {LISTING_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>

                <FormField id="lf-category" label="Category" hint="Used by the public type chips.">
                  <span className="select-wrap">
                    <select id="lf-category" value={form.category} onChange={(e) => update('category', e.target.value)}>
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>

                <FormField id="lf-transaction" label="Transaction">
                  <span className="select-wrap">
                    <select id="lf-transaction" value={form.transaction} onChange={(e) => handleTransaction(e.target.value)}>
                      {TRANSACTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>
              </div>

              <div className="form-grid form-grid-3">
                <FormField id="lf-location" label="Location" error={errors.location}>
                  <span className="select-wrap">
                    <select
                      id="lf-location"
                      value={form.location}
                      onChange={(e) => update('location', e.target.value)}
                      aria-invalid={Boolean(errors.location)}
                      aria-describedby={errors.location ? 'lf-location-error' : undefined}
                    >
                      <option value="">Select a location</option>
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>

                <FormField id="lf-subarea" label="Sub-area or street" hint="Shown under the title on cards.">
                  <input
                    id="lf-subarea"
                    type="text"
                    value={form.subArea}
                    onChange={(e) => update('subArea', e.target.value)}
                    placeholder="For example, Admiralty Way"
                  />
                </FormField>

                <FormField id="lf-city" label="City">
                  <span className="select-wrap">
                    <select id="lf-city" value={form.city} onChange={(e) => update('city', e.target.value)}>
                      <option value="">Select a city</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>
              </div>

              <div className="form-grid form-grid-3">
                <FormField id="lf-price" label="Price in Naira (₦)" error={errors.price} hint={pricePreview}>
                  <input
                    id="lf-price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={form.price}
                    onChange={(e) => update('price', e.target.value)}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={errors.price ? 'lf-price-error' : undefined}
                    placeholder="For example, 450000000"
                  />
                </FormField>

                <FormField id="lf-period" label="Price period" error={errors.period}>
                  <span className="select-wrap">
                    <select
                      id="lf-period"
                      value={form.period}
                      onChange={(e) => update('period', e.target.value)}
                      aria-invalid={Boolean(errors.period)}
                      aria-describedby={errors.period ? 'lf-period-error' : undefined}
                    >
                      {PERIODS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>

                <FormField id="lf-market" label="Market status">
                  <span className="select-wrap">
                    <select id="lf-market" value={form.marketStatus} onChange={(e) => update('marketStatus', e.target.value)}>
                      {MARKET_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>
              </div>

              <label className="check-field" htmlFor="lf-featured">
                <input
                  id="lf-featured"
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => update('featured', e.target.checked)}
                />
                <span>
                  <strong>Feature on the homepage</strong>
                  <small>Featured live listings appear in the homepage collection and spotlight fallback.</small>
                </span>
              </label>
            </section>

            {/* Space and documents */}
            <section className="admin-card">
              <h2 className="admin-card-title">Space, documents and fees</h2>
              <p className="admin-card-sub">Use 0 or leave empty where a figure does not apply, such as bedrooms for land.</p>
              <div className="form-grid form-grid-4">
                <FormField id="lf-beds" label="Bedrooms">
                  <input id="lf-beds" type="number" min="0" step="1" value={form.beds} onChange={(e) => update('beds', e.target.value)} />
                </FormField>
                <FormField id="lf-baths" label="Bathrooms">
                  <input id="lf-baths" type="number" min="0" step="1" value={form.baths} onChange={(e) => update('baths', e.target.value)} />
                </FormField>
                <FormField id="lf-sqm" label="Floor area (sqm)" error={errors.sqm}>
                  <input
                    id="lf-sqm"
                    type="number"
                    min="0"
                    step="1"
                    value={form.sqm}
                    onChange={(e) => update('sqm', e.target.value)}
                    aria-invalid={Boolean(errors.sqm)}
                    aria-describedby={errors.sqm ? 'lf-sqm-error' : undefined}
                  />
                </FormField>
                <FormField id="lf-parking" label="Parking spaces">
                  <input id="lf-parking" type="number" min="0" step="1" value={form.parking} onChange={(e) => update('parking', e.target.value)} />
                </FormField>
              </div>

              <div className="form-grid form-grid-4">
                <FormField id="lf-doc" label="Title document">
                  <span className="select-wrap">
                    <select id="lf-doc" value={form.titleDocument} onChange={(e) => update('titleDocument', e.target.value)}>
                      <option value="">Select a document</option>
                      {TITLE_DOCUMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </FormField>
                <FormField id="lf-year" label="Year built">
                  <input
                    id="lf-year"
                    type="number"
                    min="1900"
                    max="2100"
                    step="1"
                    value={form.yearBuilt}
                    onChange={(e) => update('yearBuilt', e.target.value)}
                    placeholder="Leave empty for land"
                  />
                </FormField>
                <FormField id="lf-service" label="Service charge (₦ / year)">
                  <input
                    id="lf-service"
                    type="number"
                    min="0"
                    step="1"
                    value={form.serviceCharge}
                    onChange={(e) => update('serviceCharge', e.target.value)}
                  />
                </FormField>
                <FormField id="lf-caution" label="Caution fee (₦)">
                  <input
                    id="lf-caution"
                    type="number"
                    min="0"
                    step="1"
                    value={form.cautionFee}
                    onChange={(e) => update('cautionFee', e.target.value)}
                  />
                </FormField>
              </div>
            </section>

            {/* Description */}
            <section className="admin-card">
              <h2 className="admin-card-title">Description</h2>
              <p className="admin-card-sub">Two or three calm, specific paragraphs work best. Do not use em dashes.</p>
              <FormField id="lf-description" label="Full description">
                <textarea
                  id="lf-description"
                  rows="6"
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  placeholder="Describe the property, its layout, its setting and what makes it worth a viewing."
                />
              </FormField>
            </section>

            {/* Amenities */}
            <section className="admin-card">
              <h2 className="admin-card-title">Amenities</h2>
              <p className="admin-card-sub">Add amenities as chips. They appear as a checklist on the property page.</p>
              <div className="chip-input-row">
                <input
                  id="lf-amenity-input"
                  type="text"
                  value={amenityInput}
                  onChange={(e) => setAmenityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addAmenity(amenityInput);
                    }
                  }}
                  placeholder="Type an amenity, then press Enter or Add"
                  aria-label="New amenity"
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addAmenity(amenityInput)}>
                  <Icon name="plus" size={16} />
                  <span>Add</span>
                </button>
              </div>
              {form.amenities.length > 0 ? (
                <ul className="amenity-chips" aria-label="Amenities on this listing">
                  {form.amenities.map((amenity) => (
                    <li key={amenity} className="amenity-chip">
                      <span>{amenity}</span>
                      <button type="button" aria-label={`Remove ${amenity}`} onClick={() => removeAmenity(amenity)}>
                        <Icon name="close" size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="admin-empty">No amenities added yet.</p>
              )}
              {suggestions.length > 0 && (
                <div className="suggestion-block">
                  <span className="field-label">Quick add</span>
                  <div className="chip-row">
                    {suggestions.slice(0, 12).map((item) => (
                      <button key={item} type="button" className="filter-chip filter-chip-sm" onClick={() => addAmenity(item)}>
                        <Icon name="plus" size={13} />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Photos */}
            <section className="admin-card">
              <h2 className="admin-card-title">Photos</h2>
              <p className="admin-card-sub">
                Add remote image URLs, then reorder them with the arrow buttons. The first photo is the cover image. At
                least one valid photo is required before a listing can go live.
              </p>
              <div className="chip-input-row">
                <input
                  id="lf-photo-url"
                  type="url"
                  value={photoUrl}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    if (photoError) setPhotoError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addPhoto();
                    }
                  }}
                  placeholder="https://images.unsplash.com/photo-..."
                  aria-label="New photo URL"
                  aria-invalid={Boolean(photoError)}
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={addPhoto}>
                  <Icon name="plus" size={16} />
                  <span>Add photo</span>
                </button>
              </div>
              {photoError && (
                <span className="field-error" role="alert">
                  {photoError}
                </span>
              )}
              {errors.photos && (
                <span className="field-error" role="alert">
                  {errors.photos}
                </span>
              )}

              {form.photos.length === 0 ? (
                <p className="admin-empty">No photos yet. Add at least one URL so this listing can be published.</p>
              ) : (
                <ol className="photo-list">
                  {form.photos.map((url, index) => (
                    <li key={`${index}-${url.slice(-16)}`} className="photo-row">
                      <span className="photo-row-thumb">
                        <Img src={url} alt="" width={220} />
                        {index === 0 && <span className="photo-cover-tag">Cover</span>}
                      </span>
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => updatePhoto(index, e.target.value)}
                        aria-label={`Photo ${index + 1} URL`}
                      />
                      <div className="photo-row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move photo ${index + 1} up`}
                          title="Move up"
                          disabled={index === 0}
                          onClick={() => movePhoto(index, -1)}
                        >
                          <Icon name="chevron-down" size={18} style={{ transform: 'rotate(180deg)' }} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move photo ${index + 1} down`}
                          title="Move down"
                          disabled={index === form.photos.length - 1}
                          onClick={() => movePhoto(index, 1)}
                        >
                          <Icon name="chevron-down" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          aria-label={`Remove photo ${index + 1}`}
                          title="Remove photo"
                          onClick={() => removePhoto(index)}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          {/* Live preview */}
          <aside className="admin-form-aside" aria-label="Live preview">
            <div className="admin-card admin-preview-card">
              <div className="admin-preview-head">
                <h2 className="admin-card-title">Live preview</h2>
                <span className="badge badge-draft">Card preview</span>
              </div>
              <p className="admin-card-sub">
                This is how the listing card will look on the public site in {ui.currency}. The heart and links are
                inactive here.
              </p>
              <div className="preview-lock" aria-hidden="true">
                <PropertyCard listing={previewListing} />
              </div>
              <dl className="preview-facts">
                <div>
                  <dt>Reference</dt>
                  <dd>{form.id || 'Assigned on save'}</dd>
                </div>
                <div>
                  <dt>Photos</dt>
                  <dd>{form.photos.filter(Boolean).length}</dd>
                </div>
                <div>
                  <dt>Amenities</dt>
                  <dd>{form.amenities.length}</dd>
                </div>
                <div>
                  <dt>Visibility</dt>
                  <dd>{form.status === 'live' ? 'Live on the public site' : 'Draft, hidden from the public site'}</dd>
                </div>
              </dl>
              <p className="fine-print">
                Broken image URLs fall back to a navy and cerulean blueprint automatically, so the card never shows a
                broken image.
              </p>
            </div>
          </aside>
        </div>

        <div className="admin-form-bar">
          <p className="admin-form-bar-note">
            {form.status === 'live'
              ? 'This listing is live. Saving validates the photo, type, price and period again.'
              : 'Drafts can be saved with a title only. Publishing needs a photo, type, price and period.'}
          </p>
          <div className="admin-form-bar-actions">
            <Link to="/admin/listings" className="btn btn-outline btn-sm">
              Cancel
            </Link>
            {form.status === 'live' ? (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => submit('draft')}>
                  Move to draft
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Icon name="check" size={16} />
                  <span>Save changes</span>
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => submit('draft')}>
                  Save as draft
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Icon name="eye" size={16} />
                  <span>Publish listing</span>
                </button>
              </>
            )}
          </div>
        </div>
      </form>

      <AdminToast toast={toast} />
    </>
  );
}
