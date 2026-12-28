import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../lib/icons.jsx';
import { AdminToast, ConfirmDialog, StatusBadge, useToast } from './AdminUi.jsx';
import { deleteEnquiry, updateEnquiry, useStore } from '../../data/store.js';
import { ENQUIRY_STATUSES } from '../../data/seed.js';
import { formatDate, formatDateTime } from '../../lib/format.js';

export default function AdminEnquiries() {
  const { enquiries, listings } = useStore();
  const [params, setParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteId, setDeleteId] = useState(null);
  const { toast, showToast } = useToast();
  const openId = params.get('open') || '';
  const sorted = [...enquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const selected = sorted.find((e) => e.id === openId) || null;

  useEffect(() => {
    if (!openId) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') closeDrawer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  function openEnquiry(id) {
    const next = new URLSearchParams(params);
    next.set('open', id);
    setParams(next, { replace: true });
  }

  function closeDrawer() {
    const next = new URLSearchParams(params);
    next.delete('open');
    setParams(next, { replace: true });
  }

  const counts = {
    all: sorted.length,
    ...Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s.id, sorted.filter((e) => e.status === s.id).length])),
  };

  const filtered = statusFilter === 'all' ? sorted : sorted.filter((e) => e.status === statusFilter);
  const listingFor = (enquiry) => listings.find((l) => l.id === enquiry.propertyId) || null;
  const deleteTarget = sorted.find((e) => e.id === deleteId) || null;

  function changeStatus(enquiry, status) {
    updateEnquiry(enquiry.id, { status });
    const label = ENQUIRY_STATUSES.find((s) => s.id === status)?.label || status;
    showToast(`${enquiry.name} marked as ${label.toLowerCase()}.`);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteEnquiry(deleteTarget.id);
    setDeleteId(null);
    if (openId === deleteTarget.id) closeDrawer();
    showToast(`Deleted the enquiry from ${deleteTarget.name}.`);
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="eyebrow">Enquiries</p>
          <h1 className="admin-title">Enquiries</h1>
          <p className="admin-sub">
            Viewing requests from property pages and messages from the contact form. Open one to read it and update its
            status.
          </p>
        </div>
      </header>

      <div className="chip-row admin-filter-chips" role="group" aria-label="Filter enquiries by status">
        <button
          type="button"
          className={`filter-chip ${statusFilter === 'all' ? 'is-active' : ''}`}
          aria-pressed={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
        >
          All ({counts.all})
        </button>
        {ENQUIRY_STATUSES.map((status) => (
          <button
            key={status.id}
            type="button"
            className={`filter-chip ${statusFilter === status.id ? 'is-active' : ''}`}
            aria-pressed={statusFilter === status.id}
            onClick={() => setStatusFilter(status.id)}
          >
            {status.label} ({counts[status.id] || 0})
          </button>
        ))}
      </div>

      <div className="admin-card admin-card-flush">
        {filtered.length === 0 ? (
          <div className="admin-empty-block">
            <p className="admin-empty">
              {sorted.length === 0
                ? 'No enquiries yet. Submit the viewing form on a property page or the contact form to see one here.'
                : 'No enquiries have this status right now.'}
            </p>
            {sorted.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatusFilter('all')}>
                Show all enquiries
              </button>
            )}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Name and source</th>
                  <th scope="col">Contact</th>
                  <th scope="col">Property or interest</th>
                  <th scope="col">Viewing</th>
                  <th scope="col">Status</th>
                  <th scope="col">Received</th>
                  <th scope="col">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((enquiry) => {
                  const listing = listingFor(enquiry);
                  return (
                    <tr key={enquiry.id} className={openId === enquiry.id ? 'is-selected' : ''}>
                      <td>
                        <span className="admin-cell-main">{enquiry.name}</span>
                        <span className="admin-cell-sub">
                          {enquiry.id} · {enquiry.source === 'contact' ? 'Contact form' : 'Viewing form'}
                        </span>
                      </td>
                      <td>
                        <span className="admin-cell-main admin-cell-wrap">
                          <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>
                        </span>
                        <span className="admin-cell-sub">{enquiry.phone || 'No phone given'}</span>
                      </td>
                      <td>
                        <span className="admin-cell-main admin-cell-wrap">
                          {listing ? (
                            <Link to={`/admin/listings/${listing.id}/edit`}>{listing.title}</Link>
                          ) : (
                            enquiry.propertyTitle || 'General enquiry'
                          )}
                        </span>
                        <span className="admin-cell-sub">{enquiry.propertyId || 'No property reference'}</span>
                      </td>
                      <td>
                        <span className="admin-cell-main">{enquiry.preferredDate ? formatDate(enquiry.preferredDate) : 'No date given'}</span>
                        <span className="admin-cell-sub">{enquiry.tourType || 'No tour type'}</span>
                      </td>
                      <td>
                        <StatusBadge status={enquiry.status} />
                      </td>
                      <td>
                        <span className="admin-cell-main">{formatDate(enquiry.createdAt)}</span>
                        <span className="admin-cell-sub">{formatDateTime(enquiry.createdAt).split(', ')[1]}</span>
                      </td>
                      <td>
                        <button type="button" className="btn btn-outline btn-xs" onClick={() => openEnquiry(enquiry.id)}>
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="fine-print admin-footnote">
        Showing {filtered.length} of {sorted.length} enquiries. Status changes save immediately.
      </p>

      {/* Enquiry detail drawer */}
      {selected && (
        <div className="drawer-layer">
          <button type="button" className="drawer-backdrop" aria-label="Close enquiry" onClick={closeDrawer} />
          <aside className="drawer drawer-detail" role="dialog" aria-modal="true" aria-label={`Enquiry from ${selected.name}`}>
            <div className="drawer-head">
              <div>
                <p className="eyebrow">Enquiry {selected.id}</p>
                <h2>{selected.name}</h2>
              </div>
              <button type="button" className="icon-btn" aria-label="Close enquiry" onClick={closeDrawer}>
                <Icon name="close" size={20} />
              </button>
            </div>
            <div className="drawer-body">
              <div className="detail-status-row">
                <StatusBadge status={selected.status} />
                <span className="fine-print">
                  {selected.source === 'contact' ? 'Sent from the contact form' : 'Sent from a property viewing form'}
                </span>
              </div>

              <label className="field">
                <span className="field-label">Status</span>
                <span className="select-wrap">
                  <select value={selected.status} onChange={(e) => changeStatus(selected, e.target.value)}>
                    {ENQUIRY_STATUSES.map((status) => (
                      <option key={status.id} value={status.id}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron-down" size={16} />
                </span>
              </label>

              <dl className="enquiry-details">
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${selected.email}`}>{selected.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{selected.phone ? <a href={`tel:${selected.phone.replace(/[^\d+]/g, '')}`}>{selected.phone}</a> : 'Not given'}</dd>
                </div>
                <div>
                  <dt>Property or interest</dt>
                  <dd>
                    {selected.propertyTitle || 'General enquiry'}
                    {selected.propertyId ? ` (${selected.propertyId})` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Preferred date</dt>
                  <dd>{selected.preferredDate ? formatDate(selected.preferredDate) : 'No date given'}</dd>
                </div>
                <div>
                  <dt>Tour type</dt>
                  <dd>{selected.tourType || 'Not applicable'}</dd>
                </div>
                <div>
                  <dt>Received</dt>
                  <dd>{formatDateTime(selected.createdAt)}</dd>
                </div>
              </dl>

              <div className="enquiry-message">
                <span className="field-label">Message</span>
                <blockquote>{selected.message || 'No message was included.'}</blockquote>
              </div>

              <div className="enquiry-links">
                {listingFor(selected) && (
                  <Link to={`/admin/listings/${listingFor(selected).id}/edit`} className="text-link text-link-sm">
                    Open the listing <Icon name="arrow-right" size={15} />
                  </Link>
                )}
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Your enquiry ${selected.id} with Demo from Riel`)}`} className="text-link text-link-sm">
                  Reply by email <Icon name="arrow-right" size={15} />
                </a>
              </div>
            </div>
            <div className="drawer-foot">
              <button type="button" className="btn btn-outline btn-sm btn-danger-outline" onClick={() => setDeleteId(selected.id)}>
                <Icon name="trash" size={16} />
                <span>Delete enquiry</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={closeDrawer}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this enquiry?"
        confirmLabel="Delete enquiry"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      >
        <p>
          The enquiry from <strong>{deleteTarget?.name}</strong> ({deleteTarget?.id}) will be removed from this browser.
          This cannot be undone.
        </p>
      </ConfirmDialog>

      <AdminToast toast={toast} />
    </>
  );
}
