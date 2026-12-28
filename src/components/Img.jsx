import { useEffect, useState } from 'react';
import { sized } from '../lib/format.js';

// Generated navy and cerulean blueprint used whenever a remote photo fails.
const BLUEPRINT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
<rect width="1200" height="800" fill="#0A2C3D"/>
<g stroke="#2A80A4" stroke-opacity=".24" stroke-width="1">
<path d="M0 100h1200M0 200h1200M0 300h1200M0 400h1200M0 500h1200M0 600h1200M0 700h1200"/>
<path d="M100 0v800M200 0v800M300 0v800M400 0v800M500 0v800M600 0v800M700 0v800M800 0v800M900 0v800M1000 0v800M1100 0v800"/>
</g>
<g fill="none" stroke="#DCE6EE" stroke-width="3" stroke-linejoin="round">
<path d="M420 560V360l180-96 180 96v200"/>
<path d="M470 560V420h100v140M630 560V420h100v140"/>
<path d="M600 264v72"/>
<path d="M290 560h620"/>
</g>
<g fill="none" stroke="#2A80A4" stroke-width="3" stroke-linecap="round">
<path d="M360 612h480M410 644h380"/>
</g>
<text x="600" y="716" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" letter-spacing="5" fill="#EBF1F6">DEMO FROM RIEL</text>
</svg>`;

export const BLUEPRINT_IMAGE = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(BLUEPRINT_SVG)}`;

export default function Img({ src, alt = '', width = 800, className = '', eager = true, ...rest }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const useFallback = failed || !src;
  return (
    <img
      src={useFallback ? BLUEPRINT_IMAGE : sized(src, width)}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="sync"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      {...rest}
    />
  );
}
