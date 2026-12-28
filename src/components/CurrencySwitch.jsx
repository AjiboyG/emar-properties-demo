import { useId } from 'react';
import { motion } from 'framer-motion';
import { CURRENCIES } from '../lib/format.js';
import { setCurrency, useStore } from '../data/store.js';
import { SPRING_SNAPPY } from './Motion.jsx';

export default function CurrencySwitch({ label = 'Display currency' }) {
  const { ui, settings } = useStore();
  const groupId = useId();

  return (
    <div className="currency-switch" role="group" aria-label={label}>
      {CURRENCIES.map((code) => {
        const active = ui.currency === code;
        return (
          <motion.button
            key={code}
            type="button"
            className={`currency-btn ${active ? 'is-active' : ''}`}
            aria-pressed={active}
            onClick={() => setCurrency(code)}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            title={
              code === 'NGN'
                ? 'Show prices in Nigerian Naira'
                : `Show demo estimates in ${code} at ₦${Number(settings.rates[code]).toLocaleString('en-US')} per ${code === 'USD' ? '$' : '£'}`
            }
          >
            {active && (
              <motion.span
                layoutId={`currency-pill-${groupId}`}
                className="currency-pill-bg"
                transition={SPRING_SNAPPY}
                aria-hidden="true"
              />
            )}
            <span className="motion-btn-label">{code}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
