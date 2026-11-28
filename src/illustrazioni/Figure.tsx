// Schemi tecnici già pronti (SVG esatti), usabili nelle domande "trascina sull'immagine".
// Tutti hanno viewBox 0 0 400 300: le posizioni nelle domande sono in percentuale (x da sinistra, y dall'alto).
import type { ReactElement } from 'react';
import type { IdFigura } from '../contenuti/elenchi';

const ink = { stroke: '#3b2f2a', strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Triedro delle proiezioni ortogonali (vista obliqua). */
function Triedro() {
  return (
    <g {...ink}>
      <path d="M100 30 H300 V170 H100 Z" fill="#dbe6f1" />
      <path d="M100 170 H300 L220 270 H20 Z" fill="#f6e7c4" />
      <path d="M300 30 V170 L220 270 V130 Z" fill="#f6dccd" opacity="0.92" />
      <path d="M100 170 H300" stroke="#b5532d" strokeWidth="4" />
      <path d="M140 200 H180 V160 H140 Z" fill="#eadbbd" />
      <path d="M140 160 L156 148 H196 L180 160 Z" fill="#f3e7c9" />
      <path d="M180 200 L196 188 V148 L180 160 Z" fill="#e2cfa8" />
    </g>
  );
}
function PilaVolta() {
  return (
    <g {...ink}>
      <rect x="120" y="260" width="160" height="16" rx="4" fill="#8a5a34" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x="160" y={240 - i * 24} width="80" height="7" fill="#c98d1e" />
          <rect x="160" y={247 - i * 24} width="80" height="8" fill="#e9d8b8" />
          <rect x="160" y={255 - i * 24} width="80" height="7" fill="#b0b7bf" />
        </g>
      ))}
      <path d="M150 62 V258 M250 62 V258" stroke="#5a3a26" strokeWidth="5" />
      <path d="M200 66 C200 30 330 30 330 120" fill="none" stroke="#b5532d" strokeWidth="3" />
      <path d="M240 258 C300 270 340 220 330 160" fill="none" stroke="#3f6690" strokeWidth="3" />
      <circle cx="330" cy="140" r="16" fill="#fff3c4" />
    </g>
  );
}

function CircuitoSemplice() {
  return (
    <g {...ink} fill="none">
      <path d="M60 150 V60 H340 V240 H60 V170" />
      <path d="M45 150 H75 M52 170 H68" strokeWidth="4" />
      <circle cx="200" cy="60" r="22" fill="#fff3c4" />
      <path d="M185 45 L215 75 M215 45 L185 75" />
      <circle cx="160" cy="240" r="5" fill="#3b2f2a" />
      <path d="M160 240 L215 215" />
      <circle cx="225" cy="240" r="5" fill="#3b2f2a" />
      <path d="M340 130 L350 140 L330 150 L350 160 L330 170 L340 180" />
    </g>
  );
}

function Fornace() {
  return (
    <g {...ink}>
      <path d="M60 270 V140 Q200 20 340 140 V270 Z" fill="#c8643b" />
      <path d="M140 270 V200 Q200 150 260 200 V270 Z" fill="#f2a33a" />
      <path d="M160 270 V214 Q200 182 240 214 V270 Z" fill="#ffd36b" />
      <rect x="20" y="270" width="360" height="14" fill="#8a5a34" />
      <path d="M300 120 L380 60" stroke="#7a7a7a" strokeWidth="6" />
      <circle cx="384" cy="56" r="10" fill="#9fd0d8" />
    </g>
  );
}

function Compasso() {
  return (
    <g {...ink}>
      <circle cx="200" cy="40" r="14" fill="#c98d1e" />
      <path d="M200 54 L120 270" stroke="#7a7a7a" strokeWidth="9" />
      <path d="M200 54 L280 270" stroke="#7a7a7a" strokeWidth="9" />
      <path d="M120 270 L116 286" stroke="#3b2f2a" strokeWidth="4" />
      <path d="M280 270 L284 286" stroke="#5a3a26" strokeWidth="6" />
      <path d="M150 180 Q200 200 250 180" fill="none" stroke="#c98d1e" strokeWidth="5" />
      <rect x="192" y="10" width="16" height="20" rx="3" fill="#5a3a26" />
    </g>
  );
}

const FIGURE: Record<IdFigura, () => ReactElement> = {
  triedro: Triedro,
  'pila-volta': PilaVolta,
  'circuito-semplice': CircuitoSemplice,
  fornace: Fornace,
  compasso: Compasso,
};

export function Figura({ id, titolo }: { id: IdFigura; titolo: string }) {
  const F = FIGURE[id];
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={titolo} className="figura-tecnica">
      <rect width="400" height="300" fill="#fffdf8" />
      <F />
    </svg>
  );
}
