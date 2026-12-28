import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PropertyCard from '../components/PropertyCard.jsx';
import MapView from '../components/MapView.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { CATEGORIES, LOCATIONS, TITLE_DOCUMENTS, CURRENCY_NOTE } from '../data/seed.js';
import { formatMoney } from '../lib/format.js';
import { EASE_EDITORIAL, ReactiveButton, SPRING_SNAPPY } from '../components/Motion.jsx';

const SORTS = [
  { id: 'featured', label: 'Featured first' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'area-desc', label: 'Largest area (sqm)' },
];

const VIEWS = [
  { id: 'grid', label: 'Grid view', icon: 'grid' },
  { id: 'list', label: 'List view', icon: 'list' },
  { id: 'map', label: 'Map view', icon: 'map' },
];

const BED_OPTIONS = [
  { value: '', label: 'Any' },
  { value: '2', label: '2+' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
  { value: '5', label: '5+' },
];

function txnLabel(txn) {
  if (txn === 'buy' || txn === 'sale') return 'For Sale';
  if (txn === 'rent') return 'For Rent';
  if (txn === 'shortlet') return 'Shortlet';
  if (txn === 'commercial') return 'Commercial';
  if (txn === 'land') return 'Land';
  return txn;
}

function matchesBudget(listing, budget) {
  if (!budget) return true;
  const [min, max] = budget.split('-');
  const price = Number(listing.price) || 0;
  if (min && price < Number(min)) return false;
  if (max && price > Number(max)) return false;
  return true;
}

function parseBudgetLabel(budget, currency, rates) {
  const [min, max] = budget.split('-');
  if (min && max) return `${formatMoney(Number(min), currency, rates)} to ${formatMoney(Number(max), currency, rates)}`;
  if (min) return `From ${formatMoney(Number(min), currency, rates)}`;
  if (max) return `Up to ${formatMoney(Number(max), currency, rates)}`;
  return budget;
}

export default function Listings() {
  const { listings, ui, settings } = useStore();
  const [params, setParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const q = params.get('q') || '';
  const txn = params.get('txn') || '';
  const category = params.get('type') || '';
  const location = params.get('location') || '';
  const budget = params.get('budget') || '';
  const doc = params.get('doc') || '';
  const beds = params.get('beds') || '';
  const sort = params.get('sort') || 'featured';
  const view = params.get('view') || 'grid';

  const [searchText, setSearchText] = useState(q);
  useEffect(() => {
    setSearchText(q);
  }, [q]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  function setParam(key, value) {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  function setCategory(value) {
    const next = new URLSearchParams(params);
    if (value) next.set('type', value);
    else next.delete('type');
    // Commercial and Land are whole categories, so clear a conflicting transaction tab.
    if (value === 'commercial' || value === 'land') next.delete('txn');
    else if (txn === 'commercial' || txn === 'land') next.delete('txn');
    setParams(next, { replace: true });
  }

  function resetAll() {
    setParams(new URLSearchParams(), { replace: true });
  }

  function submitSearch(event) {
    event.preventDefault();
    setParam('q', searchText.trim());
  }

  const activeFilterCount = [txn, category, location, budget, doc, beds].filter(Boolean).length;

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase();
    let result = listings.filter((l) => l.status === 'live');

    if (txn) {
      if (txn === 'commercial') result = result.filter((l) => l.category === 'commercial');
      else if (txn === 'land') result = result.filter((l) => l.category === 'land');
      else {
        const wanted = txn === 'buy' ? 'sale' : txn;
        result = result.filter((l) => l.transaction === wanted);
      }
    }
    if (category) result = result.filter((l) => l.category === category);
    if (location) result = result.filter((l) => l.location === location);
    if (doc) result = result.filter((l) => l.titleDocument === doc);
    if (beds) result = result.filter((l) => l.beds >= Number(beds));
    if (budget) result = result.filter((l) => matchesBudget(l, budget));
    if (text) {
      result = result.filter((l) =>
        [l.title, l.location, l.subArea, l.city, l.id, l.type, l.description, l.amenities.join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(text),
      );
    }

    const sorted = [...result];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'area-desc') sorted.sort((a, b) => b.sqm - a.sqm);
    else {
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }
    return sorted;
  }, [listings, q, txn, category, location, doc, beds, budget, sort]);

  const activeChips = [];
  if (txn) activeChips.push({ key: 'txn', label: txnLabel(txn) });
  if (category) activeChips.push({ key: 'type', label: CATEGORIES.find((c) => c.id === category)?.label || category });
  if (location) activeChips.push({ key: 'location', label: location });
  if (budget) activeChips.push({ key: 'budget', label: parseBudgetLabel(budget, ui.currency, settings.rates) });
  if (doc) activeChips.push({ key: 'doc', label: doc });
  if (beds) activeChips.push({ key: 'beds', label: `${beds}+ bedrooms` });
  if (q) activeChips.push({ key: 'q', label: `Search: ${q}` });

  return (
    <>
      <section className="page-hero page-hero-compact">
        <motion.div
          className="container"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, ease: EASE_EDITORIAL }}
        >
          <p className="eyebrow">The collection</p>
          <h1 className="page-title">Find your next address</h1>
          <p className="page-intro">
            {listings.filter((l) => l.status === 'live').length} live listings across Lagos and Abuja, from lagoon-front
            villas to titled land. Filter by corridor, type, documents or budget.
          </p>
        </motion.div>
      </section>

      <section className="listings-section">
        <div className="container">
          {/* Search and type grid */}
          <div className="listings-top">
            <form className="search-box" onSubmit={submitSearch} role="search">
              <Icon name="search" size={19} />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by title, estate, corridor or reference"
                aria-label="Search listings"
              />
              <ReactiveButton type="submit" className="btn btn-primary btn-sm">
                Search
              </ReactiveButton>
            </form>
            <div className="type-filter-grid" role="group" aria-label="Filter by property type">
              <motion.button
                type="button"
                className={`filter-chip ${!category ? 'is-active' : ''}`}
                aria-pressed={!category}
                onClick={() => setCategory('')}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
              >
                {!category && (
                  <motion.span
                    layoutId="type-chip-bg"
                    className="type-chip-bg"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                  />
                )}
                <span className="motion-btn-label">All types</span>
              </motion.button>
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    className={`filter-chip ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setCategory(active ? '' : cat.id)}
                    whileHover={{ y: -1.5 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                  >
                    {active && (
                      <motion.span
                        layoutId="type-chip-bg"
                        className="type-chip-bg"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                      />
                    )}
                    <span className="motion-btn-label">{cat.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Toolbar */}
          <div className="listings-toolbar">
            <div className="toolbar-left">
              <ReactiveButton type="button" className="btn btn-outline btn-sm filter-trigger" onClick={() => setDrawerOpen(true)}>
                <Icon name="filter" size={17} />
                <span>Filters</span>
                {activeFilterCount > 0 && <span className="count-badge count-badge-dark">{activeFilterCount}</span>}
              </ReactiveButton>
              <p className="result-count" role="status" aria-live="polite">
                <strong>{filtered.length}</strong> {filtered.length === 1 ? 'property' : 'properties'}
              </p>
            </div>
            <div className="toolbar-right">
              <label className="sort-field">
                <span className="sort-label">Sort</span>
                <span className="select-wrap select-wrap-sm">
                  <select value={sort} onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)} aria-label="Sort listings">
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron-down" size={15} />
                </span>
              </label>
              <div className="view-toggle" role="group" aria-label="Change layout">
                {VIEWS.map((v) => {
                  const active = view === v.id;
                  return (
                    <motion.button
                      key={v.id}
                      type="button"
                      className={`view-btn ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      aria-label={v.label}
                      title={v.label}
                      onClick={() => setParam('view', v.id === 'grid' ? '' : v.id)}
                      whileTap={{ scale: 0.92 }}
                      transition={SPRING_SNAPPY}
                    >
                      {active && (
                        <motion.span
                          layoutId="view-pill-bg"
                          className="view-pill-bg"
                          transition={SPRING_SNAPPY}
                          aria-hidden="true"
                        />
                      )}
                      <span className="motion-btn-label">
                        <Icon name={v.icon} size={18} />
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="active-filters">
              <span className="active-filters-label">Active filters</span>
              {activeChips.map((chip) => (
                <motion.button
                  key={chip.key}
                  type="button"
                  className="active-chip"
                  onClick={() => setParam(chip.key, '')}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                >
                  <span>{chip.label}</span>
                  <Icon name="close" size={13} />
                  <span className="sr-only">Remove filter</span>
                </motion.button>
              ))}
              <button type="button" className="text-link text-link-sm" onClick={resetAll}>
                Reset all
              </button>
            </div>
          )}

          {/* Results */}
          {filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="search" size={26} />
              </span>
              <h2>No properties match these filters</h2>
              <p>
                Try a wider budget, another corridor or fewer filters. The full collection covers eight prime corridors
                across Lagos and Abuja.
              </p>
              <ReactiveButton type="button" className="btn btn-primary" onClick={resetAll}>
                Reset filters
              </ReactiveButton>
            </div>
          ) : view === 'map' ? (
            <MapView listings={filtered} />
          ) : (
            <div className={view === 'list' ? 'cards-list' : 'cards-grid'}>
              {filtered.map((listing, idx) => (
                <PropertyCard key={listing.id} listing={listing} variant={view === 'list' ? 'list' : 'grid'} index={idx} />
              ))}
            </div>
          )}

          {filtered.length > 0 && (
            <p className="fine-print listings-footnote">
              {CURRENCY_NOTE} Prices are shown in {ui.currency}. All listings are placeholders for this demo.{' '}
              <Link to="/saved" className="text-link text-link-sm">
                Review your shortlist
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* Filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="drawer-layer">
            <motion.button
              type="button"
              className="drawer-backdrop"
              aria-label="Close filters"
              onClick={() => setDrawerOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            />
            <motion.aside
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Filter listings"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            >
              <div className="drawer-head">
                <h2>Refine results</h2>
                <motion.button
                  type="button"
                  className="icon-btn"
                  aria-label="Close filters"
                  onClick={() => setDrawerOpen(false)}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                >
                  <Icon name="close" size={20} />
                </motion.button>
              </div>
              <div className="drawer-body">
                <label className="field">
                  <span className="field-label">Location</span>
                  <span className="select-wrap">
                    <select value={location} onChange={(e) => setParam('location', e.target.value)}>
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
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="">All types</option>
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
                  <span className="field-label">Title document</span>
                  <span className="select-wrap">
                    <select value={doc} onChange={(e) => setParam('doc', e.target.value)}>
                      <option value="">Any document</option>
                      {TITLE_DOCUMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron-down" size={16} />
                  </span>
                </label>

                <fieldset className="field field-fieldset">
                  <legend className="field-label">Minimum bedrooms</legend>
                  <div className="chip-row">
                    {BED_OPTIONS.map((opt) => (
                      <motion.button
                        key={opt.value || 'any'}
                        type="button"
                        className={`filter-chip ${beds === opt.value ? 'is-active' : ''}`}
                        aria-pressed={beds === opt.value}
                        onClick={() => setParam('beds', opt.value)}
                        whileTap={{ scale: 0.94 }}
                        transition={SPRING_SNAPPY}
                      >
                        {opt.label}
                      </motion.button>
                    ))}
                  </div>
                </fieldset>

                <div className="drawer-note">
                  <p className="fine-print">
                    Budget and keyword filters are set from the search bar and the home search dock. Filters apply as you
                    choose them.
                  </p>
                </div>
              </div>
              <div className="drawer-foot">
                <ReactiveButton type="button" className="btn btn-outline" onClick={resetAll}>
                  Reset filters
                </ReactiveButton>
                <ReactiveButton type="button" className="btn btn-primary" onClick={() => setDrawerOpen(false)}>
                  Show {filtered.length} {filtered.length === 1 ? 'property' : 'properties'}
                </ReactiveButton>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
