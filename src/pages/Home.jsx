import { useState } from 'react';
import { Link } from 'react-router-dom';
import Img from '../components/Img.jsx';
import SearchDock from '../components/SearchDock.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import Estimator from '../components/Estimator.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { HERO_IMAGE, LAGOS_IMAGE, OFFPLAN_IMAGE, CURRENCY_NOTE } from '../data/seed.js';
import { formatMoney, formatPrice, listingArea, listingPill } from '../lib/format.js';
import { CtaBand } from '../components/Layout.jsx';

const LIFESTYLE = [
  { label: 'Waterfront living', icon: 'pin', to: '/listings?q=waterfront', note: 'Lagoon and creek frontage' },
  { label: 'Penthouses', icon: 'building', to: '/listings?type=penthouse', note: 'Top-floor views' },
  { label: 'Gated estates', icon: 'shield', to: '/listings?q=estate', note: 'Managed and secure' },
  { label: 'Serviced residences', icon: 'services', to: '/listings?type=apartment', note: 'Facilities included' },
  { label: 'Shortlet stays', icon: 'key', to: '/listings?txn=shortlet', note: 'Furnished, by the night' },
  { label: 'Commercial space', icon: 'chart', to: '/listings?txn=commercial', note: 'Offices and floor plates' },
  { label: 'Titled land', icon: 'map', to: '/listings?txn=land', note: 'Verified documents' },
];

const CORRIDORS = [
  {
    key: 'ikoyi',
    name: 'Ikoyi & Banana Island',
    match: ['Ikoyi', 'Banana Island'],
    to: '/listings?location=Ikoyi',
    blurb: 'Lagoon-front villas, penthouses and quiet, tree-lined streets on Lagos Island.',
    listingId: 'BI-01',
    className: 'bento-large',
  },
  {
    key: 'vi',
    name: 'Victoria Island',
    match: ['Victoria Island'],
    to: '/listings?location=Victoria%20Island',
    blurb: 'Waterfront apartments and Grade-A commercial space in the business core.',
    listingId: 'VI-02',
    className: '',
  },
  {
    key: 'lekki',
    name: 'Lekki Phase 1',
    match: ['Lekki Phase 1'],
    to: '/listings?location=Lekki%20Phase%201',
    blurb: 'New-build duplexes and serviced apartments minutes from Admiralty Way.',
    listingId: 'LK-01',
    className: '',
  },
  {
    key: 'abuja',
    name: 'Maitama & Guzape',
    match: ['Maitama', 'Guzape'],
    to: '/listings?location=Maitama',
    blurb: 'Diplomatic residences and hillside villas in Abuja\'s most settled districts.',
    listingId: 'MT-01',
    className: 'bento-wide',
  },
];

const FEATURED_TABS = [
  { id: 'all', label: 'All' },
  { id: 'sale', label: 'For Sale' },
  { id: 'rent', label: 'For Rent' },
  { id: 'shortlet', label: 'Shortlet' },
];

const TRUST_POINTS = [
  { icon: 'shield', title: 'Title verification first', text: 'We review the document trail before a client commits to a property.' },
  { icon: 'eye-off', title: 'Discreet representation', text: 'Your search, budget and timing stay private, as they should.' },
  { icon: 'user', title: 'One point of contact', text: 'A single advisor coordinates viewings, lawyers, surveyors and the closing.' },
  { icon: 'chart', title: 'Costs without surprises', text: 'Every estimate sets out the price, fees and deposits in plain figures.' },
];

const STEPS = [
  { title: 'Brief and shortlist', text: 'We agree the corridor, budget, timing and the non-negotiables, then send a focused shortlist.' },
  { title: 'Inspections', text: 'Visit in person or by live video. We arrange access and flag anything that needs a second look.' },
  { title: 'Due diligence', text: 'Lawyers and surveyors confirm title, boundaries and any encumbrances before you pay.' },
  { title: 'Closing and handover', text: 'We coordinate payment, documentation, keys and the move-in schedule through to the end.' },
];

