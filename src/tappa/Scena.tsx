// Scena illustrata della tappa: sfondo.png se c'è, altrimenti un'illustrazione SVG di riserva.
import type { ReactNode } from 'react';
import type { Tappa } from '../contenuti/schemi';
import { immagineTappa } from '../contenuti/media';
import { Illustrazione } from '../componenti/Illustrazione';
import { stileAttivo } from '../stile/stile';
import { ScenaMurano } from '../scene/ScenaStrati';

function Cielo({ da, a }: { da: string; a: string }) {
  return (
    <>
      <defs>
        <linearGradient id="scena-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={da} />
          <stop offset="1" stopColor={a} />
        </linearGradient>
        <filter id="scena-acq">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" />
          <feDisplacementMap in="SourceGraphic" scale="18" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#scena-cielo)" />
    </>
  );
}

const ink = { stroke: '#3b2f2a', strokeWidth: 4, strokeLinejoin: 'round' as const };

/** Illustrazioni di riserva, una per tipo di luogo. */
export function ScenaDiRiserva({ simbolo }: { simbolo: string }) {
  switch (simbolo) {
    case 'vetro': // fornace veneziana sulla laguna
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Cielo da="#f6dcc0" a="#f2c9a0" />
          <g filter="url(#scena-acq)" opacity="0.8">
            <path d="M0 560 H1600 V900 H0Z" fill="#9fc0c8" />
            <circle cx="1300" cy="200" r="90" fill="#fff0cf" />
          </g>
          <path d="M0 600 H1600 V900 H0Z" fill="#c9a77d" />
          <g {...ink}>
            <path d="M380 600 V380 Q560 230 740 380 V600 Z" fill="#b5532d" />
            <path d="M480 600 V470 Q560 400 640 470 V600 Z" fill="#f2a33a" />
            <path d="M505 600 V490 Q560 440 615 490 V600 Z" fill="#ffd36b" />
            {[420, 470, 520, 570, 620, 670].map((x) => (
              <path key={x} d={`M${x} 390 L${x + 25} 400`} fill="none" strokeWidth="2" />
            ))}
            <rect x="900" y="470" width="360" height="22" fill="#8a5a34" />
            <rect x="920" y="492" width="20" height="108" fill="#8a5a34" />
            <rect x="1220" y="492" width="20" height="108" fill="#8a5a34" />
            <path d="M980 470 Q960 420 990 390 Q1000 370 1010 390 Q1040 420 1020 470 Z" fill="#9fd0d8" opacity="0.85" />
            <path d="M1090 470 Q1080 440 1100 420 L1100 400 L1112 400 L1112 420 Q1132 440 1122 470 Z" fill="#c6e3c0" opacity="0.85" />
            <path d="M1160 470 Q1150 430 1180 420 Q1210 430 1200 470 Z" fill="#e9b4b0" opacity="0.85" />
            <path d="M200 560 L200 300 L230 280 L260 300 L260 560 Z" fill="#e9d8b8" />
          </g>
        </svg>
      );
    case 'compasso': // Alessandria: colonne, mare e faro
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Cielo da="#cfe2ee" a="#f6e7c4" />
          <g filter="url(#scena-acq)" opacity="0.85">
            <path d="M0 520 H1600 V900 H0Z" fill="#7fb0c6" />
            <circle cx="300" cy="180" r="80" fill="#fff7dc" />
          </g>
          <path d="M0 620 H1600 V900 H0Z" fill="#e8d3a6" />
          <g {...ink}>
            <path d="M1250 520 V330 H1290 V250 H1320 V190 H1340 V250 H1370 V330 H1410 V520 Z" fill="#f3ead6" />
            <circle cx="1330" cy="175" r="14" fill="#f2c230" />
            <rect x="300" y="300" width="700" height="40" fill="#f3ead6" />
            <path d="M280 300 L650 210 L1020 300 Z" fill="#f3ead6" />
            {[340, 440, 540, 640, 740, 840, 940].map((x) => (
              <g key={x}>
                <rect x={x} y="340" width="36" height="280" fill="#fbf7ef" />
                <rect x={x - 8} y="610" width="52" height="14" fill="#e9d8b8" />
              </g>
            ))}
            <path d="M120 760 Q300 720 420 760" fill="none" />
            <rect x="140" y="640" width="200" height="12" fill="#c9a77d" />
          </g>
        </svg>
      );
    case 'cubo': // Parigi alla fine del Settecento
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Cielo da="#dfe6ef" a="#f3e3cf" />
          <g filter="url(#scena-acq)" opacity="0.8">
            <path d="M0 640 Q800 600 1600 650 V900 H0Z" fill="#a9c3d3" />
          </g>
          <g {...ink}>
            <path d="M560 600 V260 H640 V200 H720 V260 H760 V600 Z" fill="#e9dcc4" />
            <path d="M840 600 V260 H920 V200 H1000 V260 H1040 V600 Z" fill="#e9dcc4" />
            <path d="M760 600 V360 L800 300 L840 360 V600 Z" fill="#e2d2b4" />
            <circle cx="800" cy="420" r="34" fill="#c6d6e6" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={60 + i * 120} y={430 - (i % 2) * 40} width="110" height={250 + (i % 2) * 40} fill="#f0e4cf" />
                <path d={`M${50 + i * 120} ${430 - (i % 2) * 40} L${115 + i * 120} ${370 - (i % 2) * 40} L${180 + i * 120} ${430 - (i % 2) * 40} Z`} fill="#7d8fa8" />
              </g>
            ))}
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={1140 + i * 140} y={440 - (i % 2) * 30} width="130" height={240 + (i % 2) * 30} fill="#f0e4cf" />
                <path d={`M${1130 + i * 140} ${440 - (i % 2) * 30} L${1205 + i * 140} ${380 - (i % 2) * 30} L${1280 + i * 140} ${440 - (i % 2) * 30} Z`} fill="#7d8fa8" />
              </g>
            ))}
          </g>
          <path d="M0 680 H1600 V900 H0Z" fill="#d8c8a8" />
        </svg>
      );
    case 'fulmine': // laboratorio di Volta, con il lago sullo sfondo
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="1600" height="900" fill="#efe1c8" />
          <rect x="0" y="640" width="1600" height="260" fill="#b89470" />
          <g {...ink}>
            <rect x="900" y="120" width="520" height="360" fill="#cfe2ee" />
            <g filter="url(#scena-acq)">
              <path d="M900 380 L1020 250 L1120 330 L1240 210 L1420 360 V480 H900Z" fill="#8fae8a" />
              <path d="M900 420 H1420 V480 H900Z" fill="#7fb0c6" />
            </g>
            <path d="M1160 120 V480 M900 300 H1420" fill="none" />
            <rect x="200" y="520" width="700" height="26" fill="#8a5a34" />
            <rect x="230" y="546" width="24" height="200" fill="#8a5a34" />
            <rect x="846" y="546" width="24" height="200" fill="#8a5a34" />
            {Array.from({ length: 9 }, (_, i) => (
              <g key={i}>
                <rect x="420" y={500 - i * 22} width="70" height="10" fill={i % 2 ? '#c98d1e' : '#9a9a9a'} />
                <rect x="420" y={510 - i * 22} width="70" height="12" fill="#d8c8a8" />
              </g>
            ))}
            <path d="M455 300 Q560 250 640 330" fill="none" stroke="#b5532d" strokeWidth="5" />
            {/* bottiglia di Leida */}
            <path d="M630 520 V430 Q630 410 650 410 H690 Q710 410 710 430 V520 Z" fill="#cfe2ee" opacity="0.9" />
            <path d="M630 520 V470 H710 V520 Z" fill="#b0b7bf" />
            <path d="M670 410 V370" fill="none" />
            <circle cx="670" cy="362" r="10" fill="#b0b7bf" />
          </g>
          <defs>
            <filter id="scena-acq">
              <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" />
              <feDisplacementMap in="SourceGraphic" scale="14" />
            </filter>
          </defs>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <Cielo da="#f6e7c4" a="#e9b99f" />
          <g filter="url(#scena-acq)" opacity="0.85">
            <path d="M0 560 Q400 460 800 540 T1600 520 V900 H0Z" fill="#cfdcc4" />
            <path d="M0 660 Q500 600 1000 660 T1600 650 V900 H0Z" fill="#a9c09e" />
          </g>
        </svg>
      );
  }
}

/** Contenitore della scena (16:9) con livelli sopra (personaggi, punti da esplorare). */
export function Scena({ tappa, chiaveTappa, children, alt }: { tappa: Tappa; chiaveTappa: string; children?: ReactNode; alt?: string }) {
  const descrizione = alt ?? `${tappa.luogo.nome}, ${tappa.epoca.etichetta}`;
  // stile da gioco (Fase 2): scena dipinta a livelli, finché non c'è uno sfondo.png
  if (stileAttivo && tappa.timbro.simbolo === 'vetro' && !immagineTappa(chiaveTappa, 'sfondo.png'))
    return (
      <ScenaMurano stile={stileAttivo} alt={descrizione}>
        {children}
      </ScenaMurano>
    );
  return (
    <div className="scena">
      <div className="scena-sfondo">
        <Illustrazione
          sorgente={immagineTappa(chiaveTappa, 'sfondo.png')}
          alt={alt ?? `${tappa.luogo.nome}, ${tappa.epoca.etichetta}`}
          segnaposto={<ScenaDiRiserva simbolo={tappa.timbro.simbolo} />}
          sizes="(max-width: 900px) 100vw, 1180px"
          caricamento="eager"
        />
      </div>
      {children}
    </div>
  );
}
