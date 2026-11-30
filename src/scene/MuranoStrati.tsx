// Bottega del vetraio a Murano, dipinta in SVG su tre livelli (fondo, medio, primo piano).
// Ogni livello è un SVG 1600 × 900; la parallasse li sposta in modo diverso.
import type { IdStile } from '../stile/stile';

interface Tavolozza {
  muroAlto: string;
  muroBasso: string;
  cieloAlto: string;
  cieloBasso: string;
  acqua: string;
  pavimento: string;
  pavimentoScuro: string;
  mattone: string;
  mattoneScuro: string;
  legno: string;
  fascio: number;
  bagliore: number;
  ombraPrimoPiano: string;
}

const TAVOLOZZE: Record<IdStile, Tavolozza> = {
  A: {
    muroAlto: '#9a6a48', muroBasso: '#6e4630', cieloAlto: '#f4b98a', cieloBasso: '#f7e3bb', acqua: '#7fa6ae',
    pavimento: '#b48a62', pavimentoScuro: '#7d5a3c', mattone: '#b0603e', mattoneScuro: '#6e3624', legno: '#8a5a34',
    fascio: 0.14, bagliore: 0.55, ombraPrimoPiano: '#3a2419',
  },
  B: {
    muroAlto: '#4a2e20', muroBasso: '#1e120c', cieloAlto: '#24345e', cieloBasso: '#e98b55', acqua: '#2f4a66',
    pavimento: '#6b4a30', pavimentoScuro: '#21150d', mattone: '#8a4126', mattoneScuro: '#3a1a10', legno: '#5a3a22',
    fascio: 0.3, bagliore: 0.85, ombraPrimoPiano: '#0d0806',
  },
};

const VB = '0 0 1600 900';
const ASPETTO = 'xMidYMid slice';

function Vaso({ x, y, s = 1, colore, forma }: { x: number; y: number; s?: number; colore: string; forma: number }) {
  const d = [
    'M-14 0 Q-18 -24 -6 -34 L-6 -46 L6 -46 L6 -34 Q18 -24 14 0 Z',
    'M-18 0 Q-22 -18 -10 -30 Q-4 -36 0 -50 Q4 -36 10 -30 Q22 -18 18 0 Z',
    'M-12 0 L-16 -40 Q0 -46 16 -40 L12 0 Z',
  ][forma % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill={colore} opacity="0.78" stroke="#2b1a10" strokeWidth="1.5" />
      <path d="M-8 -6 Q-11 -20 -4 -30" fill="none" stroke="#fff" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
    </g>
  );
}

