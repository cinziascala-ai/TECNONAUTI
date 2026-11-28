import { useId } from 'react';
import { T } from '../config';

const TINTE: Record<string, [string, string, string]> = {
  caldo: ['#f2d9a2', '#e9b99f', '#cfdcc4'],
  freddo: ['#c6d6e6', '#ddd0e6', '#cfdcc4'],
  terra: ['#ecdfc8', '#e9b99f', '#f2d9a2'],
};

/** Segnaposto ad acquerello per le illustrazioni non ancora disponibili. */
export function Segnaposto({ etichetta, tinta = 'caldo', mostraTesto = true }: { etichetta?: string; tinta?: keyof typeof TINTE; mostraTesto?: boolean }) {
  const id = useId().replace(/:/g, '');
  const [a, b, c] = TINTE[tinta];
  return (
    <div className="segnaposto" role="img" aria-label={etichetta ?? T.segnaposto.immagine}>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <filter id={`acq-${id}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="28" />
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>
        <rect width="400" height="260" fill="#fbf7ef" />
        <g filter={`url(#acq-${id})`} opacity="0.85">
          <ellipse cx="110" cy="90" rx="120" ry="70" fill={a} />
          <ellipse cx="300" cy="170" rx="140" ry="80" fill={b} opacity="0.8" />
          <ellipse cx="210" cy="230" rx="180" ry="50" fill={c} opacity="0.9" />
          <circle cx="320" cy="60" r="28" fill="#f2d9a2" />
        </g>
        <path d="M0 200 Q 100 160 200 195 T 400 185 V260 H0z" fill={c} opacity="0.6" />
        <rect x="8" y="8" width="384" height="244" rx="14" fill="none" stroke="#cdb998" strokeDasharray="4 6" />
      </svg>
      {mostraTesto && <span className="segnaposto-testo">{T.segnaposto.immagine}</span>}
    </div>
  );
}
