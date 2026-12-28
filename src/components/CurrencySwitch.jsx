import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '../lib/icons.jsx';
import { CURRENCIES, CURRENCY_SYMBOLS } from '../lib/format.js';
import { setCurrency, useStore } from '../data/store.js';
import { EASE_EDITORIAL, SPRING_SNAPPY } from './Motion.jsx';

const CURRENCY_META = {
  NGN: { symbol: '₦', name: 'Nigerian Naira' },
  USD: { symbol: '$', name: 'US Dollar' },
  GBP: { symbol: '£', name: 'British Pound' },
};

export default function CurrencySwitch({ label = 'Display currency' }) {
  const { ui, settings } = useStore();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  const current = CURRENCY_META[ui.currency] || CURRENCY_META.NGN;

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function selectCurrency(code) {
    setCurrency(code);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={`currency-dropdown ${open ? 'is-open' : ''}`}>
      <motion.button
        ref={triggerRef}
        type="button"
        className="currency-trigger"
        aria-label={`${label}: ${current.name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        title={`Change currency (${current.name})`}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.94 }}
        transition={SPRING_SNAPPY}
      >
        <span className="currency-symbol-icon" aria-hidden="true">
          {current.symbol}
        </span>
        <motion.span
          className="currency-caret"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
          aria-hidden="true"
        >
          <Icon name="chevron-down" size={11} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            className="currency-menu"
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
          >
            {CURRENCIES.map((code) => {
              const meta = CURRENCY_META[code] || { symbol: CURRENCY_SYMBOLS[code] || '₦', name: code };
              const active = ui.currency === code;
              const rateNote =
                code === 'NGN'
                  ? 'Base currency'
                  : `₦${Number(settings.rates[code]).toLocaleString('en-US')} per ${meta.symbol}1`;

              return (
                <li key={code} role="presentation">
                  <motion.button
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={`currency-option ${active ? 'is-active' : ''}`}
                    onClick={() => selectCurrency(code)}
                    whileTap={{ scale: 0.98 }}
                    transition={SPRING_SNAPPY}
                  >
                    <span className="currency-option-icon" aria-hidden="true">
                      {meta.symbol}
                    </span>
                    <span className="currency-option-copy">
                      <strong>{meta.name}</strong>
                      <small>{rateNote}</small>
                    </span>
                    {active && (
                      <span className="currency-option-check" aria-hidden="true">
                        <Icon name="check" size={15} />
                      </span>
                    )}
                  </motion.button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
