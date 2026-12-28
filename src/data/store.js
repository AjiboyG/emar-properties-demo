// Data layer for the demo. Everything reads and writes through this module,
// and the full state is persisted in localStorage under one key. Replace the
// functions below with API calls when a real backend is ready.

import { useSyncExternalStore } from 'react';
import {
  buildSeed,
  DEFAULT_SETTINGS,
  LOCATIONS,
  LOCATION_CENTERS,
  CITIES,
  TITLE_DOCUMENTS,
  TRANSACTIONS,
  PERIODS,
  ENQUIRY_STATUSES,
  CATEGORIES,
} from './seed.js';

const STORAGE_KEY = 'emar_demo_store_v1';
const ADMIN_KEY = 'emar_demo_admin_v1';
export const ADMIN_PASSCODE = '2468';

let state = loadInitialState();
let adminUnlocked = readAdminSession();
const listeners = new Set();
const viewedThisSession = new Set();

function readAdminSession() {
  try {
    return localStorage.getItem(ADMIN_KEY) === 'unlocked';
  } catch {
    return false;
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function normalizeListing(raw = {}) {
  const price = Number(raw.price);
  const yearBuilt = Number(raw.yearBuilt);
  return {
    id: String(raw.id || '').trim(),
    title: String(raw.title || '').trim(),
    type: String(raw.type || '').trim(),
    category: CATEGORIES.some((c) => c.id === raw.category) ? raw.category : 'apartment',
    transaction: TRANSACTIONS.some((t) => t.id === raw.transaction) ? raw.transaction : 'sale',
    location: String(raw.location || '').trim(),
    subArea: String(raw.subArea || '').trim(),
    city: String(raw.city || '').trim(),
    price: Number.isFinite(price) && price > 0 ? price : 0,
    period: PERIODS.some((p) => p.id === raw.period) ? raw.period : 'total',
    beds: Math.max(0, Number(raw.beds) || 0),
    baths: Math.max(0, Number(raw.baths) || 0),
    sqm: Math.max(0, Number(raw.sqm) || 0),
    parking: Math.max(0, Number(raw.parking) || 0),
    titleDocument: String(raw.titleDocument || ''),
    yearBuilt: Number.isFinite(yearBuilt) && yearBuilt > 0 ? yearBuilt : 0,
    serviceCharge: Math.max(0, Number(raw.serviceCharge) || 0),
    cautionFee: Math.max(0, Number(raw.cautionFee) || 0),
    description: String(raw.description || '').trim(),
    amenities: Array.isArray(raw.amenities)
      ? raw.amenities.map((a) => String(a).trim()).filter(Boolean)
      : [],
    photos: Array.isArray(raw.photos) ? raw.photos.map((p) => String(p).trim()).filter(Boolean) : [],
    status: raw.status === 'live' ? 'live' : 'draft',
    marketStatus: ['available', 'sold', 'rented'].includes(raw.marketStatus) ? raw.marketStatus : 'available',
    featured: Boolean(raw.featured),
    coords:
      raw.coords && Number.isFinite(Number(raw.coords.x)) && Number.isFinite(Number(raw.coords.y))
        ? { x: Math.min(97, Math.max(2, Number(raw.coords.x))), y: Math.min(95, Math.max(4, Number(raw.coords.y))) }
        : null,
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

function normalizeEnquiry(raw = {}, index = 0) {
  return {
    id: String(raw.id || `ENQ-${2000 + index}`),
    name: String(raw.name || '').trim(),
    email: String(raw.email || '').trim(),
    phone: String(raw.phone || '').trim(),
    propertyId: String(raw.propertyId || ''),
    propertyTitle: String(raw.propertyTitle || ''),
    preferredDate: String(raw.preferredDate || ''),
    tourType: String(raw.tourType || ''),
    message: String(raw.message || '').trim(),
    status: ENQUIRY_STATUSES.some((s) => s.id === raw.status) ? raw.status : 'new',
    source: raw.source === 'contact' ? 'contact' : 'viewing',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

function mergeSettings(raw = {}) {
  const base = clone(DEFAULT_SETTINGS);
  const merged = {
    ...base,
    ...raw,
    rates: { ...base.rates, ...(raw.rates || {}) },
    contact: { ...base.contact, ...(raw.contact || {}) },
    offices: Array.isArray(raw.offices) ? raw.offices.map((o) => String(o).trim()).filter(Boolean) : base.offices,
  };
  merged.demoNoticeEnabled = raw.demoNoticeEnabled !== undefined ? Boolean(raw.demoNoticeEnabled) : base.demoNoticeEnabled;
  return merged;
}

function hydrate(raw) {
  if (!raw || typeof raw !== 'object') return buildSeed();
  const seed = buildSeed();
  const listings = Array.isArray(raw.listings) ? raw.listings.map(normalizeListing) : seed.listings;
  const enquiries = Array.isArray(raw.enquiries) ? raw.enquiries.map(normalizeEnquiry) : seed.enquiries;
  const saved = Array.isArray(raw.saved) ? raw.saved.map(String) : [];
  return {
    version: 1,
    settings: mergeSettings(raw.settings),
    listings,
    enquiries,
    saved,
    views: raw.views && typeof raw.views === 'object' ? { ...raw.views } : {},
    counters: {
      listing: Number(raw.counters?.listing) || 100,
      enquiry: Number(raw.counters?.enquiry) || 1000 + enquiries.length,
    },
    ui: { currency: ['NGN', 'USD', 'GBP'].includes(raw.ui?.currency) ? raw.ui.currency : 'NGN' },
  };
}

function loadInitialState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return hydrate(JSON.parse(stored));
  } catch {
    /* Corrupt or unavailable storage falls back to the seed data. */
  }
  return buildSeed();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Storage may be full or blocked. The in-memory state still works. */
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(updater) {
  state = typeof updater === 'function' ? updater(state) : updater;
  persist();
  emit();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

export function useStore() {
  return useSyncExternalStore(subscribe, getState, getState);
}

// ---------------------------------------------------------------------------
// Admin session
// ---------------------------------------------------------------------------

export function useAdminUnlocked() {
  return useSyncExternalStore(subscribe, () => adminUnlocked, () => adminUnlocked);
}

export function unlockAdmin(code) {
  if (String(code || '').trim() !== ADMIN_PASSCODE) return false;
  adminUnlocked = true;
  try {
    localStorage.setItem(ADMIN_KEY, 'unlocked');
  } catch {
    /* ignore */
  }
  emit();
  return true;
}

export function lockAdmin() {
  adminUnlocked = false;
  try {
    localStorage.removeItem(ADMIN_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

// ---------------------------------------------------------------------------
// Public actions
// ---------------------------------------------------------------------------

export function toggleSaved(id) {
  setState((s) => {
    const has = s.saved.includes(id);
    return { ...s, saved: has ? s.saved.filter((x) => x !== id) : [...s.saved, id] };
  });
}

export function recordView(id) {
  if (!id || viewedThisSession.has(id)) return;
  viewedThisSession.add(id);
  setState((s) => ({ ...s, views: { ...s.views, [id]: (Number(s.views[id]) || 0) + 1 } }));
}

export function addEnquiry(data) {
  let newId = '';
  setState((s) => {
    const next = (Number(s.counters.enquiry) || 1000) + 1;
    newId = `ENQ-${next}`;
    const enquiry = normalizeEnquiry(
      { ...data, id: newId, createdAt: new Date().toISOString(), status: 'new' },
      next,
    );
    return {
      ...s,
      enquiries: [enquiry, ...s.enquiries],
      counters: { ...s.counters, enquiry: next },
    };
  });
  return newId;
}

export function setCurrency(currency) {
  if (!['NGN', 'USD', 'GBP'].includes(currency)) return;
  setState((s) => ({ ...s, ui: { ...s.ui, currency } }));
}

// ---------------------------------------------------------------------------
// Listing admin
// ---------------------------------------------------------------------------

export function validateListing(listing, requirePublish = false) {
  const issues = {};
  if (!String(listing.title || '').trim()) issues.title = 'Enter a listing title.';
  if (requirePublish) {
    if (!listing.type) issues.type = 'Select a property type.';
    if (!listing.location) issues.location = 'Select a location.';
    if (!(Number(listing.price) > 0)) issues.price = 'Enter a price greater than zero.';
    if (!listing.period) issues.period = 'Select a price period.';
    if (!listing.photos || !listing.photos.filter(Boolean).length) {
      issues.photos = 'Add at least one photo before this listing can go live.';
    }
  } else if (listing.price !== '' && Number(listing.price) < 0) {
    issues.price = 'Price cannot be negative.';
  }
  if (listing.sqm !== '' && Number(listing.sqm) < 0) issues.sqm = 'Area cannot be negative.';
  return issues;
}

export function saveListing(data, status) {
  const issues = validateListing(data, status === 'live');
  if (Object.keys(issues).length) return { ok: false, issues };

  let savedId = data.id;
  setState((s) => {
    const clean = normalizeListing({ ...data, status });
    const existing = data.id ? s.listings.find((l) => l.id === data.id) : null;
    if (existing) {
      return {
        ...s,
        listings: s.listings.map((l) =>
          l.id === data.id
            ? { ...clean, id: l.id, createdAt: l.createdAt, coords: clean.coords || l.coords }
            : l,
        ),
      };
    }
    const next = (Number(s.counters.listing) || 100) + 1;
    savedId = data.id && !s.listings.some((l) => l.id === data.id) ? data.id : `RL-${next}`;
    const listing = { ...clean, id: savedId, createdAt: new Date().toISOString() };
    return {
      ...s,
      listings: [listing, ...s.listings],
      counters: { ...s.counters, listing: next },
    };
  });
  return { ok: true, id: savedId };
}

export function duplicateListing(id) {
  let newId = '';
  setState((s) => {
    const source = s.listings.find((l) => l.id === id);
    if (!source) return s;
    const next = (Number(s.counters.listing) || 100) + 1;
    newId = `RL-${next}`;
    const copy = {
      ...clone(source),
      id: newId,
      title: `${source.title} (Copy)`,
      status: 'draft',
      featured: false,
      createdAt: new Date().toISOString(),
      coords: source.coords
        ? {
            x: Math.min(95, Math.max(3, source.coords.x + ((next % 5) - 2) * 1.6)),
            y: Math.min(93, Math.max(5, source.coords.y + ((next % 3) - 1) * 2.2)),
          }
        : null,
    };
    const index = s.listings.findIndex((l) => l.id === id);
    const listings = [...s.listings];
    listings.splice(index + 1, 0, copy);
    return { ...s, listings, counters: { ...s.counters, listing: next } };
  });
  return newId;
}

export function deleteListing(id) {
  setState((s) => {
    const views = { ...s.views };
    delete views[id];
    return {
      ...s,
      listings: s.listings.filter((l) => l.id !== id),
      saved: s.saved.filter((x) => x !== id),
      views,
    };
  });
}

export function setListingStatus(id, status) {
  const listing = state.listings.find((l) => l.id === id);
  if (!listing) return { ok: false, issues: { title: 'Listing not found.' } };
  if (status === 'live') {
    const issues = validateListing(listing, true);
    if (Object.keys(issues).length) return { ok: false, issues };
  }
  setState((s) => ({
    ...s,
    listings: s.listings.map((l) => (l.id === id ? { ...l, status } : l)),
  }));
  return { ok: true };
}

export function setMarketStatus(id, marketStatus) {
  if (!['available', 'sold', 'rented'].includes(marketStatus)) return;
  setState((s) => ({
    ...s,
    listings: s.listings.map((l) => (l.id === id ? { ...l, marketStatus } : l)),
  }));
}

// ---------------------------------------------------------------------------
// Enquiry admin
// ---------------------------------------------------------------------------

export function updateEnquiry(id, patch) {
  setState((s) => ({
    ...s,
    enquiries: s.enquiries.map((e) => (e.id === id ? normalizeEnquiry({ ...e, ...patch }) : e)),
  }));
}

export function deleteEnquiry(id) {
  setState((s) => ({ ...s, enquiries: s.enquiries.filter((e) => e.id !== id) }));
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export function updateSettings(patch) {
  setState((s) => ({
    ...s,
    settings: mergeSettings({
      ...s.settings,
      ...patch,
      rates: { ...s.settings.rates, ...(patch.rates || {}) },
      contact: { ...s.settings.contact, ...(patch.contact || {}) },
    }),
  }));
}

// ---------------------------------------------------------------------------
// Data tools
// ---------------------------------------------------------------------------

export function exportData() {
  return JSON.stringify(state, null, 2);
}

export function importData(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not valid JSON. Check the file and try again.' };
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.listings)) {
    return { ok: false, error: 'This file does not contain a listings array. Export a backup from this console and try that file.' };
  }
  const listings = parsed.listings.map(normalizeListing);
  const ids = listings.map((l) => l.id).filter(Boolean);
  if (ids.length !== listings.length) {
    return { ok: false, error: 'Every listing in the file needs an id.' };
  }
  if (new Set(ids).size !== ids.length) {
    return { ok: false, error: 'The file contains duplicate listing ids. Fix them and import again.' };
  }
  const next = hydrate(parsed);
  next.enquiries = Array.isArray(parsed.enquiries) ? parsed.enquiries.map(normalizeEnquiry) : [];
  next.saved = Array.isArray(parsed.saved) ? parsed.saved.map(String).filter((id) => ids.includes(id)) : [];
  next.counters = {
    listing: Math.max(Number(parsed.counters?.listing) || 100, 100 + listings.length),
    enquiry: Math.max(
      Number(parsed.counters?.enquiry) || 1000 + next.enquiries.length,
      1000 + next.enquiries.length,
    ),
  };
  setState(next);
  return { ok: true, listings: next.listings.length, enquiries: next.enquiries.length };
}

export function resetData() {
  const seed = buildSeed();
  // Keep the visitor's current currency choice and admin session across a reset.
  seed.ui = { ...state.ui };
  setState(seed);
}

// Handy re-exports so pages only import from the data layer.
export { LOCATIONS, LOCATION_CENTERS, CITIES, TITLE_DOCUMENTS, TRANSACTIONS, PERIODS, ENQUIRY_STATUSES, CATEGORIES };
