import { useState } from 'react';
import { Link } from 'react-router-dom';
import Img from './Img.jsx';
import Icon from '../lib/icons.jsx';
import { useStore } from '../data/store.js';
import { LOCATION_CENTERS } from '../data/seed.js';
import { CURRENCY_SYMBOLS, convertAmount, formatPrice } from '../lib/format.js';

const MAP_LABELS = [
  { name: 'Lagos', x: 3, y: 5, kind: 'region' },
  { name: 'Abuja', x: 75.5, y: 5, kind: 'region' },
  { name: 'Ikeja GRA', x: 8, y: 36, kind: 'area' },
  { name: 'Banana Island', x: 15, y: 49, kind: 'area' },
  { name: 'Ikoyi', x: 34, y: 49, kind: 'area' },
  { name: 'Victoria Island', x: 44, y: 84, kind: 'area' },
  { name: 'Lekki Phase 1', x: 64, y: 64, kind: 'area' },
  { name: 'Osapa London', x: 50, y: 24, kind: 'area' },
  { name: 'Maitama', x: 88, y: 49, kind: 'area' },
  { name: 'Guzape', x: 80, y: 15, kind: 'area' },
];

function pinFor(listing, index) {
  if (listing.coords) return listing.coords;
  const center = LOCATION_CENTERS[listing.location] || { x: 50, y: 50 };
  const angle = (index * 2.4) % (Math.PI * 2);
  return {
    x: Math.min(93, Math.max(6, center.x + Math.cos(angle) * 4)),
    y: Math.min(90, Math.max(10, center.y + Math.sin(angle) * 4)),
  };
}

function compactPrice(listing, currency, rates) {
  const value = convertAmount(listing.price, currency, rates);
  const symbol = CURRENCY_SYMBOLS[currency] || '₦';
  let label;
  if (value >= 1e9) label = `${(value / 1e9).toFixed(2).replace(/\.00$/, '')}B`;
  else if (value >= 1e6) label = `${(value / 1e6).toFixed(value >= 1e8 ? 0 : 1).replace(/\.0$/, '')}M`;
  else if (value >= 1e3) label = `${Math.round(value / 1e3)}k`;
  else label = String(Math.round(value));
  const suffix = listing.period === 'yr' ? '/yr' : listing.period === 'night' ? '/nt' : '';
  return `${symbol}${label}${suffix}`;
}

export default function MapView({ listings }) {
  const { ui, settings } = useStore();
  const [selectedId, setSelectedId] = useState(null);
  const selected = listings.find((l) => l.id === selectedId) || null;

  return (
    <div className="map-panel">
      <div className="map-stage" role="group" aria-label="Stylised map of demo listings in Lagos and Abuja">
        <svg className="map-svg" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
          <rect width="1000" height="620" fill="#EBF1F6" />
          {/* Land parcels */}
          <g fill="#F4F7FA" stroke="#DCE6EE" strokeWidth="1.5">
            <rect x="40" y="150" width="150" height="110" rx="10" />
            <rect x="60" y="300" width="190" height="120" rx="10" />
            <rect x="300" y="290" width="180" height="130" rx="10" />
            <rect x="440" y="420" width="190" height="90" rx="10" />
            <rect x="600" y="250" width="95" height="110" rx="10" />
            <rect x="560" y="130" width="120" height="80" rx="10" />
            <rect x="820" y="180" width="150" height="110" rx="10" />
            <rect x="760" y="330" width="170" height="100" rx="10" />
          </g>
          {/* Lagoon and creek */}
          <path
            d="M0 470 C 150 430, 300 520, 470 495 C 640 470, 760 545, 1000 450 L1000 620 L0 620 Z"
            fill="#DCE6EE"
            stroke="#C2D2DF"
            strokeWidth="2"
          />
          <path
            d="M520 0 C 500 90, 560 150, 545 250 C 535 320, 470 360, 460 440"
            fill="none"
            stroke="#DCE6EE"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Roads */}
          <g fill="none" stroke="#C2D2DF" strokeWidth="9" strokeLinecap="round">
            <path d="M20 200 C 180 230, 260 330, 420 360 C 560 385, 640 330, 700 300" />
            <path d="M120 80 C 190 200, 250 380, 330 600" />
            <path d="M440 90 C 460 220, 480 330, 520 600" />
            <path d="M700 50 C 730 190, 760 380, 720 600" />
            <path d="M750 240 C 830 250, 900 280, 980 320" />
            <path d="M840 90 C 850 200, 870 330, 890 560" />
          </g>
          <g fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round">
            <path d="M20 200 C 180 230, 260 330, 420 360 C 560 385, 640 330, 700 300" />
            <path d="M120 80 C 190 200, 250 380, 330 600" />
            <path d="M440 90 C 460 220, 480 330, 520 600" />
            <path d="M700 50 C 730 190, 760 380, 720 600" />
            <path d="M750 240 C 830 250, 900 280, 980 320" />
            <path d="M840 90 C 850 200, 870 330, 890 560" />
          </g>
          {/* City divider */}
          <path d="M716 22V600" fill="none" stroke="#C2D2DF" strokeWidth="1.5" strokeDasharray="6 8" />
        </svg>

        {MAP_LABELS.map((label) => (
          <span
            key={label.name}
            className={`map-label map-label-${label.kind}`}
            style={{ left: `${label.x}%`, top: `${label.y}%` }}
            aria-hidden="true"
          >
            {label.name}
          </span>
        ))}

        {listings.map((listing, index) => {
          const pos = pinFor(listing, index);
          const active = listing.id === selectedId;
          return (
            <button
              key={listing.id}
              type="button"
              className={`map-pin ${active ? 'is-active' : ''} ${listing.marketStatus !== 'available' ? 'is-closed' : ''}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              aria-pressed={active}
              aria-label={`${listing.title}, ${formatPrice(listing, ui.currency, settings.rates)}`}
              onClick={() => setSelectedId(active ? null : listing.id)}
            >
              <span className="map-pin-price">{compactPrice(listing, ui.currency, settings.rates)}</span>
            </button>
          );
        })}

        {selected && (
          <div className="map-preview" role="dialog" aria-label={`Preview of ${selected.title}`}>
            <button type="button" className="map-preview-close" aria-label="Close preview" onClick={() => setSelectedId(null)}>
              <Icon name="close" size={16} />
            </button>
            <Link to={`/listings/${selected.id}`} className="map-preview-media">
              <Img src={selected.photos[0]} alt={selected.title} width={520} />
            </Link>
            <div className="map-preview-body">
              <p className="map-preview-loc">
                {selected.subArea}, {selected.location}
              </p>
              <h3>
                <Link to={`/listings/${selected.id}`}>{selected.title}</Link>
              </h3>
              <p className="map-preview-price">{formatPrice(selected, ui.currency, settings.rates)}</p>
              <ul className="map-preview-specs">
                {selected.beds > 0 && <li>{selected.beds} beds</li>}
                {selected.baths > 0 && <li>{selected.baths} baths</li>}
                <li>{Number(selected.sqm).toLocaleString('en-US')} sqm</li>
                {selected.marketStatus !== 'available' && (
                  <li className="map-preview-status">{selected.marketStatus === 'sold' ? 'Sold' : 'Rented'}</li>
                )}
              </ul>
              <Link to={`/listings/${selected.id}`} className="btn btn-primary btn-sm btn-block">
                View property
              </Link>
            </div>
          </div>
        )}
      </div>
      <p className="fine-print map-note">
        Stylised demo map. Pin positions are illustrative and do not show exact addresses. Tap a price pin to preview a
        property.
      </p>
    </div>
  );
}
