import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Img from '../../components/Img.jsx';
import Icon from '../../lib/icons.jsx';
import { AdminToast, ConfirmDialog, StatusBadge, useToast } from './AdminUi.jsx';
import {
  deleteListing,
  duplicateListing,
  setListingStatus,
  setMarketStatus,
  useStore,
} from '../../data/store.js';
import { MARKET_STATUSES } from '../../data/seed.js';
import { formatPrice, listingArea } from '../../lib/format.js';
import { EASE_EDITORIAL, ReactiveButton, ReactiveLink, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../components/Motion.jsx';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'draft', label: 'Draft' },
  { id: 'sold', label: 'Sold' },
  { id: 'rented', label: 'Rented' },
];

export default function AdminListings() {
  const { listings, ui, settings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmId, setConfirmId] = useState(null);
  const [issues, setIssues] = useState([]);
  const { toast, showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const flash = location.state?.flash;
    if (flash) {
      showToast(flash);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate, showToast]);

  const counts = {
    all: listings.length,
    live: listings.filter((l) => l.status === 'live').length,
    draft: listings.filter((l) => l.status === 'draft').length,
    sold: listings.filter((l) => l.marketStatus === 'sold').length,
    rented: listings.filter((l) => l.marketStatus === 'rented').length,
  };

  const text = search.trim().toLowerCase();
  const filtered = listings.filter((l) => {
    if (statusFilter === 'live' && l.status !== 'live') return false;
    if (statusFilter === 'draft' && l.status !== 'draft') return false;
    if (statusFilter === 'sold' && l.marketStatus !== 'sold') return false;
    if (statusFilter === 'rented' && l.marketStatus !== 'rented') return false;
    if (!text) return true;
    return [l.id, l.title, l.location, l.subArea, l.type, l.transaction].join(' ').toLowerCase().includes(text);
  });

  const confirmListing = listings.find((l) => l.id === confirmId) || null;

  function togglePublish(listing) {
    const result = setListingStatus(listing.id, listing.status === 'live' ? 'draft' : 'live');
    if (!result.ok) {
      setIssues(Object.values(result.issues));
      showToast('This listing is missing details needed to go live.', 'error');
      return;
    }
    setIssues([]);
    showToast(
      listing.status === 'live'
        ? `"${listing.title}" is now a draft and hidden from the public site.`
        : `"${listing.title}" is now live on the public site.`,
    );
  }

  function handleDuplicate(listing) {
    const newId = duplicateListing(listing.id);
    showToast(`Duplicated as draft ${newId}. Open the copy to edit it.`);
  }

  function handleDelete() {
    if (!confirmListing) return;
    deleteListing(confirmListing.id);
    setConfirmId(null);
    showToast(`Deleted "${confirmListing.title}".`);
  }

  function changeMarket(listing, value) {
    setMarketStatus(listing.id, value);
    const label = MARKET_STATUSES.find((s) => s.id === value)?.label || value;
    showToast(`"${listing.title}" is now marked ${label.toLowerCase()}.`);
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="eyebrow">Listings</p>
          <h1 className="admin-title">Manage listings</h1>
          <p className="admin-sub">
            {counts.live} live and {counts.draft} in draft. Drafts are hidden from every public page.
          </p>
        </div>
        <div className="admin-head-actions">
          <ReactiveLink to="/admin/listings/new" className="btn btn-primary btn-sm">
            <Icon name="plus" size={17} />
            <span>Add listing</span>
          </ReactiveLink>
        </div>
      </header>

      {issues.length > 0 && (
        <div className="admin-alert" role="alert">
          <strong>This listing cannot go live yet:</strong>
          <ul>
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
          <button type="button" className="admin-alert-close" aria-label="Dismiss message" onClick={() => setIssues([])}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      <div className="admin-toolbar-stack">
        <label className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, reference, location or type"
            aria-label="Search listings"
          />
        </label>

        <div className="admin-filter-grid" role="group" aria-label="Filter listings by status">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.id;
            return (
              <motion.button
                key={f.id}
                type="button"
                className={`filter-chip ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setStatusFilter(f.id)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
              >
                {active && (
                  <motion.span
                    layoutId="admin-listings-filter-bg"
                    className="type-chip-bg"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                  />
                )}
                <span className="motion-btn-label">
                  {f.label} <span className="admin-chip-count">{counts[f.id]}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-block">
            <p className="admin-empty">
              {listings.length === 0
                ? 'There are no listings yet. Add the first one to get started.'
                : 'No listings match this search and status filter.'}
            </p>
            {(search || statusFilter !== 'all') && (
              <ReactiveButton
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
              >
                Clear search and filter
              </ReactiveButton>
            )}
          </div>
        </div>
      ) : (
        <div className="admin-listings-grid">
          {filtered.map((listing, idx) => (
            <motion.article
              key={listing.id}
              className="admin-listing-card"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.42, delay: Math.min(idx % 6, 5) * 0.04, ease: EASE_EDITORIAL }}
            >
              <Link to={`/admin/listings/${listing.id}/edit`} className="admin-lcard-media">
                <Img src={listing.photos[0]} alt={listing.title} width={640} className="admin-lcard-img" />
                <span className="pcard-media-scrim" aria-hidden="true" />
                <span className="admin-lcard-badges">
                  <StatusBadge status={listing.status} label={listing.status === 'live' ? 'Live' : 'Draft'} />
                  {listing.featured && <span className="admin-featured-pill">Featured</span>}
                </span>
                <span className="admin-lcard-ref">{listing.id}</span>
              </Link>

              <div className="admin-lcard-body">
                <p className="admin-lcard-loc">
                  <Icon name="pin" size={13} />
                  <span>{listingArea(listing) || 'Location not set'}</span>
                </p>
                <h2 className="admin-lcard-title">
                  <Link to={`/admin/listings/${listing.id}/edit`}>{listing.title}</Link>
                </h2>
                <p className="admin-lcard-price">
                  {listing.price > 0 ? formatPrice(listing, ui.currency, settings.rates) : 'Price not set'}
                </p>
                <p className="admin-lcard-meta">
                  {listing.type || 'Type not set'} ·{' '}
                  {listing.transaction === 'sale' ? 'For sale' : listing.transaction === 'rent' ? 'For rent' : 'Shortlet'}
                </p>

                <div className="admin-lcard-controls">
                  <span className="select-wrap select-wrap-xs admin-lcard-market">
                    <select
                      value={listing.marketStatus}
                      aria-label={`Market status for ${listing.title}`}
                      onChange={(e) => changeMarket(listing, e.target.value)}
                    >
                      {MARKET_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={14} />
                  </span>

                  <div className="admin-lcard-actions">
                    <Link
                      to={`/admin/listings/${listing.id}/edit`}
                      className="icon-btn"
                      title="Edit listing"
                      aria-label={`Edit ${listing.title}`}
                    >
                      <Icon name="edit" size={16} />
                    </Link>
                    <motion.button
                      type="button"
                      className="icon-btn"
                      title="Duplicate listing"
                      aria-label={`Duplicate ${listing.title}`}
                      onClick={() => handleDuplicate(listing)}
                      whileTap={{ scale: 0.88 }}
                      transition={SPRING_SNAPPY}
                    >
                      <Icon name="copy" size={16} />
                    </motion.button>
                    <motion.button
                      type="button"
                      className="icon-btn"
                      title={listing.status === 'live' ? 'Hide from public site (move to draft)' : 'Publish on public site'}
                      aria-label={listing.status === 'live' ? `Hide ${listing.title} from the public site` : `Publish ${listing.title}`}
                      onClick={() => togglePublish(listing)}
                      whileTap={{ scale: 0.88 }}
                      transition={SPRING_SNAPPY}
                    >
                      <Icon name={listing.status === 'live' ? 'eye-off' : 'eye'} size={16} />
                    </motion.button>
                    <motion.button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      title="Delete listing"
                      aria-label={`Delete ${listing.title}`}
                      onClick={() => setConfirmId(listing.id)}
                      whileTap={{ scale: 0.88 }}
                      transition={SPRING_SNAPPY}
                    >
                      <Icon name="trash" size={16} />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <p className="fine-print admin-footnote">
        Showing {filtered.length} of {listings.length} listings. Prices shown in {ui.currency}; edit to change the
        underlying Naira price.
      </p>

      <ConfirmDialog
        open={Boolean(confirmListing)}
        title="Delete this listing?"
        confirmLabel="Delete listing"
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
      >
        <p>
          <strong>{confirmListing?.title}</strong> ({confirmListing?.id}) will be removed from the admin console, the
          public site and any saved shortlist in this browser. This cannot be undone.
        </p>
      </ConfirmDialog>

      <AdminToast toast={toast} />
    </>
  );
}
