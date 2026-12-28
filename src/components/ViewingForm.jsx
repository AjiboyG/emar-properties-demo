import { useState } from 'react';
import Icon from '../lib/icons.jsx';
import { addEnquiry, useStore } from '../data/store.js';
import { formatDate, isValidEmail, todayISO, whatsappLink } from '../lib/format.js';

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  date: '',
  tourType: 'In person',
  message: '',
};

export default function ViewingForm({ listing }) {
  const { settings } = useStore();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const today = todayISO();

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const next = {};
    if (values.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!isValidEmail(values.email)) next.email = 'Enter a valid email address, for example name@example.com.';
    if (values.phone.trim() && values.phone.replace(/[^\d]/g, '').length < 7) {
      next.phone = 'Enter a valid phone number or leave this field empty.';
    }
    if (!values.date) next.date = 'Choose a preferred date.';
    else if (values.date < today) next.date = 'Choose today or a later date.';
    if (!['In person', 'Live video'].includes(values.tourType)) next.tourType = 'Choose how you would like to view.';
    if (values.message.trim().length < 10) next.message = 'Tell us what you would like to see or ask, using at least 10 characters.';
    return next;
  }

  function submit(event) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = addEnquiry({
      name: values.name,
      email: values.email,
      phone: values.phone,
      propertyId: listing.id,
      propertyTitle: listing.title,
      preferredDate: values.date,
      tourType: values.tourType,
      message: values.message,
      source: 'viewing',
    });
    setSubmitted({
      id,
      date: values.date,
      tourType: values.tourType,
      name: values.name.trim(),
    });
  }

  if (submitted) {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon">
          <Icon name="check" size={22} />
        </span>
        <h3>Enquiry received</h3>
        <p>
          Thank you, {submitted.name}. Your reference is <strong>{submitted.id}</strong>. In the live site an advisor
          would confirm your {submitted.tourType.toLowerCase()} viewing for {formatDate(submitted.date)} within one
          business day.
        </p>
        <p className="fine-print">
          This is a demo. The enquiry is saved in this browser only and now appears in the demo admin console.
        </p>
        <button
          type="button"
          className="btn btn-outline btn-block"
          onClick={() => {
            setValues(EMPTY);
            setSubmitted(null);
          }}
        >
          Send another enquiry
        </button>
        <a
          className="btn btn-whatsapp btn-block"
          href={whatsappLink(
            settings.contact.whatsapp,
            `Hello ${settings.brand}, I have just sent an enquiry (${submitted.id}) about ${listing.title} (${listing.id}).`,
          )}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="whatsapp" size={18} />
          <span>Ask on WhatsApp</span>
        </a>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate aria-label={`Enquire about ${listing.title}`}>
      <div className="field">
        <label className="field-label" htmlFor="vf-name">
          Full name
        </label>
        <input
          id="vf-name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'vf-name-error' : undefined}
          placeholder="For example, Adaeze Nwosu"
        />
        {errors.name && (
          <span className="field-error" id="vf-name-error">
            {errors.name}
          </span>
        )}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="vf-email">
          Email address
        </label>
        <input
          id="vf-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'vf-email-error' : undefined}
          placeholder="name@example.com"
        />
        {errors.email && (
          <span className="field-error" id="vf-email-error">
            {errors.email}
          </span>
        )}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="vf-phone">
          Phone or WhatsApp <span className="optional">(optional)</span>
        </label>
        <input
          id="vf-phone"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(e) => update('phone', e.target.value)}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'vf-phone-error' : undefined}
          placeholder="+234 800 000 0000"
        />
        {errors.phone && (
          <span className="field-error" id="vf-phone-error">
            {errors.phone}
          </span>
        )}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="vf-date">
          Preferred date
        </label>
        <input
          id="vf-date"
          type="date"
          min={today}
          value={values.date}
          onChange={(e) => update('date', e.target.value)}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? 'vf-date-error' : undefined}
        />
        {errors.date && (
          <span className="field-error" id="vf-date-error">
            {errors.date}
          </span>
        )}
      </div>

      <fieldset className="field field-fieldset">
        <legend className="field-label">How would you like to view?</legend>
        <div className="radio-cards">
          {[
            { value: 'In person', icon: 'user', hint: 'Meet an advisor at the property' },
            { value: 'Live video', icon: 'video', hint: 'Private walkthrough on WhatsApp or Zoom' },
          ].map((option) => (
            <label key={option.value} className={`radio-card ${values.tourType === option.value ? 'is-checked' : ''}`}>
              <input
                type="radio"
                name="tourType"
                value={option.value}
                checked={values.tourType === option.value}
                onChange={(e) => update('tourType', e.target.value)}
              />
              <Icon name={option.icon} size={18} />
              <span>
                <strong>{option.value}</strong>
                <small>{option.hint}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label className="field-label" htmlFor="vf-message">
          Message
        </label>
        <textarea
          id="vf-message"
          rows="4"
          value={values.message}
          onChange={(e) => update('message', e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'vf-message-error' : undefined}
          placeholder="Share your preferred time, questions about the title or anything else we should know."
        />
        {errors.message && (
          <span className="field-error" id="vf-message-error">
            {errors.message}
          </span>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-block">
        Request a viewing
      </button>
      <p className="fine-print">
        Demo form. Enquiries are stored in this browser only and appear in the demo admin console. No message is sent.
      </p>
      <a
        className="btn btn-whatsapp btn-block"
        href={whatsappLink(
          settings.contact.whatsapp,
          `Hello ${settings.brand}, I would like to ask about ${listing.title} (${listing.id}).`,
        )}
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="whatsapp" size={18} />
        <span>Ask on WhatsApp</span>
      </a>
    </form>
  );
}
