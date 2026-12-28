import { CURRENCIES } from '../lib/format.js';
import { setCurrency, useStore } from '../data/store.js';

export default function CurrencySwitch({ label = 'Display currency' }) {
  const { ui, settings } = useStore();
  return (
    <div className="currency-switch" role="group" aria-label={label}>
      {CURRENCIES.map((code) => (
        <button
          key={code}
          type="button"
          className={`currency-btn ${ui.currency === code ? 'is-active' : ''}`}
          aria-pressed={ui.currency === code}
          onClick={() => setCurrency(code)}
          title={
            code === 'NGN'
              ? 'Show prices in Nigerian Naira'
              : `Show demo estimates in ${code} at ₦${Number(settings.rates[code]).toLocaleString('en-US')} per ${code === 'USD' ? '$' : '£'}`
          }
        >
          {code}
        </button>
      ))}
    </div>
  );
}
