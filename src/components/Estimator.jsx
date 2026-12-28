import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../data/store.js';
import { formatMoney, formatPrice } from '../lib/format.js';
import { SPRING_SNAPPY } from './Motion.jsx';

const MODES = [
  { id: 'buy', label: 'Buy' },
  { id: 'rent', label: 'Rent' },
  { id: 'shortlet', label: 'Shortlet' },
];

const DEFAULTS = {
  buy: { price: 450000000, nights: 3 },
  rent: { price: 18000000, nights: 3 },
  shortlet: { price: 240000, nights: 3 },
};

const RANGES = {
  buy: { min: 50000000, max: 2000000000, step: 10000000 },
  rent: { min: 2000000, max: 30000000, step: 500000 },
  shortlet: { min: 100000, max: 500000, step: 5000 },
};

function buildRows(mode, price, nights) {
  if (mode === 'buy') {
    return [
      { label: 'Purchase price', amount: price },
      { label: 'Agency fee (5%)', amount: price * 0.05 },
      { label: 'Legal fee (5%)', amount: price * 0.05 },
      { label: 'Documentation and registration (2%)', amount: price * 0.02 },
    ];
  }
  if (mode === 'rent') {
    return [
      { label: 'Annual rent', amount: price },
      { label: 'Agency fee (5% of annual rent)', amount: price * 0.05 },
      { label: 'Legal fee (5% of annual rent)', amount: price * 0.05 },
      { label: 'Caution deposit (refundable, about 10%)', amount: price * 0.1 },
    ];
  }
  return [
    { label: `Accommodation (${nights} ${nights === 1 ? 'night' : 'nights'})`, amount: price * nights },
    { label: 'Cleaning fee', amount: 35000 },
    { label: 'Service fee (7.5%)', amount: price * nights * 0.075 },
    { label: 'Caution deposit (refundable)', amount: 100000 },
  ];
}

export default function Estimator() {
  const { ui, settings } = useStore();
  const [mode, setMode] = useState('buy');
  const [values, setValues] = useState({
    buy: DEFAULTS.buy.price,
    rent: DEFAULTS.rent.price,
    shortlet: DEFAULTS.shortlet.price,
  });
  const [nights, setNights] = useState(3);

  const price = values[mode];
  const range = RANGES[mode];
  const rows = buildRows(mode, price, nights);
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const fmt = (amount) => formatMoney(amount, ui.currency, settings.rates);
  const priceLabel = formatPrice(
    { price, period: mode === 'rent' ? 'yr' : mode === 'shortlet' ? 'night' : 'total' },
    ui.currency,
    settings.rates,
  );

  return (
    <div className="estimator">
      <div className="estimator-controls">
        <div className="seg-tabs" role="tablist" aria-label="Estimate type">
          {MODES.map((item) => {
            const active = mode === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`seg-tab ${active ? 'is-active' : ''}`}
                onClick={() => setMode(item.id)}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
              >
                {active && (
                  <motion.span
                    layoutId="estimator-tab-pill"
                    className="seg-tab-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                  />
                )}
                <span className="motion-btn-label">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        <label className="field">
          <span className="field-label">
            {mode === 'buy' && 'Purchase price'}
            {mode === 'rent' && 'Annual rent'}
            {mode === 'shortlet' && 'Nightly rate'}
          </span>
          <span className="slider-value" aria-live="polite">
            {priceLabel}
          </span>
          <input
            type="range"
            className="slider"
            min={range.min}
            max={range.max}
            step={range.step}
            value={price}
            aria-label={mode === 'buy' ? 'Purchase price' : mode === 'rent' ? 'Annual rent' : 'Nightly rate'}
            onChange={(e) => setValues((v) => ({ ...v, [mode]: Number(e.target.value) }))}
            style={{ '--fill': `${((price - range.min) / (range.max - range.min)) * 100}%` }}
          />
          <span className="slider-range">
            <span>{formatMoney(range.min, ui.currency, settings.rates)}</span>
            <span>{formatMoney(range.max, ui.currency, settings.rates)}</span>
          </span>
        </label>

        {mode === 'shortlet' && (
          <label className="field">
            <span className="field-label">Nights</span>
            <span className="slider-value" aria-live="polite">
              {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
            <input
              type="range"
              className="slider"
              min="2"
              max="14"
              step="1"
              value={nights}
              aria-label="Number of nights"
              onChange={(e) => setNights(Number(e.target.value))}
              style={{ '--fill': `${((nights - 2) / 12) * 100}%` }}
            />
            <span className="slider-range">
              <span>2 nights</span>
              <span>14 nights</span>
            </span>
          </label>
        )}

        <p className="fine-print">
          Sliders move in Naira. The figures on the right are shown in your selected display currency.
        </p>
      </div>

      <div className="estimator-result">
        <h3 className="estimator-result-title">Estimated {mode === 'buy' ? 'purchase costs' : mode === 'rent' ? 'moving-in costs' : 'stay costs'}</h3>
        <dl className="breakdown">
          {rows.map((row) => (
            <div key={row.label} className="breakdown-row">
              <dt>{row.label}</dt>
              <dd>{fmt(row.amount)}</dd>
            </div>
          ))}
          <div className="breakdown-row breakdown-total">
            <dt>Estimated total</dt>
            <dd>{fmt(total)}</dd>
          </div>
        </dl>
        <p className="fine-print">
          Illustrative estimate only. Statutory fees, service charges and deposits vary by property and are confirmed in writing before any commitment.
        </p>
      </div>
    </div>
  );
}