export function LivelloFondo({ stile, id }: { stile: IdStile; id: string }) {
  const t = TAVOLOZZE[stile];
  return (
    <svg viewBox={VB} preserveAspectRatio={ASPETTO} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-muro`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.muroAlto} />
          <stop offset="1" stopColor={t.muroBasso} />
        </linearGradient>
        <linearGradient id={`${id}-cielo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.cieloAlto} />
          <stop offset="1" stopColor={t.cieloBasso} />
        </linearGradient>
        <linearGradient id={`${id}-acqua`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.acqua} />
          <stop offset="1" stopColor="#1d2a33" />
        </linearGradient>
        <linearGradient id={`${id}-fascio`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff4d8" stopOpacity={t.fascio * 2.2} />
          <stop offset="1" stopColor="#fff4d8" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${id}-mattoni`} width="80" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 18 H80 M0 36 H80 M40 0 V18 M0 18 V36 M80 18 V36" stroke="#000" strokeWidth="2" opacity="0.18" fill="none" />
        </pattern>
        <radialGradient id={`${id}-luceMuro`} cx="0.38" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#ffb25e" stopOpacity={t.bagliore * 0.55} />
          <stop offset="1" stopColor="#ffb25e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-muro)`} />
      <rect width="1600" height="900" fill={`url(#${id}-mattoni)`} />
      <rect width="1600" height="900" fill={`url(#${id}-luceMuro)`} />
      {stile === 'B' && <rect width="1600" height="900" fill="#05070d" opacity="0.32" />}
      {/* finestra ad arco a sinistra */}
      <path d="M140 400 V200 Q240 100 340 200 V400 Z" fill={`url(#${id}-cielo)`} stroke="#2b1a10" strokeWidth="6" />
      <path d="M240 130 V400 M140 290 H340" stroke="#3a2419" strokeWidth="7" />
      <path d="M140 400 L340 400 L640 900 L-60 900 Z" fill={`url(#${id}-fascio)`} />
      {/* porta sulla laguna */}
      <path d="M1250 730 V330 Q1395 180 1540 330 V730 Z" fill={`url(#${id}-cielo)`} />
      <path d="M1250 600 H1540 V730 H1250 Z" fill={`url(#${id}-acqua)`} />
      <g fill={stile === 'B' ? '#1a1e2e' : '#8d7b78'} opacity="0.85">
        <path d="M1262 600 V570 H1300 V548 H1312 V520 L1318 506 L1324 520 V548 H1336 V575 H1380 Q1395 548 1410 575 H1470 V560 H1500 V585 H1540 V600 Z" />
      </g>
      {[612, 632, 652, 676, 700].map((y, i) => (
        <path key={y} d={`M${1270 + i * 9} ${y} H${1520 - i * 14}`} stroke="#fff" strokeWidth="2" opacity={0.25 - i * 0.03} />
      ))}
      <path d="M1330 660 Q1400 676 1470 660 L1462 670 Q1400 682 1338 670 Z" fill="#1d130d" />
      <path d="M1250 730 V330 Q1395 180 1540 330 V730" fill="none" stroke="#2b1a10" strokeWidth="14" />
      <path d="M1238 740 H1552" stroke="#3a2419" strokeWidth="16" />
      {/* mensola con i vetri */}
      <rect x="930" y="402" width="300" height="16" rx="3" fill={t.legno} stroke="#2b1a10" strokeWidth="3" />
      <path d="M960 418 L975 450 M1200 418 L1185 450" stroke="#2b1a10" strokeWidth="6" />
      <Vaso x={975} y={402} colore="#7fc6d6" forma={0} />
      <Vaso x={1030} y={402} s={1.2} colore="#d16b5f" forma={1} />
      <Vaso x={1090} y={402} colore="#8fd08a" forma={2} />
      <Vaso x={1145} y={402} s={1.1} colore="#e9c25a" forma={0} />
      <Vaso x={1198} y={402} s={0.9} colore="#9a7fd0" forma={1} />
      {/* attrezzi appesi */}
      <g stroke="#1d130d" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M780 250 L780 380 M770 380 L790 380 M776 380 L770 430 M784 380 L790 430" />
        <path d="M840 250 L840 300 M832 300 L820 410 M848 300 L860 410" />
        <circle cx="780" cy="246" r="6" />
        <circle cx="840" cy="246" r="6" />
      </g>
    </svg>
  );
}

