// Shared formatting helpers for money, dates, links and listing labels.

export const CURRENCIES = ['NGN', 'USD', 'GBP'];

export const CURRENCY_SYMBOLS = { NGN: '₦', USD: '$', GBP: '£' };

export function sized(url, width = 800) {
  if (!url) return url;
  if (url.startsWith('data:')) return url;
  if (url.includes('images.unsplash.com')) {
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

export function listingArea(listing) {
  return `${listing.subArea}, ${listing.location}`;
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
