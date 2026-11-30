// Copertina dipinta della home (stile da gioco): cielo, luoghi del viaggio all'orizzonte,
// macchina del tempo luminosa e avatar in primo piano.
import { useEffect, useId, useState, type ReactNode } from 'react';

function useStretto() {
  const q = '(max-width: 640px)';
  const [v, setV] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setV(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return v;
}
import type { IdStile } from '../stile/stile';

const CIELI: Record<IdStile, [string, string, string]> = {
  A: ['#f9d9a6', '#f2a877', '#b9798a'],
  B: ['#0b1426', '#22335c', '#7a3f5c'],
};

export function CopertinaGioco({ stile, avatar, titolo }: { stile: IdStile; avatar: ReactNode; titolo: ReactNode }) {
  const id = useId().replace(/:/g, '');
  const [c1, c2, c3] = CIELI[stile];
  const notte = stile === 'B';
  const stretto = useStretto();
  return (
    <div className="copertina-gioco">
      <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="copertina-gioco-sfondo">
        <defs>
          <linearGradient id={`${id}-cielo`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c1} />
            <stop offset="0.55" stopColor={c2} />
            <stop offset="1" stopColor={c3} />
          </linearGradient>
          <radialGradient id={`${id}-sole`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={notte ? '#dfe8ff' : '#fff6d8'} stopOpacity="0.95" />
            <stop offset="1" stopColor={notte ? '#9ab6ff' : '#ffd08a'} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-nucleo`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.25" stopColor={notte ? '#9fe0ff' : '#ffe9a8'} />
            <stop offset="1" stopColor={notte ? '#3a7bd5' : '#ff9a3c'} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-ottone`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f7d98b" />
            <stop offset="0.45" stopColor="#c9952f" />
            <stop offset="1" stopColor="#6e4a14" />
          </linearGradient>
          <linearGradient id={`${id}-colli`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={notte ? '#1c2440' : '#c98a78'} />
            <stop offset="1" stopColor={notte ? '#0e1322' : '#8a5a4e'} />
          </linearGradient>
          <linearGradient id={`${id}-terra`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={notte ? '#1a1e2c' : '#7d5a3c'} />
            <stop offset="1" stopColor={notte ? '#07090f' : '#3e2a1c'} />
          </linearGradient>
          <filter id={`${id}-sfoca`}>
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width="1600" height="700" fill={`url(#${id}-cielo)`} />
        {notte &&
          Array.from({ length: 70 }, (_, i) => (
            <circle key={i} cx={(i * 397) % 1600} cy={(i * 173) % 380} r={i % 7 === 0 ? 1.8 : 1} fill="#fff" opacity={0.35 + ((i * 37) % 60) / 100} />
          ))}
        <circle cx="1220" cy="170" r="150" fill={`url(#${id}-sole)`} />
        {/* luoghi del viaggio all'orizzonte, sempre più lontani */}
        <g fill={`url(#${id}-colli)`} opacity="0.55" filter={`url(#${id}-sfoca)`}>
          <path d="M0 470 Q200 410 400 450 T800 440 T1200 430 T1600 450 V700 H0 Z" />
        </g>
        <g fill={notte ? '#141a2e' : '#9a6a5a'} opacity="0.75">
          <path d="M120 470 V380 H140 V330 H152 V300 L158 285 L164 300 V330 H176 V380 H196 V470 Z" />
          <path d="M290 470 V420 Q330 360 370 420 V470 Z M322 380 H338 V350 H322 Z" />
          <path d="M1330 470 V330 H1350 V290 H1370 V250 H1384 V290 H1404 V330 H1424 V470 Z" />
          <path d="M1460 470 V420 L1490 400 L1520 420 V470 Z M1500 470 V395 L1540 370 L1580 395 V470 Z" />
        </g>
        <path d="M0 520 Q300 470 600 505 T1200 500 T1600 510 V700 H0 Z" fill={`url(#${id}-colli)`} />
        <path d="M0 590 Q400 560 800 580 T1600 575 V700 H0 Z" fill={`url(#${id}-terra)`} />
        {/* macchina del tempo */}
        <g transform={stretto ? 'translate(690 380) scale(0.78)' : 'translate(560 330)'}>
          <circle r="230" fill={`url(#${id}-nucleo)`} opacity={notte ? 0.75 : 0.55} className="pulsa-lento" />
          <g className="anello-gira" style={{ transformOrigin: '0 0' }}>
            <ellipse rx="190" ry="62" fill="none" stroke={`url(#${id}-ottone)`} strokeWidth="12" transform="rotate(-18)" />
            {Array.from({ length: 12 }, (_, i) => (
              <circle key={i} cx={190 * Math.cos((i * Math.PI) / 6)} cy={62 * Math.sin((i * Math.PI) / 6)} r="5" fill="#fff3c4" transform="rotate(-18)" />
            ))}
          </g>
          <g className="anello-gira-inverso" style={{ transformOrigin: '0 0' }}>
            <ellipse rx="150" ry="150" fill="none" stroke={`url(#${id}-ottone)`} strokeWidth="9" strokeDasharray="30 10" />
          </g>
          <circle r="118" fill={notte ? '#10213d' : '#fff7e6'} stroke={`url(#${id}-ottone)`} strokeWidth="14" />
          <circle r="96" fill="none" stroke={notte ? '#7fb8ff' : '#b5532d'} strokeWidth="2" strokeDasharray="2 10" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="0" y1="-104" x2="0" y2="-88" stroke={notte ? '#cfe2ff' : '#3b2f2a'} strokeWidth="4" transform={`rotate(${i * 30})`} />
          ))}
          <g className="lancetta-gira" style={{ transformOrigin: '0 0' }}>
            <path d="M0 0 L0 -78" stroke="#b5532d" strokeWidth="9" strokeLinecap="round" />
          </g>
          <path d="M0 0 L52 22" stroke={notte ? '#cfe2ff' : '#3b2f2a'} strokeWidth="10" strokeLinecap="round" />
          <circle r="12" fill={`url(#${id}-ottone)`} />
          <circle r="40" fill={`url(#${id}-nucleo)`} opacity="0.6" className="pulsa" />
        </g>
        <ellipse cx="560" cy="600" rx="260" ry="26" fill="#000" opacity="0.25" />
      </svg>
      <div className="copertina-gioco-avatar">{avatar}</div>
      <div className="copertina-gioco-titolo">{titolo}</div>
    </div>
  );
}
