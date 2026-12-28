import { useState } from 'react';
import Icon from '../../lib/icons.jsx';
import { ReactiveButton } from '../../components/Motion.jsx';
import { AdminToast, useToast } from './AdminUi.jsx';
import { updateSettings, useStore } from '../../data/store.js';
import { isValidEmail } from '../../lib/format.js';

function toForm(settings) {
  return {
    rates: { USD: String(settings.rates.USD), GBP: String(settings.rates.GBP) },
    contact: { ...settings.contact },
    offices: [...settings.offices],
    demoNoticeEnabled: settings.demoNoticeEnabled,
    demoNotice: settings.demoNotice,
  };
}

export default function AdminSettings() {
  const { settings } = useStore();
  const [form, setForm] = useState(() => toForm(settings));
  const [errors, setErrors] = useState({});
  const { toast, showToast } = useToast();

  function clearError(key) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function setRate(code, value) {
    setForm((f) => ({ ...f, rates: { ...f.rates, [code]: value } }));
    clearError('rates');
  }

  function setContact(field, value) {
    setForm((f) => ({ ...f, contact: { ...f.contact, [field]: value } }));
    clearError(field);
  }

  function setOffice(index, value) {
    setForm((f) => ({ ...f, offices: f.offices.map((o, i) => (i === index ? value : o)) }));
    clearError('offices');
  }

  function addOffice() {
    setForm((f) => ({ ...f, offices: [...f.offices, ''] }));
    setErrors((prev) => ({ ...prev, offices: undefined }));
  }

  function removeOffice(index) {
    setForm((f) => ({ ...f, offices: f.offices.filter((_, i) => i !== index) }));
  }

  function save(event) {
    event.preventDefault();
    const next = {};
    const usd = Number(form.rates.USD);
    const gbp = Number(form.rates.GBP);
    if (!(usd > 0) || !(gbp > 0)) next.rates = 'Enter a positive Naira rate for both the US Dollar and the Pound.';
    if (!isValidEmail(form.contact.email)) next.email = 'Enter a valid contact email address.';
    if (form.contact.phone.trim().length < 7) next.phone = 'Enter a contact phone number.';
    if (form.contact.whatsapp.trim().length < 7) next.whatsapp = 'Enter a WhatsApp number.';
    const offices = form.offices.map((o) => o.trim()).filter(Boolean);
    if (offices.length === 0) next.offices = 'Add at least one office location.';
    if (form.demoNoticeEnabled && form.demoNotice.trim().length < 10) {
      next.demoNotice = 'Write the demo notice text, or turn the notice off.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    updateSettings({
      rates: { USD: usd, GBP: gbp },
      contact: {
        email: form.contact.email.trim(),
        phone: form.contact.phone.trim(),
        whatsapp: form.contact.whatsapp.trim(),
      },
      offices,
      demoNoticeEnabled: form.demoNoticeEnabled,
      demoNotice: form.demoNotice.trim(),
    });
    setForm((f) => ({ ...f, offices }));
    showToast('Settings saved. Public pages now use these details.');
  }

  function discard() {
    setForm(toForm(settings));
    setErrors({});
    showToast('Changes discarded.');
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="eyebrow">Settings</p>
          <h1 className="admin-title">Site settings</h1>
          <p className="admin-sub">
            Currency rates, contact details, offices and the demo notice. Saved values apply to every public page at
            once.
          </p>
        </div>
      </header>

      <form className="admin-form" onSubmit={save} noValidate>
        <div className="admin-form-grid">
          <div className="admin-form-main">
            <section className="admin-card">
              <h2 className="admin-card-title">Currency rates</h2>
              <p className="admin-card-sub">
                Naira value of one unit of each currency. These are demo estimates used by the currency switch, the
                shortlist and the cost estimator.
              </p>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="set-usd">
                    Naira per US Dollar (₦ per $1)
                  </label>
                  <input
                    id="set-usd"
                    type="number"
                    min="1"
                    step="1"
                    value={form.rates.USD}
                    onChange={(e) => setRate('USD', e.target.value)}
                    aria-invalid={Boolean(errors.rates)}
                    aria-describedby={errors.rates ? 'set-rates-error' : undefined}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-gbp">
                    Naira per Pound Sterling (₦ per £1)
                  </label>
                  <input
                    id="set-gbp"
                    type="number"
                    min="1"
                    step="1"
                    value={form.rates.GBP}
                    onChange={(e) => setRate('GBP', e.target.value)}
                    aria-invalid={Boolean(errors.rates)}
                    aria-describedby={errors.rates ? 'set-rates-error' : undefined}
                  />
                </div>
              </div>
              {errors.rates && (
                <span className="field-error" id="set-rates-error" role="alert">
                  {errors.rates}
                </span>
              )}
              <p className="fine-print">
                Example: a ₦150,000,000 listing shows as ${Math.round(150000000 / (Number(form.rates.USD) || 1500)).toLocaleString('en-US')} and £
                {Math.round(150000000 / (Number(form.rates.GBP) || 1900)).toLocaleString('en-US')} at the current entries.
              </p>
            </section>

            <section className="admin-card">
              <h2 className="admin-card-title">Primary contact details</h2>
              <p className="admin-card-sub">Used in the header, footer, contact page, property pages and WhatsApp buttons.</p>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="set-email">
                    Enquiry email
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    value={form.contact.email}
                    onChange={(e) => setContact('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'set-email-error' : undefined}
                    placeholder="enquiries@example.ng"
                  />
                  {errors.email && (
                    <span className="field-error" id="set-email-error" role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-phone">
                    Phone number
                  </label>
                  <input
                    id="set-phone"
                    type="tel"
                    value={form.contact.phone}
                    onChange={(e) => setContact('phone', e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'set-phone-error' : undefined}
                    placeholder="+234 800 000 0000"
                  />
                  {errors.phone && (
                    <span className="field-error" id="set-phone-error" role="alert">
                      {errors.phone}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-whatsapp">
                    WhatsApp number
                  </label>
                  <input
                    id="set-whatsapp"
                    type="tel"
                    value={form.contact.whatsapp}
                    onChange={(e) => setContact('whatsapp', e.target.value)}
                    aria-invalid={Boolean(errors.whatsapp)}
                    aria-describedby={errors.whatsapp ? 'set-whatsapp-error' : undefined}
                    placeholder="+234 800 000 0000"
                  />
                  {errors.whatsapp && (
                    <span className="field-error" id="set-whatsapp-error" role="alert">
                      {errors.whatsapp}
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section className="admin-card">
              <h2 className="admin-card-title">Office locations</h2>
              <p className="admin-card-sub">Shown in the footer, the contact page and the property enquiry panel.</p>
              <ul className="office-list">
                {form.offices.map((office, index) => (
                  <li key={index} className="office-row">
                    <Icon name="pin" size={18} />
                    <input
                      type="text"
                      value={office}
                      onChange={(e) => setOffice(index, e.target.value)}
                      aria-label={`Office location ${index + 1}`}
                      placeholder="For example, Ikoyi, Lagos"
                    />
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      aria-label={`Remove office location ${index + 1}`}
                      title="Remove office"
                      disabled={form.offices.length <= 1}
                      onClick={() => removeOffice(index)}
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              {errors.offices && (
                <span className="field-error" role="alert">
                  {errors.offices}
                </span>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={addOffice}>
                <Icon name="plus" size={16} />
                <span>Add office</span>
              </button>
            </section>

            <section className="admin-card">
              <h2 className="admin-card-title">Demo notice</h2>
              <p className="admin-card-sub">
                The notice appears in a slim bar at the top of every public page and in the footer. Use it to make clear
                that the content is placeholder material.
              </p>
              <label className="check-field" htmlFor="set-notice-toggle">
                <input
                  id="set-notice-toggle"
                  type="checkbox"
                  checked={form.demoNoticeEnabled}
                  onChange={(e) => setForm((f) => ({ ...f, demoNoticeEnabled: e.target.checked }))}
                />
                <span>
                  <strong>Show the Demo from Riel notice on public pages</strong>
                  <small>Turn this off at launch once the client content is in place.</small>
                </span>
              </label>
              <div className="field">
                <label className="field-label" htmlFor="set-notice">
                  Notice text
                </label>
                <textarea
                  id="set-notice"
                  rows="3"
                  value={form.demoNotice}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, demoNotice: e.target.value }));
                    clearError('demoNotice');
                  }}
                  aria-invalid={Boolean(errors.demoNotice)}
                  aria-describedby={errors.demoNotice ? 'set-notice-error' : undefined}
                />
                {errors.demoNotice && (
                  <span className="field-error" id="set-notice-error" role="alert">
                    {errors.demoNotice}
                  </span>
                )}
              </div>
              <div className={`notice-preview ${form.demoNoticeEnabled ? '' : 'is-off'}`}>
                <span className="demo-tag">Demo from Riel</span>
                <p>{form.demoNoticeEnabled ? form.demoNotice || 'Notice text preview' : 'Notice is turned off and will not show on public pages.'}</p>
              </div>
            </section>
          </div>

          <aside className="admin-form-aside">
            <div className="admin-card">
              <h2 className="admin-card-title">Save or discard</h2>
              <p className="admin-card-sub">Nothing changes on the public site until you save.</p>
              <div className="settings-actions">
                <ReactiveButton type="submit" className="btn btn-primary btn-block">
                  <Icon name="check" size={17} />
                  <span>Save settings</span>
                </ReactiveButton>
                <ReactiveButton type="button" className="btn btn-outline btn-block" onClick={discard}>
                  Discard changes
                </ReactiveButton>
              </div>
              <p className="fine-print">
                Settings are stored in this browser with the rest of the demo data. Use the Data page to export a backup
                before clearing your browser storage.
              </p>
            </div>
          </aside>
        </div>
      </form>

      <AdminToast toast={toast} />
    </>
  );
}
