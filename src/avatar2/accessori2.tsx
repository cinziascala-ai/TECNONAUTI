// Accessori sbloccabili per l'avatar semi-realistico, indossabili sopra qualunque outfit.
import type { ReactNode } from 'react';
import type { IdAccessorio } from '../contenuti/elenchi';
import { specchia, tono } from '../avatar/forme';
import { Riflesso, type Pittore } from './pittore';

export interface DisegnoAccessorio2 {
  /** chi sta sulla testa nasconde il copricapo dell'outfit */
  posto: 'testa' | 'occhi' | 'schiena' | 'mano';
  dietro?: (p: Pittore) => ReactNode;
  davanti: (p: Pittore) => ReactNode;
}

export const REGISTRO_ACCESSORI2: Record<IdAccessorio, DisegnoAccessorio2> = {
  casco: {
    posto: 'testa',
    davanti: (p) => (
      <g>
        <path d="M70 40 Q70 8 100 6 Q130 8 130 40 Z" fill={p.luc('#f2c230')} {...p.tratto} />
        <path d="M62 40 Q100 30 138 40 Q140 47 132 47 Q100 40 68 47 Q60 47 62 40 Z" fill={p.lin('#e0a818')} {...p.tratto} />
        <path d="M96 7 L96 38 M104 7 L104 38" fill="none" stroke={tono('#f2c230', -0.25)} strokeWidth="1.4" />
        <Riflesso p={p} d="M80 18 Q88 12 96 10" larghezza={3} />
      </g>
    ),
  },
  'cappello-esploratore': {
    posto: 'testa',
    davanti: (p) => (
      <g>
        <path d="M52 38 Q100 24 148 38 Q152 46 142 48 Q100 38 58 48 Q48 46 52 38 Z" fill={p.lin('#c9b07a')} {...p.tratto} />
        <path d="M72 38 Q72 12 100 10 Q128 12 128 38 Q100 32 72 38 Z" fill={p.lin('#d8c08a')} {...p.tratto} />
        <path d="M73 32 Q100 26 127 32 L128 38 Q100 32 72 38 Z" fill="#6b4a2e" />
        <Riflesso p={p} d="M84 18 Q94 13 106 13" larghezza={2.4} />
      </g>
    ),
  },
  'occhiali-protettivi': {
    posto: 'occhi',
    davanti: () => (
      <g>
        <path d="M74 50 L80 50 M120 50 L126 50" stroke="#3a3a3a" strokeWidth="4" strokeLinecap="round" />
        <rect x="79" y="43" width="42" height="17" rx="7" fill="rgba(150, 210, 230, 0.4)" stroke="#2b2b2b" strokeWidth="1.8" />
        <path d="M100 44 L100 59" stroke="#2b2b2b" strokeWidth="1.2" />
        <path d="M83 47 Q88 45 92 47" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.8" />
      </g>
    ),
  },
  zaino: {
    posto: 'schiena',
    dietro: (p) => (
      <g>
        <path d="M60 110 Q58 102 70 100 L130 100 Q142 102 140 110 L142 212 Q100 222 58 212 Z" fill={p.lin('#a8432f')} {...p.tratto} />
        <path d="M56 160 L64 160 L64 206 L56 204 Z M144 160 L136 160 L136 206 L144 204 Z" fill={tono('#a8432f', -0.2)} {...p.tratto} strokeWidth={0.9} />
      </g>
    ),
    davanti: (p) => (
      <g>
        {['M76 98 L83 98 L86 194 L79 194 Z', specchia('M76 98 L83 98 L86 194 L79 194 Z')].map((d, i) => (
          <path key={i} d={d} fill={p.lin('#7a2e1f')} {...p.tratto} strokeWidth={0.9} />
        ))}
        {[150, 186].map((y) => (
          <rect key={y} x="78" y={y} width="9" height="5" rx="1" fill="#c9952f" />
        ))}
      </g>
    ),
  },
  'compasso-oro': {
    posto: 'mano',
    davanti: (p) => (
      <g>
        <circle cx="143" cy="240" r="3.6" fill={p.luc('#e7bf47')} stroke="#5a3a10" strokeWidth="0.8" />
        <path d="M143 240 L134 292 M143 240 L152 292" stroke="#c89a1c" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M143 240 L134 292 M143 240 L152 292" stroke="#fff3b0" strokeWidth="1" opacity="0.7" />
        <path d="M137 272 Q143 276 149 272" fill="none" stroke="#c89a1c" strokeWidth="2" />
      </g>
    ),
  },
};
