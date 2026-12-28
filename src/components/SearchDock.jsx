import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Icon from '../lib/icons.jsx';
import { CATEGORIES, LOCATIONS } from '../data/store.js';
import { ReactiveButton, SPRING_SNAPPY } from './Motion.jsx';

const TABS = [
  { id: 'buy', label: 'Buy' },
  { id: 'rent', label: 'Rent' },
  { id: 'shortlet', label: 'Shortlet' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'land', label: 'Land' },
];

const BUDGETS = {
  buy: [
    { value: '', label: 'Any budget' },
    { value: '0-100000000', label: 'Up to ₦100M' },
    { value: '100000000-500000000', label: '₦100M to ₦500M' },
    { value: '500000000-1000000000', label: '₦500M to ₦1B' },
    { value: '1000000000-', label: '₦1B and above' },
  ],
  rent: [
    { value: '', label: 'Any budget' },
    { value: '0-10000000', label: 'Up to ₦10M / year' },
    { value: '10000000-20000000', label: '₦10M to ₦20M / year' },
    { value: '20000000-', label: '₦20M and above / year' },
  ],
  shortlet: [
    { value: '', label: 'Any budget' },
    { value: '0-250000', label: 'Up to ₦250k / night' },
    { value: '250000-350000', label: '₦250k to ₦350k / night' },
    { value: '350000-', label: '₦350k and above / night' },
  ],
};

function budgetOptions(tab) {
  if (tab === 'rent') return BUDGETS.rent;
  if (tab === 'shortlet') return BUDGETS.shortlet;
  return BUDGETS.buy;
}

export default function SearchDock() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('buy');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [budget, setBudget] = useState('');

  const options = budgetOptions(tab);

  function changeTab(next) {
    setTab(next);
    setBudget('');
    if (next === 'commercial') setType('commercial');
    else if (next === 'land') setType('land');
    else if (type === 'commercial' || type === 'land') setType('');
  }

  function submit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set('txn', tab);
    if (location) params.set('location', location);
    if (type) params.set('type', type);
    if (budget) params.set('budget', budget);
    navigate(`/listings?${params.toString()}`);
  }

  return (
    <form className="search-dock" onSubmit={submit} aria-label="Find a property">
      <div className="dock-tabs" role="tablist" aria-label="Transaction type">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`dock-tab ${active ? 'is-active' : ''}`}
              onClick={() => changeTab(item.id)}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
            >
              <span className="motion-btn-label">{item.label}</span>
              {active && (
                <motion.span
                  layoutId="dock-tab-line"
                  className="dock-tab-line"
                  transition={SPRING_SNAPPY}
                  aria-hidden="true"
                />
              )}
            </motion.button>
          );
        })}
      </div>
      <div className="dock-fields">
        <label className="field">
          <span className="field-label">Location</span>
          <span className="select-wrap">
            <select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">All locations</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={16} />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Property type</span>
          <span className="select-wrap">
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Any type</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={16} />
          </span>
        </label>
        <label className="field">
          <span className="field-label">Budget</span>
          <span className="select-wrap">
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={16} />
          </span>
        </label>
        <ReactiveButton type="submit" className="btn btn-primary dock-submit">
          <Icon name="search" size={18} />
          <span>Search properties</span>
        </ReactiveButton>
      </div>
    </form>
  );
}