const QUOTES = [
  {
    quote:
      'They removed the noise. Four shortlisted homes instead of forty, two viewings, and a clear cost sheet that matched the final numbers.',
    name: 'Adaeze O.',
    role: 'Buyer, Ikoyi',
  },
  {
    quote:
      'I was in London for most of the process. The live video walkthroughs were honest about every small thing, which is why I trusted the advice.',
    name: 'Sarah C.',
    role: 'Diaspora buyer, Lekki Phase 1',
  },
  {
    quote:
      'The team handled the landlord, the lawyer and the facility manager. I only had to show up for the inspection and the signing.',
    name: 'Tunde B.',
    role: 'Tenant, Maitama',
  },
];

export default function Home() {
  const { listings, ui, settings } = useStore();
  const [featuredTab, setFeaturedTab] = useState('all');
  const live = listings.filter((l) => l.status === 'live');
  const flagship = live.find((l) => l.id === 'BI-01') || live.find((l) => l.featured) || live[0];
  const corridorCount = new Set(live.map((l) => l.location)).size;
  const officeCount = Math.max(1, settings.offices.length);
  const featured = live.filter((l) => l.featured);
  const visibleFeatured = (featuredTab === 'all' ? featured : featured.filter((l) => l.transaction === featuredTab)).slice(0, 6);
  const listingById = (id) => listings.find((l) => l.id === id);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <Img src={HERO_IMAGE} alt="" width={1900} className="hero-img" eager />
          <div className="hero-scrim" />
        </div>
        <div className="container hero-inner">
          <p className="eyebrow eyebrow-light">Lagos and Abuja · Nigeria</p>
          <h1 className="hero-title">Architectural Living Across Nigeria&apos;s Prime Corridors</h1>
          <p className="hero-text">
            A considered collection of villas, penthouses, serviced residences, commercial floors and titled land,
            presented with the detail that serious decisions deserve.
          </p>
          <div className="hero-meta">
            <span>
              <strong>{live.length}</strong> live listings
            </span>
            <span>
              <strong>{corridorCount}</strong> prime corridors
            </span>
            <span>
              <strong>{officeCount}</strong> {officeCount === 1 ? 'office' : 'offices'}
            </span>
          </div>
        </div>
      </section>

      <div className="container dock-wrap">
        <SearchDock />
      </div>

      {/* Lifestyle grid */}
      <section className="lifestyle-strip" aria-label="Browse by lifestyle">
        <div className="container">
          <div className="lifestyle-grid">
            {LIFESTYLE.map((item) => (
              <Link key={item.label} to={item.to} className="lifestyle-item">
                <span className="lifestyle-icon">
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="lifestyle-copy">
                  <strong>{item.label}</strong>
                  <small>{item.note}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship spotlight */}
      {flagship && (
        <section className="section">
          <div className="container">
            <div className="spotlight">
              <div className="spotlight-media">
                <Img src={flagship.photos[0]} alt={flagship.title} width={1100} className="spotlight-img" eager />
                <span className={`pill pill-${listingPill(flagship).tone} spotlight-pill`}>{listingPill(flagship).label}</span>
                <span className="spotlight-ref">{flagship.id}</span>
              </div>
              <div className="spotlight-body">
                <p className="eyebrow">Flagship residence</p>
                <h2 className="section-title">{flagship.title}</h2>
                <p className="spotlight-loc">
                  <Icon name="pin" size={16} />
                  <span>{listingArea(flagship)}</span>
                </p>
                <p className="spotlight-price">{formatPrice(flagship, ui.currency, settings.rates)}</p>
                <p className="spotlight-text">{flagship.description}</p>
                <ul className="spec-row" aria-label="Key details">
                  {flagship.beds > 0 && (
                    <li>
                      <Icon name="bed" size={18} />
                      <span>{flagship.beds} bedrooms</span>
                    </li>
                  )}
                  {flagship.baths > 0 && (
                    <li>
                      <Icon name="bath" size={18} />
                      <span>{flagship.baths} bathrooms</span>
                    </li>
                  )}
                  <li>
                    <Icon name="area" size={18} />
                    <span>{Number(flagship.sqm).toLocaleString('en-US')} sqm</span>
                  </li>
                  <li>
                    <Icon name="car" size={18} />
                    <span>{flagship.parking} parking</span>
                  </li>
                </ul>
                <div className="chip-row" aria-label="Selected amenities">
                  {flagship.amenities.slice(0, 4).map((a) => (
                    <span key={a} className="chip chip-static">
                      {a}
                    </span>
                  ))}
                </div>
                <div className="btn-row">
                  <Link to={`/listings/${flagship.id}`} className="btn btn-primary">
                    <span>View this residence</span>
                    <Icon name="arrow-right" size={17} />
                  </Link>
                  <Link to={`/listings/${flagship.id}?enquire=1`} className="btn btn-outline">
                    Book a private viewing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured collection */}
      <section className="section section-ice">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Featured collection</p>
              <h2 className="section-title">A short, edited list of available homes</h2>
            </div>
            <div className="seg-tabs" role="tablist" aria-label="Filter featured homes">
              {FEATURED_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={featuredTab === tab.id}
                  className={`seg-tab ${featuredTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => setFeaturedTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleFeatured.length > 0 ? (
            <div className="cards-grid">
              {visibleFeatured.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="empty-inline">
              <p>No featured listings match this filter right now. The full collection is one click away.</p>
              <Link to="/listings" className="btn btn-outline">
                Browse all listings
              </Link>
            </div>
          )}

          <div className="section-foot">
            <p className="fine-print">
              {CURRENCY_NOTE} Prices are shown in {ui.currency}. All figures are illustrative.
            </p>
            <Link to="/listings" className="text-link">
              View all {live.length} listings <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Prime corridors bento */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Prime corridors</p>
              <h2 className="section-title">Four addresses that define the market</h2>
            </div>
            <p className="section-note">
              Each corridor has its own rhythm, price band and document history. Start with the one that fits your plan.
            </p>
          </div>
          <div className="bento">
            {CORRIDORS.map((corridor) => {
              const source = listingById(corridor.listingId);
              const count = live.filter((l) => corridor.match.includes(l.location)).length;
              return (
                <Link key={corridor.key} to={corridor.to} className={`bento-card ${corridor.className}`}>
                  <Img
                    src={source?.photos[0]}
                    alt={corridor.name}
                    width={corridor.className === 'bento-large' ? 1100 : 700}
                    className="bento-img"
                  />
                  <span className="bento-scrim" aria-hidden="true" />
                  <span className="bento-content">
                    <span className="bento-count">
                      {count} {count === 1 ? 'listing' : 'listings'}
                    </span>
                    <span className="bento-name">{corridor.name}</span>
                    <span className="bento-blurb">{corridor.blurb}</span>
                    <span className="bento-link">
                      Explore corridor <Icon name="arrow-right" size={16} />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Advisory and trust band */}
      <section className="advisory">
        <div className="container advisory-grid">
          <div className="advisory-copy">
            <p className="eyebrow eyebrow-light">Advisory and representation</p>
            <h2 className="section-title section-title-light">Quiet, rigorous advice from first viewing to final signature.</h2>
            <p className="advisory-text">
              Prime property in Lagos and Abuja rewards preparation. Our role is to narrow the search, test the facts
              and keep every party moving so you can decide with confidence.
            </p>
            <Link to="/services" className="btn btn-light">
              <span>Explore our services</span>
              <Icon name="arrow-right" size={17} />
            </Link>
          </div>
          <div className="advisory-points">
            {TRUST_POINTS.map((point) => (
              <div key={point.title} className="advisory-point">
                <span className="advisory-icon">
                  <Icon name={point.icon} size={20} />
                </span>
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transaction cost estimator */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Transaction cost estimator</p>
              <h2 className="section-title">Know the full figure before you commit</h2>
            </div>
            <p className="section-note">
              Move the slider to see an illustrative breakdown for a purchase, a rental or a shortlet stay, shown in your
              selected currency.
            </p>
          </div>
          <Estimator />
        </div>
      </section>

      {/* Acquisition process */}
      <section className="section section-ice">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">How acquisition works</p>
              <h2 className="section-title">Four steps, clearly owned</h2>
            </div>
          </div>
          <ol className="process-grid">
            {STEPS.map((step, i) => (
              <li key={step.title} className="process-step">
                <span className="process-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Off-plan spotlight */}
      <section className="section">
        <div className="container">
          <div className="offplan">
            <div className="offplan-media">
              <Img src={OFFPLAN_IMAGE} alt="Illustrative off-plan residence with pool and terrace" width={1000} className="offplan-img" />
              <span className="offplan-tag">Illustrative development</span>
            </div>
            <div className="offplan-body">
              <p className="eyebrow">Off-plan spotlight</p>
              <h2 className="section-title">The Oyster, Lekki Phase 1</h2>
              <p className="offplan-text">
                A boutique scheme of two and three-bedroom residences arranged around a central courtyard, with a lap
                pool, residents&apos; lounge and full backup power. A short walk from Admiralty Way and the Link Bridge.
              </p>
              <dl className="offplan-facts">
                <div>
                  <dt>Residences</dt>
                  <dd>2 and 3 bedroom apartments</dd>
                </div>
                <div>
                  <dt>Guide price from</dt>
                  <dd>{formatMoney(185000000, ui.currency, settings.rates)}</dd>
                </div>
                <div>
                  <dt>Completion</dt>
                  <dd>Q4 2027 (illustrative)</dd>
                </div>
                <div>
                  <dt>Payment plan</dt>
                  <dd>30% on reservation, balance over 18 months</dd>
                </div>
              </dl>
              <div className="btn-row">
                <Link to="/contact?interest=Off-plan%20brochure" className="btn btn-primary">
                  Request the brochure
                </Link>
                <Link to="/listings?location=Lekki%20Phase%201" className="btn btn-outline">
                  See Lekki Phase 1 homes
                </Link>
              </div>
              <p className="fine-print">
                This development is illustrative and forms part of the demo. Plans, prices and dates are placeholders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Client quotes */}
      <section className="section section-ice">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Client stories</p>
              <h2 className="section-title">What working with us feels like</h2>
            </div>
            <p className="section-note">Illustrative quotes written for this demo. They do not describe real clients.</p>
          </div>
          <div className="quote-grid">
            {QUOTES.map((item) => (
              <figure key={item.name} className="quote-card">
                <span className="quote-mark" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote>{item.quote}</blockquote>
                <figcaption>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section">
        <div className="container">
          <div className="spotlight spotlight-reverse">
            <div className="spotlight-media spotlight-media-short">
              <Img src={LAGOS_IMAGE} alt="Lagos waterfront skyline at dusk" width={1000} className="spotlight-img" />
            </div>
            <div className="spotlight-body">
              <p className="eyebrow">Plan your move</p>
              <h2 className="section-title">Start with a conversation, not a commitment</h2>
              <p className="spotlight-text">
                Whether you are buying in Ikoyi, renting in Maitama or testing a shortlet in Lekki, tell us what matters
                most. We will come back with a shortlist, a cost view and the next sensible step.
              </p>
              <div className="btn-row">
                <Link to="/contact" className="btn btn-primary">
                  Contact an advisor
                  <Icon name="arrow-right" size={17} />
                </Link>
                <Link to="/listings" className="btn btn-outline">
                  Browse listings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
