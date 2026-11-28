// Accessori sbloccabili, indossabili sopra qualunque outfit.
// Per aggiungerne uno: id in src/contenuti/elenchi.ts (ACCESSORI), disegno qui, regola in content/premi.json.
import type { ReactNode } from 'react';
import type { IdAccessorio } from '../contenuti/elenchi';
import { INCHIOSTRO, TRATTO, specchia } from './forme';

const l = { stroke: INCHIOSTRO, strokeWidth: TRATTO, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export interface DisegnoAccessorio {
  /** dove si indossa: chi sta sulla testa nasconde il copricapo dell'outfit */
  posto: 'testa' | 'occhi' | 'schiena' | 'mano';
  dietro?: () => ReactNode;
  davanti: () => ReactNode;
}

export const REGISTRO_ACCESSORI: Record<IdAccessorio, DisegnoAccessorio> = {
  casco: {
    posto: 'testa',
    davanti: () => (
      <g {...l}>
        <path d="M62 62 C62 30 82 20 100 20 C118 20 138 30 138 62 Z" fill="#f2c230" />
        <path d="M54 62 Q100 54 146 62 Q148 70 140 70 Q100 64 60 70 Q52 70 54 62 Z" fill="#e3ad1a" />
        <path d="M100 22 L100 60 M86 26 Q84 42 86 60 M114 26 Q116 42 114 60" fill="none" strokeWidth={1.5} />
      </g>
    ),
  },
  'cappello-esploratore': {
    posto: 'testa',
    davanti: () => (
      <g {...l}>
        <path d="M44 62 Q100 44 156 62 Q160 70 150 72 Q100 60 50 72 Q40 70 44 62 Z" fill="#c9b07a" />
        <path d="M66 60 C66 32 84 26 100 26 C116 26 134 32 134 60 Q100 52 66 60 Z" fill="#d8c08a" />
        <path d="M67 54 Q100 46 133 54 L134 60 Q100 52 66 60 Z" fill="#7a5c3a" />
      </g>
    ),
  },
  'occhiali-protettivi': {
    posto: 'occhi',
    davanti: () => (
      <g {...l}>
        <path d="M64 80 L74 80 M126 80 L136 80" stroke="#5a3a26" strokeWidth="5" />
        <rect x="72" y="72" width="56" height="22" rx="10" fill="rgba(160, 210, 230, 0.55)" strokeWidth={2.4} />
        <path d="M100 74 L100 92" strokeWidth={1.4} />
        <path d="M78 77 Q84 75 88 78" fill="none" stroke="#fff" strokeWidth="2" />
      </g>
    ),
  },
  zaino: {
    posto: 'schiena',
    dietro: () => (
      <g {...l}>
        <rect x="60" y="134" width="80" height="80" rx="16" fill="#a8432f" />
        <rect x="56" y="170" width="14" height="34" rx="6" fill="#8a3524" />
        <rect x="130" y="170" width="14" height="34" rx="6" fill="#8a3524" />
      </g>
    ),
    davanti: () => (
      <g {...l} fill="#7a2e1f">
        <path d="M76 131 L82 131 L84 196 L78 196 Z" />
        <path d={specchia('M76 131 L82 131 L84 196 L78 196 Z')} />
      </g>
    ),
  },
  'compasso-oro': {
    posto: 'mano',
    davanti: () => (
      <g {...l} strokeWidth={2}>
        <circle cx="140" cy="196" r="4" fill="#e7bf47" />
        <path d="M140 196 L128 240 M140 196 L152 240" stroke="#c89a1c" strokeWidth="4" />
        <path d="M140 196 L128 240 M140 196 L152 240" stroke={INCHIOSTRO} strokeWidth="1" />
        <path d="M133 224 Q140 228 147 224" fill="none" stroke="#c89a1c" strokeWidth="2.4" />
      </g>
    ),
  },
};
