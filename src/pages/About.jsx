import { Link } from 'react-router-dom';
import Img from '../components/Img.jsx';
import Icon from '../lib/icons.jsx';
import { CtaBand, PageHero } from '../components/Layout.jsx';
import { useStore } from '../data/store.js';
import { LAGOS_IMAGE } from '../data/seed.js';

const VALUES = [
  {
    title: 'Clarity over noise',
    text: 'Fewer listings, better notes and honest cost estimates. We would rather send four right options than forty loose ones.',
  },
  {
    title: 'Rigour before enthusiasm',
    text: 'Title, survey and planning questions are settled early. Excitement can wait until the facts are on the table.',
  },
  {
    title: 'Discretion by default',
    text: 'Prime property attracts attention. We keep our clients names, budgets and timelines out of circulation.',
  },
  {
    title: 'One accountable advisor',
    text: 'You deal with one person who knows the file, rather than a chain of handovers between departments.',
  },
];

export default function About() {
  const { listings, settings } = useStore();
  const live = listings.filter((l) => l.status === 'live');
  const locations = new Set(live.map((l) => l.location));
  const cities = new Set(live.map((l) => l.city));

  return (
    <>
      <PageHero
        eyebrow="About"
        title="A calmer way to buy, rent and let prime property"
        intro="Demo from Riel is a working showcase for a Nigerian real estate advisory practice. It shows how a focused, well-documented service can feel for buyers, tenants, landlords and diaspora clients."
      />

      <section className="section section-tight-top">
        <div className="container">
          <div className="about-grid">
            <div className="about-media">
              <Img src={LAGOS_IMAGE} alt="Waterfront skyline in Lagos" width={1100} className="about-img" />
              <p className="about-caption">Lagos waterfront. Photo for illustration only.</p>
            </div>
            <div className="about-copy">
              <p className="eyebrow">Our approach</p>
              <h2 className="section-title">Property advice that behaves like a professional service</h2>
              <p>
                The Nigerian prime market moves on relationships, timing and documents. A good outcome depends on
                knowing which corridor fits a budget, which title needs a second look and which costs are still to come.
              </p>
              <p>
                We built this showcase around that reality. Every listing states its title document, service charge,
                caution fee and estimated transaction costs up front. The shortlist tool lets you hold homes side by
                side, and the admin console lets the advisory team keep everything current in minutes.
              </p>
              <p>
                This site is a sales demo. The brand name, the listings and the contact details are placeholders, and
                they will be replaced with the client&apos;s own content at launch.
              </p>
              <div className="btn-row">
                <Link to="/services" className="btn btn-primary">
                  Explore our services
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  Talk to an advisor
                </Link>
              </div>
            </div>
          </div>

          <dl className="stat-strip">
            <div>
              <dt>Live demo listings</dt>
              <dd>{live.length}</dd>
            </div>
            <div>
              <dt>Locations covered</dt>
              <dd>{locations.size}</dd>
            </div>
            <div>
              <dt>Cities</dt>
              <dd>{cities.size}</dd>
            </div>
            <div>
              <dt>Offices</dt>
              <dd>{settings.offices.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section section-ice">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">What we stand for</p>
              <h2 className="section-title">Four values, applied to every file</h2>
            </div>
          </div>
          <div className="values-grid">
            {VALUES.map((value, index) => (
              <article key={value.title} className="value-card">
                <span className="value-num">{String(index + 1).padStart(2, '0')}</span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="demo-panel">
            <span className="demo-panel-icon">
              <Icon name="shield" size={24} />
            </span>
            <div>
              <h2 className="section-title section-title-sm">About this demo</h2>
              <p>
                Everything you see here is sample content for evaluation. Listings, names, prices, quotes, the off-plan
                development and contact details are placeholders. Enquiries and admin changes are saved in your browser
                only, so each new device starts from the default demo data.
              </p>
              <p className="fine-print">
                Currency conversions use demo rates of ₦{Number(settings.rates.USD).toLocaleString('en-US')} per $1 and
                ₦{Number(settings.rates.GBP).toLocaleString('en-US')} per £1. They are estimates, not dealing rates.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