export function LivelloMedio({ stile, id }: { stile: IdStile; id: string }) {
  const t = TAVOLOZZE[stile];
  return (
    <svg viewBox={VB} preserveAspectRatio={ASPETTO} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-pav`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.pavimentoScuro} />
          <stop offset="1" stopColor={t.pavimento} />
        </linearGradient>
        <radialGradient id={`${id}-forno`} cx="0.5" cy="0.85" r="0.75">
          <stop offset="0" stopColor={t.mattone} />
          <stop offset="1" stopColor={t.mattoneScuro} />
        </radialGradient>
        <radialGradient id={`${id}-bocca`} cx="0.5" cy="0.75" r="0.7">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.3" stopColor="#ffd86b" />
          <stop offset="0.7" stopColor="#ff8a2a" />
          <stop offset="1" stopColor="#b8320f" />
        </radialGradient>
        <radialGradient id={`${id}-alone`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb347" stopOpacity={t.bagliore} />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sacco`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e3cf9f" />
          <stop offset="1" stopColor="#9a7d4f" />
        </radialGradient>
      </defs>
      {/* pavimento in pietra */}
      <path d="M0 690 H1600 V900 H0 Z" fill={`url(#${id}-pav)`} />
      {[-600, -300, 0, 300, 600, 900, 1200, 1500, 1800, 2100].map((x) => (
        <path key={x} d={`M${800 + (x - 800) * 0.35} 690 L${x} 900`} stroke="#000" strokeWidth="2" opacity="0.15" />
      ))}
      {[720, 760, 815, 885].map((y) => (
        <path key={y} d={`M0 ${y} H1600`} stroke="#000" strokeWidth="2" opacity="0.12" />
      ))}
      <ellipse cx="600" cy="760" rx="420" ry="90" fill="#ff9a3c" opacity={t.bagliore * 0.35} />
      {/* sacchi di sabbia, soda e calce */}
      <g stroke="#2b1a10" strokeWidth="3">
        <path d="M150 720 Q140 640 170 610 Q210 596 250 612 Q280 640 270 720 Z" fill={`url(#${id}-sacco)`} />
        <path d="M240 724 Q232 660 256 634 Q290 622 322 636 Q350 664 342 724 Z" fill={`url(#${id}-sacco)`} />
        <path d="M170 610 Q210 600 250 612 M256 634 Q290 626 322 636" fill="none" />
        <path d="M110 726 Q150 700 200 724 Z" fill="#e8d3a6" />
        <path d="M300 690 L360 640" strokeWidth="6" />
        <ellipse cx="364" cy="636" rx="16" ry="9" fill="#8f9399" />
      </g>
      {/* fornace in mattoni */}
      <rect x="560" y="0" width="80" height="320" fill={t.mattoneScuro} stroke="#1d0f08" strokeWidth="4" />
      <path d="M380 700 L380 470 Q380 300 600 280 Q820 300 820 470 L820 700 Z" fill={`url(#${id}-forno)`} stroke="#1d0f08" strokeWidth="5" />
      {[330, 370, 410, 450, 490, 530, 570, 610, 650].map((y, i) => (
        <path key={y} d={`M${396 - (i < 3 ? (3 - i) * -18 : 0)} ${y} H${804 + (i < 3 ? (3 - i) * -18 : 0)}`} stroke="#000" strokeWidth="2" opacity="0.2" />
      ))}
      <ellipse cx="600" cy="580" rx="300" ry="170" fill={`url(#${id}-alone)`} style={{ mixBlendMode: 'screen' }} />
      <path d="M520 640 V560 Q600 480 680 560 V640 Z" fill={`url(#${id}-bocca)`} stroke="#1d0f08" strokeWidth="5" />
      <circle cx="450" cy="560" r="22" fill={`url(#${id}-bocca)`} stroke="#1d0f08" strokeWidth="4" />
      <circle cx="750" cy="560" r="22" fill={`url(#${id}-bocca)`} stroke="#1d0f08" strokeWidth="4" />
      <path d="M500 640 H700 V668 H500 Z" fill={t.mattoneScuro} stroke="#1d0f08" strokeWidth="4" />
      {/* canne da soffio appoggiate */}
      <g stroke="#2b2b2b" strokeWidth="6" strokeLinecap="round">
        <path d="M850 700 L905 420" />
        <path d="M875 700 L940 430" />
        <path d="M900 700 L975 440" />
      </g>
      {/* bancone di acciaio (marmo) */}
      <path d="M960 610 H1180 V630 H960 Z" fill="#9aa0a8" stroke="#1d130d" strokeWidth="3" />
      <path d="M980 630 V700 M1160 630 V700" stroke="#1d130d" strokeWidth="8" />
      <path d="M965 612 H1170" stroke="#fff" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

export function LivelloPrimoPiano({ stile, id }: { stile: IdStile; id: string }) {
  const t = TAVOLOZZE[stile];
  return (
    <svg viewBox={VB} preserveAspectRatio={ASPETTO} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-vignetta`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={stile === 'B' ? 0.62 : 0.28} />
        </radialGradient>
        <radialGradient id={`${id}-goccia`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.5" stopColor="#ff9a2a" />
          <stop offset="1" stopColor="#ff6a1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* trave di legno in primo piano */}
      <path d="M0 0 H48 Q56 450 44 900 H0 Z" fill={t.ombraPrimoPiano} />
      {/* secchio d'acqua */}
      <path d="M110 820 L130 900 H230 L250 820 Z" fill={t.legno} stroke="#1d130d" strokeWidth="4" />
      <ellipse cx="180" cy="820" rx="70" ry="14" fill="#3e5560" stroke="#1d130d" strokeWidth="4" />
      <path d="M118 850 H242 M124 876 H236" stroke="#1d130d" strokeWidth="4" />
      {/* banco del vetraio con canna e goccia di vetro incandescente */}
      <path d="M1180 800 H1600 V840 H1180 Z" fill={t.legno} stroke="#1d130d" strokeWidth="4" />
      <path d="M1220 840 V900 M1560 840 V900" stroke="#1d130d" strokeWidth="14" />
      <path d="M1250 790 L1520 760" stroke="#2b2b2b" strokeWidth="8" strokeLinecap="round" />
      <circle cx="1240" cy="792" r="34" fill={`url(#${id}-goccia)`} />
      <circle cx="1240" cy="792" r="13" fill="#ffd36b" stroke="#c05a1a" strokeWidth="2" />
      <rect width="1600" height="900" fill={`url(#${id}-vignetta)`} />
    </svg>
  );
}

/** Punto da cui escono le scintille (in percentuale della scena). */
export const ORIGINE_SCINTILLE = { x: 0.375, y: 0.64 };
