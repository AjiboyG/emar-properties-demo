import { Link } from 'react-router-dom';
import Icon from '../lib/icons.jsx';
import { CtaBand, PageHero } from '../components/Layout.jsx';

const SERVICES = [
  {
    icon: 'key',
    title: 'Buyer representation',
    text: 'We turn a broad search into a short, tested list, then stay with you through inspection, negotiation and closing.',
    points: ['Corridor and budget briefing', 'Curated shortlist with cost views', 'Offer strategy and closing coordination'],
  },
  {
    icon: 'building',
    title: 'Seller and landlord advisory',
    text: 'A clear view of what your property should achieve, how to present it and which offers deserve serious attention.',
    points: ['Pricing and presentation guidance', 'Qualified buyer and tenant sourcing', 'Offer review and negotiation support'],
  },
  {
    icon: 'services',
    title: 'Lettings and shortlet placement',
    text: 'We match serviced apartments and shortlet homes with the right tenants, and set expectations on both sides.',
    points: ['Tenant screening and reference checks', 'Lease and shortlet terms review', 'Check-in and handover coordination'],
  },
  {
    icon: 'chart',
    title: 'Off-plan and development advisory',
    text: 'Buying before completion can be rewarding, but it needs a harder look at the developer, the documents and the payment plan.',
    points: ['Developer and scheme due diligence', 'Payment plan and delivery risk review', 'Milestone inspections before handover'],
  },
  {
    icon: 'shield',
    title: 'Title verification and due diligence',
    text: 'We work with your lawyers and surveyors to confirm that what you are buying is what the documents describe.',
    points: ['Land registry and file searches', 'Survey and boundary checks', 'Registration follow-through'],
  },
  {
    icon: 'video',
    title: 'Relocation and diaspora support',
    text: 'For clients outside Nigeria, we act as your eyes on the ground with honest walkthroughs and steady updates.',
    points: ['Live video viewings with commentary', 'Remote closing coordination', 'Settling-in guidance after handover'],
  },
];

const PRINCIPLES = [
  {
    icon: 'shield',
    title: 'We start with the documents',
    text: 'A beautiful home with a weak title is not a bargain. Title and planning checks come before price excitement.',
  },
  {
    icon: 'eye-off',
    title: 'We keep your search private',
    text: 'Your budget, timing and personal details are shared only with the people who need them to move the transaction.',
  },
  {
    icon: 'message',
    title: 'We write things down',
    text: 'Shortlists, cost estimates, viewing notes and next steps arrive in writing so nothing rests on memory.',
  },
];

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Advisory for every stage of the move"
        intro="From a first shortlist to the final signature, our work is to make prime Nigerian property easier to judge and safer to commit to. Choose the support you need, or ask us to handle the whole process."
      />

      <section className="section section-tight-top">
        <div className="container">
          <div className="services-grid">
            {SERVICES.map((service) => (
              <article key={service.title} className="service-card">
                <span className="service-icon">
                  <Icon name={service.icon} size={22} />
                </span>
                <h2>{service.title}</h2>
                <p>{service.text}</p>
                <ul className="service-points">
                  {service.points.map((point) => (
                    <li key={point}>
                      <Icon name="check" size={15} strokeWidth={2} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-ice">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">How we work</p>
              <h2 className="section-title">Three habits that protect our clients</h2>
            </div>
            <p className="section-note">Our engagement terms are agreed in writing before any work starts.</p>
          </div>
          <div className="principles-grid">
            {PRINCIPLES.map((item) => (
              <article key={item.title} className="principle-card">
                <span className="service-icon">
                  <Icon name={item.icon} size={21} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="services-cta">
            <p>
              Not sure which service fits? Tell us where you are in the process and we will point you to the right next
              step, with no obligation.
            </p>
            <Link to="/contact" className="btn btn-primary">
              Ask an advisor
              <Icon name="arrow-right" size={17} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
