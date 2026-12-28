import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../../lib/icons.jsx';
import { AdminToast, ConfirmDialog, StatusBadge, useToast } from './AdminUi.jsx';
import { deleteEnquiry, updateEnquiry, useStore } from '../../data/store.js';
import { ENQUIRY_STATUSES } from '../../data/seed.js';
import { formatDate, formatDateTime } from '../../lib/format.js';
import { EASE_EDITORIAL, ReactiveButton, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../components/Motion.jsx';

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

  const filterItems = [{ id: 'all', label: 'All' }, ...ENQUIRY_STATUSES];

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

      <div className="admin-filter-grid admin-filter-grid-mb" role="group" aria-label="Filter enquiries by status">
        {filterItems.map((status) => {
          const active = statusFilter === status.id;
          return (
            <motion.button
              key={status.id}
              type="button"
              className={`filter-chip ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => setStatusFilter(status.id)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
            >
              {active && (
                <motion.span
                  layoutId="admin-enquiries-filter-bg"
                  className="type-chip-bg"
                  transition={SPRING_SNAPPY}
                  aria-hidden="true"
                />
              )}
              <span className="motion-btn-label">
                {status.label} <span className="admin-chip-count">{counts[status.id] || 0}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-block">
            <p className="admin-empty">
              {sorted.length === 0
                ? 'No enquiries yet. Submit the viewing form on a property page or the contact form to see one here.'
                : 'No enquiries have this status right now.'}
            </p>
            {sorted.length > 0 && (
              <ReactiveButton type="button" className="btn btn-outline btn-sm" onClick={() => setStatusFilter('all')}>
                Show all enquiries
              </ReactiveButton>
            )}
          </div>
        </div>
      ) : (
        <div className="admin-enquiries-grid">
          {filtered.map((enquiry, idx) => {
            const listing = listingFor(enquiry);
            return (
              <motion.article
                key={enquiry.id}
                className={`admin-enquiry-card ${openId === enquiry.id ? 'is-selected' : ''}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.42, delay: Math.min(idx % 6, 5) * 0.04, ease: EASE_EDITORIAL }}
              >
                <div className="admin-ecard-top">
                  <StatusBadge status={enquiry.status} />
                  <span className="admin-ecard-ref">{enquiry.id}</span>
                </div>

                <h2 className="admin-ecard-name">{enquiry.name}</h2>
                <p className="admin-ecard-source">
                  {enquiry.source === 'contact' ? 'Contact form' : 'Viewing request'} · {formatDate(enquiry.createdAt)}
                </p>

                <div className="admin-ecard-prop">
                  <Icon name="building" size={14} />
                  <span>{listing ? listing.title : enquiry.propertyTitle || 'General enquiry'}</span>
                </div>

                <div className="admin-ecard-contact">
                  <span>{enquiry.email}</span>
                  {enquiry.phone && <small>{enquiry.phone}</small>}
                </div>

                <div className="admin-ecard-foot">
                  <span className="admin-ecard-date">
                    {enquiry.preferredDate ? `Viewing ${formatDate(enquiry.preferredDate)}` : enquiry.tourType || 'No date set'}
                  </span>
                  <ReactiveButton type="button" className="btn btn-outline btn-xs" onClick={() => openEnquiry(enquiry.id)}>
                    Open
                  </ReactiveButton>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <p className="fine-print admin-footnote">
        Showing {filtered.length} of {sorted.length} enquiries. Status changes save immediately.
      </p>

      {/* Enquiry detail drawer */}
      <AnimatePresence>
        {selected && (
          <div className="drawer-layer">
            <motion.button
              type="button"
              className="drawer-backdrop"
              aria-label="Close enquiry"
              onClick={closeDrawer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            />
            <motion.aside
              className="drawer drawer-detail"
              role="dialog"
              aria-modal="true"
              aria-label={`Enquiry from ${selected.name}`}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            >
              <div className="drawer-head">
                <div>
                  <p className="eyebrow">Enquiry {selected.id}</p>
                  <h2>{selected.name}</h2>
                </div>
                <motion.button
                  type="button"
                  className="icon-btn"
                  aria-label="Close enquiry"
                  onClick={closeDrawer}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                >
                  <Icon name="close" size={20} />
                </motion.button>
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
                <ReactiveButton type="button" className="btn btn-outline btn-sm btn-danger-outline" onClick={() => setDeleteId(selected.id)}>
                  <Icon name="trash" size={16} />
                  <span>Delete enquiry</span>
                </ReactiveButton>
                <ReactiveButton type="button" className="btn btn-primary btn-sm" onClick={closeDrawer}>
                  Close
                </ReactiveButton>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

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
