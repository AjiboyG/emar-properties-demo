import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../lib/icons.jsx';
import { PageHero } from '../components/Layout.jsx';
import { addEnquiry, useStore } from '../data/store.js';
import { isValidEmail, whatsappLink } from '../lib/format.js';

const FAQS = [
  {
    q: 'Are these properties real?',
    a: 'No. This is a sales demo. Every listing, name, price and contact detail is a placeholder, and the photos are illustrative stock images. The client\'s real listings and photography replace them at launch.',
  },
  {
    q: 'How do I arrange a viewing?',
    a: 'Open any property page and use the enquiry form. Choose a preferred date and select an in-person visit or a live video walkthrough. In the live site an advisor confirms the appointment within one business day.',
  },
  {
    q: 'Which title documents should I expect to see?',
    a: 'The listings in this demo show a Certificate of Occupancy, Governor\'s Consent, Deed of Assignment or Gazette. Each has different weight, so your lawyer should confirm the document chain and search the land registry before you pay.',
  },
  {
    q: 'Can I buy or rent from outside Nigeria?',
    a: 'Yes, many of our clients do. We arrange live video walkthroughs, share documents and cost sheets in writing, and coordinate with your lawyer and surveyor so that you can make decisions remotely. We still recommend an in-person inspection before final payment where possible.',
  },
  {
    q: 'What is a caution fee?',
    a: 'A caution fee or deposit is a refundable sum held against damage or unpaid bills. It is usually returned at the end of the tenancy or stay, less any agreed deductions. On this site it is shown separately and marked as refundable where it applies.',
  },
  {
    q: 'How are the USD and GBP prices calculated?',
    a: 'They use illustrative demo rates of ₦1,500 to $1 and ₦1,900 to £1. They help you compare price bands, but they are not live exchange rates and do not form part of any offer.',
  },
];

const INTERESTS = [
  'General enquiry',
  'Buying a home',
  'Renting a home',
  'Shortlet stay',
  'Off-plan brochure',
  'Selling or letting my property',
  'Commercial space',
  'Land purchase',
];

const EMPTY = { name: '', email: '', phone: '', interest: 'General enquiry', message: '' };

