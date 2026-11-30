// Scene dipinte a livelli (fondo, medio, primo piano) per Alessandria, Parigi e lo studio di Volta,
// più una scena generica. Ogni livello è un SVG 1600 × 900. Le posizioni degli oggetti seguono
// i punti da esplorare scritti in tappa.json.
import type { ReactElement, ReactNode } from 'react';

const VB = '0 0 1600 900';
const ASP = 'xMidYMid slice';
const ink = { stroke: '#2b1a10', strokeWidth: 3, strokeLinejoin: 'round' as const };

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox={VB} preserveAspectRatio={ASP} aria-hidden="true">
      {children}
    </svg>
  );
}

function Vignetta({ id, forza = 0.3 }: { id: string; forza?: number }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-vig`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={forza} />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-vig)`} />
    </>
  );
}

// ---------------- Alessandria d'Egitto ----------------

function AlessandriaFondo({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9cde6" />
          <stop offset="0.6" stopColor="#f3e4c4" />
          <stop offset="1" stopColor="#f6d9a6" />
        </linearGradient>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5c9fbf" />
          <stop offset="1" stopColor="#2f6c8c" />
        </linearGradient>
        <radialGradient id={`${id}-s`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-c)`} />
      <circle cx="260" cy="150" r="170" fill={`url(#${id}-s)`} />
      <path d="M0 470 H1600 V900 H0 Z" fill={`url(#${id}-m)`} />
      {[490, 520, 560, 610].map((y, i) => (
        <path key={y} d={`M${900 + i * 40} ${y} H${1580 - i * 30}`} stroke="#fff" strokeWidth="2" opacity={0.35 - i * 0.06} />
      ))}
      {/* città lontana */}
      <g fill="#c8b58e" opacity="0.8">
        <path d="M0 470 V430 H60 V410 H120 V440 H200 V420 H260 V470 Z" />
        <path d="M200 420 Q230 380 260 420 Z" />
      </g>
      {/* il Faro sull'isola */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M1240 490 Q1330 460 1430 490 Z" fill="#c9b07a" />
        <path d="M1280 480 V350 H1380 V480 Z" fill="#f1e6cc" />
        <path d="M1296 350 V260 H1364 V350 Z" fill="#e9dcbe" />
        <path d="M1310 260 V200 H1350 V260 Z" fill="#e2d4b2" />
        <circle cx="1330" cy="186" r="16" fill="#ffd36b" />
        {[380, 420, 450].map((y) => (
          <path key={y} d={`M1300 ${y} H1360`} strokeWidth={1.4} />
        ))}
      </g>
      <circle cx="1330" cy="186" r="46" fill="#ffd36b" opacity="0.25" />
      {/* vela */}
      <path d="M980 520 L1020 440 L1020 520 Z M970 524 H1050 L1040 540 H984 Z" fill="#f4ead6" stroke="#2b1a10" strokeWidth="2" />
    </Svg>
  );
}

function AlessandriaMedio({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6cd9c" />
          <stop offset="1" stopColor="#c9a66e" />
        </linearGradient>
        <linearGradient id={`${id}-col`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d8c8a4" />
          <stop offset="0.4" stopColor="#fbf4e2" />
          <stop offset="1" stopColor="#c9b48a" />
        </linearGradient>
        <linearGradient id={`${id}-ombra`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a4228" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5a4228" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* pavimento di pietra e sabbia */}
      <path d="M0 640 H1600 V900 H0 Z" fill={`url(#${id}-p)`} />
      {/* biblioteca con colonnato */}
      <path d="M300 300 H1000 V640 H300 Z" fill={`url(#${id}-ombra)`} />
      {[330, 380, 430, 480].map((y) => (
        <g key={y}>
          {[340, 430, 520, 610, 700, 790, 880].map((x) => (
            <g key={x}>
              <rect x={x} y={y} width="70" height="40" fill="#6e5032" opacity="0.6" />
              {[0, 1, 2, 3].map((k) => (
                <circle key={k} cx={x + 12 + k * 15} cy={y + 20} r="6" fill="#e9d8b0" stroke="#5a4228" strokeWidth="1.2" />
              ))}
            </g>
          ))}
        </g>
      ))}
      <path d="M280 300 H1020 V262 L650 170 L280 262 Z" fill="#f3ead6" {...ink} />
      <path d="M330 262 L650 190 L970 262 Z" fill="#e6d7b6" stroke="#2b1a10" strokeWidth="2" />
      {[310, 410, 510, 610, 710, 810, 910].map((x) => (
        <g key={x}>
          <rect x={x} y="300" width="48" height="330" fill={`url(#${id}-col)`} {...ink} strokeWidth={2.5} />
          <rect x={x - 8} y="296" width="64" height="14" fill="#efe3c7" {...ink} strokeWidth={2} />
          <rect x={x - 8} y="622" width="64" height="16" fill="#e0cfa8" {...ink} strokeWidth={2} />
          {[12, 24, 36].map((k) => (
            <path key={k} d={`M${x + k} 312 V620`} stroke="#b8a37a" strokeWidth="1.2" />
          ))}
        </g>
      ))}
      <path d="M260 640 H1040 V662 H260 Z" fill="#e8d8b2" {...ink} strokeWidth={2} />
      {/* palma */}
      <path d="M1140 640 Q1130 480 1160 330" fill="none" stroke="#7a5a34" strokeWidth="16" strokeLinecap="round" />
      {[-60, -25, 10, 45, 80, 120].map((a) => (
        <path key={a} d="M1160 330 q60 -10 110 40" fill="none" stroke="#5f7f58" strokeWidth="12" strokeLinecap="round" transform={`rotate(${a} 1160 330)`} />
      ))}
      {/* tavolo del geometra con la sabbia */}
      <path d="M110 600 H390 V626 H110 Z" fill="#8a5a34" {...ink} />
      <path d="M130 626 V700 M370 626 V700" stroke="#2b1a10" strokeWidth="10" />
      <path d="M124 578 H376 V602 H124 Z" fill="#e8d3a6" {...ink} strokeWidth={2} />
      <circle cx="210" cy="590" r="8" fill="none" stroke="#8a6a3c" strokeWidth="1.6" />
      <path d="M240 590 L300 586 M320 584 l14 -20 l14 20" fill="none" stroke="#8a6a3c" strokeWidth="1.6" />
      {/* figure tracciate nella sabbia */}
      <g fill="none" stroke="#8a6a3c" strokeWidth="2.5" opacity="0.85">
        <ellipse cx="930" cy="740" rx="110" ry="34" />
        <path d="M820 740 L875 712 L985 712 L1040 740 L985 768 L875 768 Z" />
        <path d="M930 706 V774 M820 740 H1040" strokeDasharray="6 6" />
      </g>
    </Svg>
  );
}

function AlessandriaPrimo({ id }: { id: string }) {
  return (
    <Svg>
      <path d="M0 0 H40 V900 H0 Z" fill="#e6d7b6" opacity="0.9" />
      <path d="M40 0 V900" stroke="#b8a37a" strokeWidth="4" />
      <g fill="#5f7f58" opacity="0.9">
        <path d="M1480 900 Q1500 800 1560 760 Q1540 840 1600 820 V900 Z" />
        <path d="M1420 900 Q1430 840 1470 820 Q1460 870 1500 900 Z" />
      </g>
      <Vignetta id={id} forza={0.22} />
    </Svg>
  );
}

// ---------------- Parigi, fine Settecento ----------------

function ParigiFondo({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c7d6e6" />
          <stop offset="1" stopColor="#f6e6cc" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-c)`} />
      <g fill="#c9c0b4" opacity="0.8">
        <path d="M620 520 V250 H680 V200 H720 V250 H760 V520 Z M840 520 V250 H880 V200 H920 V250 H980 V520 Z M760 520 V330 L800 290 L840 330 V520 Z" />
      </g>
      <g fill="#ddd2c2" opacity="0.7">
        <path d="M0 540 V420 H90 V380 H180 V440 H260 V400 H330 V540 Z M1200 540 V400 H1300 V360 H1420 V420 H1600 V540 Z" />
      </g>
    </Svg>
  );
}

function ParigiMedio({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-pietra`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3e9d6" />
          <stop offset="1" stopColor="#d6c7aa" />
        </linearGradient>
        <linearGradient id={`${id}-fianco`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9b894" />
          <stop offset="1" stopColor="#a8966f" />
        </linearGradient>
        <linearGradient id={`${id}-acqua`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fa1b8" />
          <stop offset="1" stopColor="#4f7590" />
        </linearGradient>
        <linearGradient id={`${id}-tetto`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f7f96" />
          <stop offset="1" stopColor="#4d5a6e" />
        </linearGradient>
      </defs>
      {/* cantiere a sinistra */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M120 640 V380 H360 V640 Z" fill={`url(#${id}-pietra)`} />
        {[420, 470, 520, 570].map((y) => (
          <path key={y} d={`M120 ${y} H360`} strokeWidth={1.2} />
        ))}
        <path d="M100 640 V300 M380 640 V300 M100 360 H380 M100 460 H380 M100 560 H380" stroke="#7a5a34" strokeWidth="7" fill="none" />
        <circle cx="440" cy="420" r="42" fill="none" stroke="#7a5a34" strokeWidth="7" />
        <path d="M440 420 L420 300 L520 260 M440 378 V462 M398 420 H482" stroke="#7a5a34" strokeWidth="5" fill="none" />
        <path d="M520 260 V520" stroke="#3b2f2a" strokeWidth="2" />
        <rect x="500" y="520" width="44" height="30" fill="#e2d4b2" />
        <rect x="180" y="600" width="80" height="40" fill="#e9dcc4" />
        <rect x="250" y="612" width="60" height="28" fill="#dccdb0" />
      </g>
      {/* scuola con frontone e colonne */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M580 600 V300 H1020 V600 Z" fill={`url(#${id}-pietra)`} />
        <path d="M560 300 L800 200 L1040 300 Z" fill="#efe3c7" />
        {[620, 700, 780, 860, 940].map((x) => (
          <rect key={x} x={x} y="320" width="36" height="250" fill="#fbf4e2" />
        ))}
        {[660, 740, 820, 900].map((x) => (
          <path key={x} d={`M${x} 360 h24 v120 h-24 Z`} fill="#ffe9b0" opacity="0.85" />
        ))}
        <path d="M560 600 H1040 V630 H560 Z" fill="#e0cfa8" />
      </g>
      {/* angolo di un palazzo: due facce, come i piani di proiezione */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M1180 640 V320 L1340 280 V640 Z" fill={`url(#${id}-pietra)`} />
        <path d="M1340 640 V280 L1520 330 V640 Z" fill={`url(#${id}-fianco)`} />
        <path d="M1180 320 L1260 230 L1340 280 Z M1340 280 L1260 230 L1450 260 L1520 330 Z" fill={`url(#${id}-tetto)`} />
        {[360, 440, 520].map((y) => (
          <g key={y}>
            <path d={`M1210 ${y + 6} h30 v50 h-30 Z M1280 ${y - 6} h30 v50 h-30 Z`} fill="#4a5f74" />
            <path d={`M1370 ${y} h30 v50 h-30 Z M1440 ${y + 14} h30 v50 h-30 Z`} fill="#3c4f62" />
          </g>
        ))}
      </g>
      {/* lungosenna */}
      <path d="M0 640 H1600 V700 H0 Z" fill="#cdbf9f" stroke="#2b1a10" strokeWidth="2.5" />
      <path d="M0 700 H1600 V790 H0 Z" fill={`url(#${id}-acqua)`} />
      {[720, 745, 770].map((y, i) => (
        <path key={y} d={`M${100 + i * 60} ${y} H${1500 - i * 50}`} stroke="#fff" strokeWidth="2" opacity={0.3 - i * 0.07} strokeDasharray="40 30" />
      ))}
      <path d="M660 742 Q800 760 940 742 L928 756 Q800 772 672 756 Z" fill="#5a3a26" stroke="#2b1a10" strokeWidth="2" />
      <path d="M0 790 H1600 V900 H0 Z" fill="#b9a988" />
      {[0, 160, 320, 480, 640, 800, 960, 1120, 1280, 1440].map((x) => (
        <path key={x} d={`M${x} 790 V900`} stroke="#9c8c6c" strokeWidth="2" />
      ))}
    </Svg>
  );
}

function ParigiPrimo({ id }: { id: string }) {
  return (
    <Svg>
      {/* lanterna a olio */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M60 900 V420" stroke="#2b2b2b" strokeWidth="10" />
        <path d="M34 420 L86 420 L78 360 L42 360 Z" fill="#ffe9a8" stroke="#2b2b2b" />
        <path d="M30 360 H90 L60 330 Z" fill="#2b2b2b" />
      </g>
      <circle cx="60" cy="392" r="40" fill="#ffd36b" opacity="0.25" />
      <Vignetta id={id} forza={0.25} />
    </Svg>
  );
}

// ---------------- Lo studio di Volta ----------------

function VoltaFondo({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-muro`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7d3ad" />
          <stop offset="1" stopColor="#c9ac7c" />
        </linearGradient>
        <linearGradient id={`${id}-cielo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b98a" />
          <stop offset="1" stopColor="#f8e2b6" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-muro)`} />
      {/* finestra sul lago di Como */}
      <g>
        <rect x="980" y="100" width="360" height="370" fill={`url(#${id}-cielo)`} />
        <path d="M980 330 L1060 250 L1130 300 L1210 210 L1340 320 V380 H980 Z" fill="#8fae8a" />
        <path d="M980 330 L1040 290 L1100 340 L1170 300 L1340 360 V380 H980 Z" fill="#6f8f72" opacity="0.8" />
        <path d="M980 380 H1340 V470 H980 Z" fill="#7fa6ae" />
        {[400, 425, 450].map((y) => (
          <path key={y} d={`M1000 ${y} H1320`} stroke="#fff" strokeWidth="2" opacity="0.3" />
        ))}
        <path d="M980 100 H1340 V470 H980 Z M1160 100 V470 M980 285 H1340" fill="none" stroke="#5a3a26" strokeWidth="10" />
        <path d="M960 470 H1360 V492 H960 Z" fill="#8a5a34" stroke="#2b1a10" strokeWidth="3" />
      </g>
      {/* libreria */}
      <g stroke="#2b1a10" strokeWidth="3">
        <rect x="60" y="80" width="240" height="420" fill="#6e4a2e" />
        {[170, 270, 370].map((y) => (
          <path key={y} d={`M60 ${y} H300`} strokeWidth="6" />
        ))}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4, 5, 6].map((k) => (
            <rect key={`${r}-${k}`} x={74 + k * 31} y={92 + r * 100} width={22 + ((k * 7) % 6)} height={70 - ((k * 13) % 14)} fill={['#a8432f', '#3f6690', '#c98d1e', '#5f7f58', '#7a5c8f'][(k + r) % 5]} strokeWidth="1.5" />
          )),
        )}
      </g>
    </Svg>
  );
}

function VoltaMedio({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-pav`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6440" />
          <stop offset="1" stopColor="#5a3e26" />
        </linearGradient>
        <linearGradient id={`${id}-zinco`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f969e" />
          <stop offset="0.5" stopColor="#dde2e6" />
          <stop offset="1" stopColor="#7c838a" />
        </linearGradient>
        <linearGradient id={`${id}-rame`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8562e" />
          <stop offset="0.5" stopColor="#f0a070" />
          <stop offset="1" stopColor="#8a3e1e" />
        </linearGradient>
        <linearGradient id={`${id}-vetro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#bcd9e4" stopOpacity="0.6" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#9fc4d4" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path d="M0 640 H1600 V900 H0 Z" fill={`url(#${id}-pav)`} />
      {[0, 200, 400, 600, 800, 1000, 1200, 1400].map((x) => (
        <path key={x} d={`M${x} 640 L${x - 120} 900`} stroke="#3b2a1a" strokeWidth="2" opacity="0.4" />
      ))}
      {/* tavolo */}
      <path d="M180 480 H920 V510 H180 Z" fill="#7a4e2c" {...ink} />
      <path d="M210 510 V700 M890 510 V700" stroke="#2b1a10" strokeWidth="16" />
      <path d="M180 480 H920" stroke="#c9945e" strokeWidth="3" />
      {/* pila di Volta: dischi di zinco e rame con panno bagnato */}
      <g>
        <path d="M410 300 V480 M486 300 V480" stroke="#e8f2f6" strokeWidth="6" opacity="0.8" />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <rect x="418" y={466 - i * 16} width="60" height="5" fill={`url(#${id}-zinco)`} stroke="#2b1a10" strokeWidth="1" />
            <rect x="418" y={471 - i * 16} width="60" height="5" fill="#e2d0a8" stroke="#2b1a10" strokeWidth="0.8" />
            <rect x="418" y={476 - i * 16} width="60" height="4" fill={`url(#${id}-rame)`} stroke="#2b1a10" strokeWidth="1" />
          </g>
        ))}
        <rect x="404" y="478" width="88" height="8" fill="#5a3a26" stroke="#2b1a10" strokeWidth="2" />
        <rect x="404" y="290" width="88" height="10" fill="#5a3a26" stroke="#2b1a10" strokeWidth="2" />
      </g>
      {/* fili di rame */}
      <path d="M448 290 C470 220 560 230 576 270 C590 300 640 300 660 350" fill="none" stroke={`url(#${id}-rame)`} strokeWidth="5" strokeLinecap="round" />
      <path d="M488 470 C560 500 640 500 672 470" fill="none" stroke={`url(#${id}-rame)`} strokeWidth="5" strokeLinecap="round" />
      {/* bottiglia di Leida */}
      <g {...ink} strokeWidth={2.5}>
        <path d="M630 480 V400 Q630 380 650 380 H694 Q714 380 714 400 V480 Z" fill={`url(#${id}-vetro)`} />
        <path d="M630 480 V430 H714 V480 Z" fill={`url(#${id}-zinco)`} />
        <path d="M672 380 V340" />
        <circle cx="672" cy="334" r="9" fill={`url(#${id}-zinco)`} />
      </g>
      {/* candelieri */}
      {[300, 820].map((x) => (
        <g key={x} {...ink} strokeWidth={2}>
          <path d={`M${x - 24} 480 Q${x} 470 ${x + 24} 480 Z`} fill="#c9952f" />
          <path d={`M${x - 4} 470 V420`} stroke="#c9952f" strokeWidth="6" />
          <rect x={x - 9} y="400" width="18" height="24" fill="#f6efe0" />
          <path d={`M${x} 398 Q${x - 7} 386 ${x} 372 Q${x + 7} 386 ${x} 398 Z`} fill="#ffcf5a" stroke="#e08a2a" strokeWidth="1.5" />
        </g>
      ))}
      {/* fogli e penna d'oca */}
      <path d="M740 470 L860 462 L866 476 L746 482 Z" fill="#fbf4e2" stroke="#2b1a10" strokeWidth="1.5" />
      <path d="M800 470 L880 410" stroke="#f6efe0" strokeWidth="5" strokeLinecap="round" />
    </Svg>
  );
}

function VoltaPrimo({ id }: { id: string }) {
  return (
    <Svg>
      <path d="M1380 900 V760 H1600 V900 Z" fill="#6e4a2e" stroke="#2b1a10" strokeWidth="4" />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={1400 + k * 50} y={710 - k * 8} width="42" height={50 + k * 8} fill={['#a8432f', '#3f6690', '#c98d1e'][k]} stroke="#2b1a10" strokeWidth="2" />
      ))}
      <Vignetta id={id} forza={0.3} />
    </Svg>
  );
}

// ---------------- Scena generica ----------------

function GenericoFondo({ id }: { id: string }) {
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e7c4" />
          <stop offset="1" stopColor="#e9b99f" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-c)`} />
      <circle cx="1260" cy="180" r="90" fill="#fff3d6" opacity="0.9" />
      <path d="M0 560 Q400 460 800 540 T1600 520 V900 H0Z" fill="#cfdcc4" />
    </Svg>
  );
}
function GenericoMedio() {
  return (
    <Svg>
      <path d="M0 660 Q500 600 1000 660 T1600 650 V900 H0Z" fill="#a9c09e" />
    </Svg>
  );
}

export interface ScenaDipinta {
  livelli: [(p: { id: string }) => ReactElement, (p: { id: string }) => ReactElement, ((p: { id: string }) => ReactElement) | null];
}

export const SCENE_DIPINTE: Record<string, ScenaDipinta> = {
  compasso: { livelli: [AlessandriaFondo, AlessandriaMedio, AlessandriaPrimo] },
  cubo: { livelli: [ParigiFondo, ParigiMedio, ParigiPrimo] },
  fulmine: { livelli: [VoltaFondo, VoltaMedio, VoltaPrimo] },
  generico: { livelli: [GenericoFondo, GenericoMedio, null] },
};
