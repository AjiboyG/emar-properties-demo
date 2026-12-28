import { Link } from 'react-router-dom';
import Icon from '../../lib/icons.jsx';
import { StatusBadge } from './AdminUi.jsx';
import { useStore } from '../../data/store.js';
import { formatDate, formatDateTime, formatPrice } from '../../lib/format.js';
import { EASE_EDITORIAL, MotionRouterLink, ReactiveLink, SPRING_SNAPPY, StaggerGrid } from '../../components/Motion.jsx';

function isThisWeek(iso) {
  if (!iso) return false;
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return false;
  return time >= Date.now() - 7 * 86400000;
}

export default function AdminOverview() {
  const { listings, enquiries, saved, views, ui, settings } = useStore();

  const live = listings.filter((l) => l.status === 'live');
  const drafts = listings.filter((l) => l.status === 'draft');
  const weekEnquiries = enquiries.filter((e) => isThisWeek(e.createdAt));
  const sortedEnquiries = [...enquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const recentEnquiries = sortedEnquiries.slice(0, 5);
  const mostViewed = [...listings]
    .map((l) => ({ ...l, viewCount: Number(views[l.id]) || 0 }))
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 5);
  const maxViews = Math.max(1, ...mostViewed.map((l) => l.viewCount));
  const listingById = (id) => listings.find((l) => l.id === id);

  const stats = [
    {
      label: 'Listings live',
      value: live.length,
      note: `${live.filter((l) => l.featured).length} featured on the homepage`,
      icon: 'building',
      to: '/admin/listings',
    },
    {
      label: 'Listings in draft',
      value: drafts.length,
      note: 'Hidden from the public site',
      icon: 'eye-off',
      to: '/admin/listings',
    },
    {
      label: 'Enquiries this week',
      value: weekEnquiries.length,
      note: `${enquiries.filter((e) => e.status === 'new').length} new in total`,
      icon: 'message',
      to: '/admin/enquiries',
    },
    {
      label: 'Saved shortlist count',
      value: saved.length,
      note: 'Homes saved in this browser',
      icon: 'heart',
      to: '/saved',
    },
  ];

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="admin-title">Dashboard</h1>
          <p className="admin-sub">A live view of the showcase. Every change here updates the public pages at once.</p>
        </div>
        <div className="admin-head-actions">
          <ReactiveLink to="/admin/listings/new" className="btn btn-primary btn-sm">
            <Icon name="plus" size={17} />
            <span>Add listing</span>
          </ReactiveLink>
          <ReactiveLink to="/admin/enquiries" className="btn btn-outline btn-sm">
            <span>Open enquiries</span>
          </ReactiveLink>
        </div>
      </header>

      <StaggerGrid as="section" className="stat-cards" aria-label="Key numbers" stagger={0.055}>
        {stats.map((stat) => (
          <MotionRouterLink
            key={stat.label}
            to={stat.to}
            className="stat-card"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.45, ease: EASE_EDITORIAL },
              },
            }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
          >
            <span className="stat-icon">
              <Icon name={stat.icon} size={20} />
            </span>
            <span className="stat-value">{stat.value}</span>
            <span className="stat-label">{stat.label}</span>
            <span className="stat-note">{stat.note}</span>
          </MotionRouterLink>
        ))}
      </StaggerGrid>

      <div className="admin-overview-grid">
        <section className="admin-card" aria-labelledby="viewed-title">
          <div className="admin-card-head">
            <div>
              <h2 id="viewed-title" className="admin-card-title">
                Most viewed listings
              </h2>
              <p className="admin-card-sub">View counts are tracked in this browser for the demo.</p>
            </div>
            <Link to="/admin/listings" className="text-link text-link-sm">
              All listings
            </Link>
          </div>
          {mostViewed.length === 0 ? (
            <p className="admin-empty">No listings yet. Add a listing to see it here.</p>
          ) : (
            <ol className="viewed-list">
              {mostViewed.map((listing, index) => (
                <li key={listing.id} className="viewed-row">
                  <span className="viewed-rank">{index + 1}</span>
                  <div className="viewed-main">
                    <Link to={`/admin/listings/${listing.id}/edit`} className="viewed-title">
                      {listing.title}
                    </Link>
                    <span className="viewed-meta">
                      {listing.id} · {formatPrice(listing, ui.currency, settings.rates)} ·{' '}
                      {listing.status === 'live' ? 'Live' : 'Draft'}
                      {listing.marketStatus !== 'available' ? ` · ${listing.marketStatus === 'sold' ? 'Sold' : 'Rented'}` : ''}
                    </span>
                    <span className="viewed-bar" aria-hidden="true">
                      <span style={{ width: `${Math.max(4, Math.round((listing.viewCount / maxViews) * 100))}%` }} />
                    </span>
                  </div>
                  <span className="viewed-count">
                    {listing.viewCount} <small>views</small>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="admin-card" aria-labelledby="recent-title">
          <div className="admin-card-head">
            <div>
              <h2 id="recent-title" className="admin-card-title">
                Recent enquiries
              </h2>
              <p className="admin-card-sub">From the viewing forms and the contact page.</p>
            </div>
            <Link to="/admin/enquiries" className="text-link text-link-sm">
              All enquiries
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="admin-empty">No enquiries yet. Submit the viewing form or contact form to see one here.</p>
          ) : (
            <ul className="recent-list">
              {recentEnquiries.map((enquiry) => {
                const property = listingById(enquiry.propertyId);
                return (
                  <li key={enquiry.id} className="recent-row">
                    <div className="recent-main">
                      <strong>{enquiry.name}</strong>
                      <span>
                        {property ? property.title : enquiry.propertyTitle || 'General enquiry'} · {formatDate(enquiry.createdAt)}
                      </span>
                      <small>
                        {enquiry.source === 'contact' ? 'Contact form' : `Viewing: ${enquiry.tourType || 'not set'}`}
                        {enquiry.preferredDate ? `, ${formatDate(enquiry.preferredDate)}` : ''}
                      </small>
                    </div>
                    <div className="recent-side">
                      <StatusBadge status={enquiry.status} />
                      <Link to={`/admin/enquiries?open=${enquiry.id}`} className="text-link text-link-sm">
                        Open
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="admin-card admin-card-soft" aria-labelledby="how-title">
        <h2 id="how-title" className="admin-card-title">
          About this console
        </h2>
        <p className="admin-card-sub">
          Last enquiry received {recentEnquiries[0] ? formatDateTime(recentEnquiries[0].createdAt) : 'not yet'}. Use the
          left menu to manage listings, read and update enquiries, adjust currency rates and contact details, or export
          and import the full data set. All changes persist in this browser through localStorage.
        </p>
      </section>
    </>
  );
}