export default function Contact() {
  const { settings, listings } = useStore();
  const [params] = useSearchParams();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const propertyId = params.get('property') || '';
  const property = listings.find((l) => l.id === propertyId && l.status === 'live');
  const interestParam = params.get('interest') || '';

  useEffect(() => {
    setValues((v) => {
      const next = { ...v };
      let changed = false;
      if (property && !v.message) {
        next.message = `I would like more information about ${property.title} (${property.id}).`;
        changed = true;
      }
      if (interestParam && INTERESTS.includes(interestParam) && v.interest === EMPTY.interest) {
        next.interest = interestParam;
        changed = true;
      }
      return changed ? next : v;
    });
    // Only runs when the link parameters change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId, interestParam]);

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (values.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!isValidEmail(values.email)) next.email = 'Enter a valid email address, for example name@example.com.';
    if (values.phone.trim() && values.phone.replace(/[^\d]/g, '').length < 7) {
      next.phone = 'Enter a valid phone number or leave this field empty.';
    }
    if (!INTERESTS.includes(values.interest)) next.interest = 'Choose what your message is about.';
    if (values.message.trim().length < 10) next.message = 'Write a short message of at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const id = addEnquiry({
      name: values.name,
      email: values.email,
      phone: values.phone,
      propertyId: property?.id || '',
      propertyTitle: property?.title || values.interest,
      preferredDate: '',
      tourType: '',
      message: values.message,
      source: 'contact',
    });
    setSubmitted({ id, name: values.name.trim(), interest: values.interest });
    setValues({ ...EMPTY, interest: values.interest });
  }

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Start a conversation with an advisor"
        intro="Tell us what you are looking for, or ask a question about a listing. In the live site, an advisor replies within one business day. This demo stores messages in your browser and shows them in the demo admin console."
      />

      <section className="section section-tight-top">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info">
              <div className="contact-card">
                <h2 className="contact-card-title">Offices</h2>
                <ul className="contact-list">
                  {settings.offices.map((office) => (
                    <li key={office}>
                      <span className="contact-icon">
                        <Icon name="pin" size={18} />
                      </span>
                      <div>
                        <strong>{office}</strong>
                        <span>By appointment. Placeholder address for the demo.</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="contact-card">
                <h2 className="contact-card-title">Direct lines</h2>
                <ul className="contact-list">
                  <li>
                    <span className="contact-icon">
                      <Icon name="mail" size={18} />
                    </span>
                    <div>
                      <strong>Email</strong>
                      <a href={`mailto:${settings.contact.email}`}>{settings.contact.email}</a>
                    </div>
                  </li>
                  <li>
                    <span className="contact-icon">
                      <Icon name="phone" size={18} />
                    </span>
                    <div>
                      <strong>Phone</strong>
                      <a href={`tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`}>{settings.contact.phone}</a>
                    </div>
                  </li>
                  <li>
                    <span className="contact-icon">
                      <Icon name="whatsapp" size={18} />
                    </span>
                    <div>
                      <strong>WhatsApp</strong>
                      <a
                        href={whatsappLink(settings.contact.whatsapp, `Hello ${settings.brand}, I have an enquiry about a property.`)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Start a WhatsApp chat
                      </a>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="contact-card contact-card-soft">
                <h2 className="contact-card-title">Planning a viewing?</h2>
                <p>
                  Each property page has a viewing form where you can choose a date and an in-person visit or a live
                  video walkthrough.
                </p>
                <Link to="/listings" className="text-link">
                  Browse listings <Icon name="arrow-right" size={16} />
                </Link>
              </div>
            </div>

            <div className="contact-form-card">
              {submitted ? (
                <div className="form-success" role="status">
                  <span className="form-success-icon">
                    <Icon name="check" size={22} />
                  </span>
                  <h2>Message received</h2>
                  <p>
                    Thank you, {submitted.name}. Your reference is <strong>{submitted.id}</strong>. This is a demo, so
                    nothing was sent by email. Your message is saved in this browser under &ldquo;{submitted.interest}
                    &rdquo; and appears in the demo admin console.
                  </p>
                  <button type="button" className="btn btn-outline" onClick={() => setSubmitted(null)}>
                    Write another message
                  </button>
                </div>
              ) : (
                <form className="form" onSubmit={submit} noValidate aria-label="Contact form">
                  <h2 className="contact-card-title">Send a message</h2>
                  {property && (
                    <p className="form-context">
                      <Icon name="building" size={16} />
                      <span>
                        Enquiring about <strong>{property.title}</strong> ({property.id})
                      </span>
                    </p>
                  )}
                  <div className="form-row">
                    <div className="field">
                      <label className="field-label" htmlFor="cf-name">
                        Full name
                      </label>
                      <input
                        id="cf-name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => update('name', e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'cf-name-error' : undefined}
                        placeholder="For example, Tunde Bakare"
                      />
                      {errors.name && (
                        <span className="field-error" id="cf-name-error">
                          {errors.name}
                        </span>
                      )}
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="cf-email">
                        Email address
                      </label>
                      <input
                        id="cf-email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => update('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'cf-email-error' : undefined}
                        placeholder="name@example.com"
                      />
                      {errors.email && (
                        <span className="field-error" id="cf-email-error">
                          {errors.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="field">
                      <label className="field-label" htmlFor="cf-phone">
                        Phone or WhatsApp <span className="optional">(optional)</span>
                      </label>
                      <input
                        id="cf-phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'cf-phone-error' : undefined}
                        placeholder="+234 800 000 0000"
                      />
                      {errors.phone && (
                        <span className="field-error" id="cf-phone-error">
                          {errors.phone}
                        </span>
                      )}
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="cf-interest">
                        What is this about?
                      </label>
                      <span className="select-wrap">
                        <select id="cf-interest" value={values.interest} onChange={(e) => update('interest', e.target.value)}>
                          {INTERESTS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                        <Icon name="chevron-down" size={16} />
                      </span>
                      {errors.interest && <span className="field-error">{errors.interest}</span>}
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="cf-message">
                      Message
                    </label>
                    <textarea
                      id="cf-message"
                      rows="6"
                      value={values.message}
                      onChange={(e) => update('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'cf-message-error' : undefined}
                      placeholder="Tell us your preferred corridor, budget, timing or question."
                    />
                    {errors.message && (
                      <span className="field-error" id="cf-message-error">
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary">
                    Send message
                    <Icon name="arrow-right" size={17} />
                  </button>
                  <p className="fine-print">
                    Demo form. Messages are stored in this browser only and appear in the demo admin console. No email
                    is sent.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-ice" id="faq">
        <div className="container faq-wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Questions</p>
              <h2 className="section-title">Frequently asked questions</h2>
            </div>
            <p className="section-note">Short answers to the questions buyers and tenants ask us most often.</p>
          </div>
          <div className="accordion">
            {FAQS.map((item, index) => {
              const open = openFaq === index;
              return (
                <div key={item.q} className={`accordion-item ${open ? 'is-open' : ''}`}>
                  <h3>
                    <button
                      type="button"
                      className="accordion-trigger"
                      aria-expanded={open}
                      aria-controls={`faq-panel-${index}`}
                      id={`faq-button-${index}`}
                      onClick={() => setOpenFaq(open ? -1 : index)}
                    >
                      <span>{item.q}</span>
                      <Icon name="chevron-down" size={20} />
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    className="accordion-panel"
                    hidden={!open}
                  >
                    <p>{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
