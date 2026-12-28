import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
import { formatPrice } from '../../lib/format.js';

const STATUS_FILTERS = [
  { id: 'all', label: 'All listings' },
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
          <Link to="/admin/listings/new" className="btn btn-primary btn-sm">
            <Icon name="plus" size={17} />
            <span>Add listing</span>
          </Link>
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

      <div className="admin-toolbar">
        <label className="search-box search-box-sm">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, reference, location or type"
            aria-label="Search listings"
          />
        </label>
        <label className="sort-field">
          <span className="sort-label">Status</span>
          <span className="select-wrap select-wrap-sm">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
              {STATUS_FILTERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label} ({counts[f.id]})
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={15} />
          </span>
        </label>
      </div>

      <div className="admin-card admin-card-flush">
        {filtered.length === 0 ? (
          <div className="admin-empty-block">
            <p className="admin-empty">
              {listings.length === 0
                ? 'There are no listings yet. Add the first one to get started.'
                : 'No listings match this search and status filter.'}
            </p>
            {(search || statusFilter !== 'all') && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
              >
                Clear search and filter
              </button>
            )}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Property</th>
                  <th scope="col">Location</th>
                  <th scope="col">Price</th>
                  <th scope="col">Status</th>
                  <th scope="col">Market</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((listing) => (
                  <tr key={listing.id}>
                    <td>
                      <div className="admin-prop">
                        <span className="admin-prop-thumb">
                          <Img src={listing.photos[0]} alt="" width={180} />
                        </span>
                        <div>
                          <Link to={`/admin/listings/${listing.id}/edit`} className="admin-prop-title">
                            {listing.title}
                          </Link>
                          <span className="admin-prop-meta">
                            {listing.id} · {listing.type || 'Type not set'}
                            {listing.featured ? ' · Featured' : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="admin-cell-main">{listing.location || 'Not set'}</span>
                      <span className="admin-cell-sub">{listing.subArea}</span>
                    </td>
                    <td>
                      <span className="admin-cell-main">
                        {listing.price > 0 ? formatPrice(listing, ui.currency, settings.rates) : 'Not set'}
                      </span>
                      <span className="admin-cell-sub">{listing.transaction === 'sale' ? 'For sale' : listing.transaction === 'rent' ? 'For rent' : 'Shortlet'}</span>
                    </td>
                    <td>
                      <StatusBadge status={listing.status} label={listing.status === 'live' ? 'Live' : 'Draft'} />
                    </td>
                    <td>
                      <span className="select-wrap select-wrap-xs">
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
                    </td>
                    <td>
                      <div className="admin-actions">
                        <Link
                          to={`/admin/listings/${listing.id}/edit`}
                          className="icon-btn"
                          title="Edit listing"
                          aria-label={`Edit ${listing.title}`}
                        >
                          <Icon name="edit" size={18} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Duplicate listing"
                          aria-label={`Duplicate ${listing.title}`}
                          onClick={() => handleDuplicate(listing)}
                        >
                          <Icon name="copy" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title={listing.status === 'live' ? 'Hide from public site (move to draft)' : 'Publish on public site'}
                          aria-label={listing.status === 'live' ? `Hide ${listing.title} from the public site` : `Publish ${listing.title}`}
                          onClick={() => togglePublish(listing)}
                        >
                          <Icon name={listing.status === 'live' ? 'eye-off' : 'eye'} size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete listing"
                          aria-label={`Delete ${listing.title}`}
                          onClick={() => setConfirmId(listing.id)}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="fine-print admin-footnote">
        Showing {filtered.length} of {listings.length} listings. Price column in {ui.currency}; edit to change the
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
