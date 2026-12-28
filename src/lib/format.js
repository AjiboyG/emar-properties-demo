// Shared formatting helpers for money, dates, links and listing labels.

export const CURRENCIES = ['NGN', 'USD', 'GBP'];

export const CURRENCY_SYMBOLS = { NGN: '₦', USD: '$', GBP: '£' };

const BUNDLED_PHOTO_IDS = new Set([
  '1613490493576-7fde63acd811',
  '1600596542815-ffad4c1539a9',
  '1600585154340-be6161a56a0c',
  '1613977257363-707ba9348227',
  '1512917774080-9991f1c4c750',
  '1600047509807-ba8f99d2cdde',
  '1600047509358-9dc75507daeb',
  '1600585152220-90363fe7e115',
  '1613977257592-4871e5fcd7c4',
  '1613977257365-aaae5a9817ff',
  '1600047509782-20d39509f26d',
  '1600607687939-ce8a6c25118c',
  '1618221195710-dd6b41faaea6',
  '1615874959474-d609969a20ed',
  '1600585154526-990dced4db0d',
  '1600607687920-4e2a09cf159d',
  '1600607688960-e095ff83135c',
  '1616486338812-3dadae4b4ace',
  '1600210492486-724fe5c67fb0',
  '1600566752355-35792bedcfea',
  '1617104678098-de229db51175',
  '1600121848594-d8644e57abab',
  '1600585154084-4e5fe7c39198',
  '1600566753190-17f0baa2a6c3',
  '1600607687644-c7171b42498f',
  '1600607688066-890987f18a86',
  '1600566753376-12c8ab7fb75b',
  '1615529182904-14819c35db37',
  '1600210491892-03d54c0aaf87',
  '1600566752229-250ed79470f8',
  '1502672260266-1c1ef2d93688',
  '1522708323590-d24dbb6b0267',
  '1560448204-e02f11c3d0e2',
  '1493809842364-78817add7ffb',
  '1497366811353-6870744d04b2',
  '1524758631624-e2822e304c36',
  '1497366754035-f200968a6e72',
  '1618828665011-0abd973f7bb8',
  '1500382017468-9049fed747ef',
  '1500530855697-b586d89ba3ee',
  '1460317442991-0ec209397118',
  '1628744448840-55bdb2497bd4',
]);

function assetBase() {
  const raw = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function sized(url, width = 800) {
  if (!url) return url;
  if (url.startsWith('data:')) return url;
  if (url.startsWith('images/')) {
    return `${assetBase()}${url}`;
  }
  if (url.includes('images.unsplash.com')) {
    const match = url.match(/photo-([0-9]+-[a-f0-9]+)/i);
    if (match && BUNDLED_PHOTO_IDS.has(match[1])) {
      return `${assetBase()}images/photo-${match[1]}.jpg`;
    }
    return url.replace(/([?&])w=\d+/, `$1w=${width}`);
  }
  return url;
}

export function convertAmount(amountNGN, currency, rates) {
  const amount = Number(amountNGN) || 0;
  if (currency === 'USD') return amount / (Number(rates?.USD) || 1500);
  if (currency === 'GBP') return amount / (Number(rates?.GBP) || 1900);
  return amount;
}

export function formatMoney(amountNGN, currency, rates) {
  const value = Math.round(convertAmount(amountNGN, currency, rates));
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value).toLocaleString('en-US');
  return `${sign}${CURRENCY_SYMBOLS[currency] || '₦'}${abs}`;
}

export function periodSuffix(period) {
  if (period === 'yr') return '/year';
  if (period === 'night') return '/night';
  return '';
}

export function periodLabel(period) {
  if (period === 'yr') return 'Per year';
  if (period === 'night') return 'Per night';
  return 'Total price';
}

export function formatPrice(listing, currency, rates, { suffix = true } = {}) {
  if (!listing) return '';
  const base = formatMoney(listing.price, currency, rates);
  return suffix ? `${base}${periodSuffix(listing.period)}` : base;
}

export function transactionLabel(transaction) {
  if (transaction === 'rent') return 'For Rent';
  if (transaction === 'shortlet') return 'Shortlet';
  return 'For Sale';
}

export function priceTag(listing, currency, rates) {
  return formatPrice(listing, currency, rates);
}

// Status pill used on public cards and detail pages.
export function listingPill(listing) {
  if (listing.marketStatus === 'sold') return { label: 'Sold', tone: 'sold' };
  if (listing.marketStatus === 'rented') return { label: 'Rented', tone: 'rented' };
  return { label: transactionLabel(listing.transaction), tone: listing.transaction };
}

export function parseDateValue(value) {
  // Date-only strings (YYYY-MM-DD) are treated as local dates so they never
  // shift back a day in negative UTC offsets.
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(value);
}

export function formatDate(value) {
  if (!value) return 'Not set';
  const date = parseDateValue(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function formatDateTime(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}

export function whatsappLink(phone, text) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text || '')}`;
}

export function listingArea(listing, { includeCity = false } = {}) {
  const parts = [];
  const pushUnique = (value) => {
    const clean = String(value || '').trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    const joined = parts.join(', ').toLowerCase();
    if (!joined.includes(lower)) parts.push(clean);
  };
  pushUnique(listing?.subArea);
  pushUnique(listing?.location);
  if (includeCity || parts.length === 1) pushUnique(listing?.city);
  return parts.join(', ');
}

export function serviceChargeLabel(listing) {
  if (listing.transaction === 'sale' || listing.transaction === 'shortlet') {
    return listing.serviceCharge > 0 ? 'Included in the estimate' : 'Not applicable';
  }
  return listing.serviceCharge > 0 ? 'Shown in transaction breakdown' : 'Not applicable';
}

// Illustrative transaction breakdown for the detail page and estimator.
export function transactionBreakdown(listing) {
  const price = Number(listing.price) || 0;
  const rows = [];
  if (listing.transaction === 'sale') {
    rows.push({ label: 'Asking price', amount: price });
    rows.push({ label: 'Agency fee (5%, illustrative)', amount: price * 0.05 });
    rows.push({ label: 'Legal fee (5%, illustrative)', amount: price * 0.05 });
    rows.push({ label: 'Documentation and registration (2%, illustrative)', amount: price * 0.02 });
  } else if (listing.transaction === 'rent') {
    rows.push({ label: 'Annual rent', amount: price });
    rows.push({ label: 'Agency fee (5% of annual rent, illustrative)', amount: price * 0.05 });
    rows.push({ label: 'Legal fee (5% of annual rent, illustrative)', amount: price * 0.05 });
    rows.push({ label: 'Service charge (annual, illustrative)', amount: Number(listing.serviceCharge) || 0 });
    rows.push({ label: 'Caution deposit (refundable, illustrative)', amount: Number(listing.cautionFee) || price * 0.1 });
  } else {
    const nights = 3;
    rows.push({ label: `Accommodation (${nights} nights)`, amount: price * nights });
    rows.push({ label: 'Cleaning fee (illustrative)', amount: 35000 });
    rows.push({ label: 'Service fee (7.5%, illustrative)', amount: price * nights * 0.075 });
    rows.push({ label: 'Caution deposit (refundable, illustrative)', amount: Number(listing.cautionFee) || 0 });
  }
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  return { rows, total };
}
