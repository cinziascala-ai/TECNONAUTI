// Mappa del mondo illustrata, con segnaposto delle tappe, zoom e spostamento.
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react';
import { ALTEZZA, LAGHI, LARGHEZZA, TERRE, VISTE, percorso, proietta, type Vista } from './geografia';
import { immagineComune } from '../contenuti/media';
import { config, T } from '../config';
import type { Tappa } from '../contenuti/schemi';
import { Icona } from '../componenti/Icone';
import { stileAttivo } from '../stile/stile';
import { Avatar } from '../avatar/Avatar';
import { useProfilo } from '../stato/profilo';
import { OUTFIT_PREDEFINITO } from '../contenuti/elenchi';

const TAVOLE = {
  classico: { mare1: '#e4eef1', mare2: '#c9dce3', terra: '#f3e7c9', alone: '#c9b48a', costa: '#6b5a50', reticolo: '#9fb8c2' },
  A: { mare1: '#cfe6ec', mare2: '#7fa9bb', terra: '#f0dcaa', alone: '#fff3d0', costa: '#6b4a32', reticolo: '#e9f4f6' },
  B: { mare1: '#1d4466', mare2: '#0a1726', terra: '#cdb07a', alone: '#7fd0ff', costa: '#2a1c10', reticolo: '#3c6a8f' },
};
const TAV = TAVOLE[stileAttivo ?? 'classico'];

export interface Segnaposto {
  chiave: string;
  tappa: Tappa;
  completata: boolean;
}

const COLORI_CLASSE: Record<number, string> = { 1: '#b5532d', 2: '#3f6690', 3: '#5f7f58' };
const RAPPORTO = LARGHEZZA / ALTEZZA;

function adatta(v: Vista): Vista {
  // mantiene le proporzioni del riquadro
  let { x, y, w, h } = v;
  if (w / h > RAPPORTO) {
    const nh = w / RAPPORTO;
    y -= (nh - h) / 2;
    h = nh;
  } else {
    const nw = h * RAPPORTO;
    x -= (nw - w) / 2;
    w = nw;
  }
  return limita({ x, y, w, h });
}

function limita(v: Vista): Vista {
  const w = Math.min(LARGHEZZA, Math.max(40, v.w));
  const h = w / RAPPORTO;
  const x = Math.min(LARGHEZZA - w, Math.max(0, v.x));
  const y = Math.min(ALTEZZA - h, Math.max(0, v.y));
  return { x, y, w, h };
}

const immagine = immagineComune('mappa-mondo.png');

function posizione(t: Tappa): [number, number] {
  if (immagine) {
    if (t.luogo.mappa) return [(t.luogo.mappa.x / 100) * LARGHEZZA, (t.luogo.mappa.y / 100) * ALTEZZA];
    const b = config.mappaImmagine;
    return [((t.luogo.lon - b.lonMin) / (b.lonMax - b.lonMin)) * LARGHEZZA, ((b.latMax - t.luogo.lat) / (b.latMax - b.latMin)) * ALTEZZA];
  }
  return proietta(t.luogo.lon, t.luogo.lat);
}

export function MappaMondo({ segnaposti, selezionata, onSeleziona }: { segnaposti: Segnaposto[]; selezionata?: string; onSeleziona: (chiave: string) => void }) {
  const [vista, setVista] = useState<Vista>(() => (segnaposti.length && segnaposti.every((s) => s.tappa.luogo.lon > -14 && s.tappa.luogo.lon < 42 && s.tappa.luogo.lat > 28) ? adatta(VISTE.europa) : VISTE.mondo));
  const svg = useRef<SVGSVGElement>(null);
  const [larghezzaPx, setLarghezzaPx] = useState(800);
  const puntatori = useRef(new Map<number, { x: number; y: number }>());
  const avatar = useProfilo((s) => s.avatar);
  const [camminando, setCamminando] = useState(false);
  const scelto = segnaposti.find((s) => s.chiave === selezionata);
  const posAvatar = scelto ? posizione(scelto.tappa) : null;
  useEffect(() => {
    if (!selezionata) return;
    setCamminando(true);
    const t = window.setTimeout(() => setCamminando(false), 1300);
    return () => window.clearTimeout(t);
  }, [selezionata]);
  const trascinato = useRef(false);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setLarghezzaPx(e.contentRect.width || 800));
    ro.observe(el);
    const ruota = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomIntorno(e.deltaY < 0 ? 0.8 : 1.25, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    el.addEventListener('wheel', ruota, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', ruota);
    };
  }, []);

  function zoomIntorno(fattore: number, fx = 0.5, fy = 0.5) {
    setVista((v) => {
      const w = Math.min(LARGHEZZA, Math.max(40, v.w * fattore));
      const h = w / RAPPORTO;
      return limita({ x: v.x + (v.w - w) * fx, y: v.y + (v.h - h) * fy, w, h });
    });
  }

  function giu(e: PE<SVGSVGElement>) {
    puntatori.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    trascinato.current = false;
  }
  function muovi(e: PE<SVGSVGElement>) {
    const p = puntatori.current;
    const prima = p.get(e.pointerId);
    if (!prima || !svg.current) return;
    const r = svg.current.getBoundingClientRect();
    if (p.size === 1) {
      const dx = e.clientX - prima.x, dy = e.clientY - prima.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        trascinato.current = true;
        if (!svg.current.hasPointerCapture(e.pointerId)) svg.current.setPointerCapture(e.pointerId);
      }
      setVista((v) => limita({ ...v, x: v.x - (dx * v.w) / r.width, y: v.y - (dy * v.h) / r.height }));
    } else if (p.size === 2) {
      const [a, b] = [...p.values()];
      const altro = [...p.entries()].find(([id]) => id !== e.pointerId)![1];
      const primaDist = Math.hypot(a.x - b.x, a.y - b.y);
      const oraDist = Math.hypot(e.clientX - altro.x, e.clientY - altro.y);
      if (primaDist > 0) zoomIntorno(primaDist / oraDist, ((e.clientX + altro.x) / 2 - r.left) / r.width, ((e.clientY + altro.y) / 2 - r.top) / r.height);
      trascinato.current = true;
    }
    p.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  function su(e: PE<SVGSVGElement>) {
    puntatori.current.delete(e.pointerId);
  }

  const terre = useMemo(() => TERRE.map(percorso), []);
  const laghi = useMemo(() => LAGHI.map(percorso), []);
  const unita = vista.w / Math.max(larghezzaPx, 1); // unità SVG per pixel
  const raggio = 13 * unita;
  const mostraNomi = vista.w < 420;

  return (
    <div className="mappa">
      <div className="mappa-controlli" role="toolbar" aria-label={T.mappa.titolo}>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setVista(VISTE.mondo)}>{T.mappa.mondo}</button>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setVista(adatta(VISTE.europa))}>{T.mappa.europa}</button>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setVista(adatta(VISTE.italia))}>{T.mappa.italia}</button>
        <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label={T.mappa.zoomPiu} onClick={() => zoomIntorno(0.7)}><Icona nome="piu" /></button>
        <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label={T.mappa.zoomMeno} onClick={() => zoomIntorno(1.4)}><Icona nome="meno" /></button>
      </div>
      <svg
        ref={svg}
        className="mappa-svg"
        viewBox={`${vista.x} ${vista.y} ${vista.w} ${vista.h}`}
        role="group"
        aria-label={T.mappa.titolo}
        onPointerDown={giu}
        onPointerMove={muovi}
        onPointerUp={su}
        onPointerCancel={su}
      >
        <defs>
          <filter id="mappa-acquerello" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="2.5" />
          </filter>
          <radialGradient id="mare" cx="50%" cy="45%" r="75%">
            <stop offset="0" stopColor={TAV.mare1} />
            <stop offset="1" stopColor={TAV.mare2} />
          </radialGradient>
          <linearGradient id="terra-luce" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor={TAV.terra} />
            <stop offset="1" stopColor={stileAttivo === 'B' ? '#8a7048' : stileAttivo ? '#d6b77c' : TAV.terra} />
          </linearGradient>
          <filter id="terra-rilievo" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow dx={1.5 * unita} dy={2.5 * unita} stdDeviation={2.5 * unita} floodColor="#000" floodOpacity={stileAttivo === 'B' ? 0.6 : 0.3} />
          </filter>
          <radialGradient id="mappa-vignetta" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity={stileAttivo === 'B' ? 0.55 : stileAttivo ? 0.18 : 0} />
          </radialGradient>
        </defs>
        <rect width={LARGHEZZA} height={ALTEZZA} fill="url(#mare)" />
        {immagine ? (
          <image href={immagine.src} x="0" y="0" width={LARGHEZZA} height={ALTEZZA} preserveAspectRatio="none" />
        ) : (
          <g>
            <g stroke={TAV.reticolo} strokeWidth={0.6 * unita} opacity="0.6">
              {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((lon) => {
                const [x] = proietta(lon, 0);
                return <line key={lon} x1={x} y1={0} x2={x} y2={ALTEZZA} strokeDasharray={`${3 * unita} ${5 * unita}`} />;
              })}
              {[-40, -20, 0, 20, 40, 60].map((lat) => {
                const [, y] = proietta(0, lat);
                return <line key={lat} x1={0} y1={y} x2={LARGHEZZA} y2={y} strokeDasharray={`${3 * unita} ${5 * unita}`} />;
              })}
            </g>
            <g filter="url(#mappa-acquerello)">
              {terre.map((d, i) => (
                <path key={i} d={d} fill={TAV.alone} stroke={TAV.alone} strokeWidth={(stileAttivo ? 7 : 5) * unita} strokeLinejoin="round" opacity={stileAttivo === 'B' ? 0.35 : 0.55} />
              ))}
            </g>
            <g filter={stileAttivo ? 'url(#terra-rilievo)' : undefined}>
              {terre.map((d, i) => (
                <path key={i} d={d} fill={stileAttivo ? 'url(#terra-luce)' : TAV.terra} stroke={TAV.costa} strokeWidth={1 * unita} strokeLinejoin="round" />
              ))}
            </g>
            {laghi.map((d, i) => (
              <path key={i} d={d} fill={stileAttivo ? TAV.mare1 : "#cfe0e6"} stroke="#6b5a50" strokeWidth={0.8 * unita} />
            ))}
            {/* rosa dei venti */}
            <g transform={`translate(${proietta(-35, -40).join(' ')})`} stroke="#6b5a50" strokeWidth="0.8" fill="#fbf7ef" opacity="0.85">
              <circle r="16" fill="none" />
              <path d="M0 -22 L4 0 L0 22 L-4 0 Z" />
              <path d="M-22 0 L0 4 L22 0 L0 -4 Z" fill="#e9b99f" />
              <text y="-25" textAnchor="middle" fontSize="8" fill="#6b5a50" stroke="none" fontFamily="var(--font-titoli)">N</text>
            </g>
          </g>
        )}
        {stileAttivo && <rect x={vista.x} y={vista.y} width={vista.w} height={vista.h} fill="url(#mappa-vignetta)" pointerEvents="none" />}
        {segnaposti.map(({ chiave, tappa, completata }) => {
          const [x, y] = posizione(tappa);
          const attiva = chiave === selezionata;
          const colore = COLORI_CLASSE[tappa.classe];
          return (
            <g
              key={chiave}
              className="segnaposto-mappa"
              transform={`translate(${x} ${y})`}
              role="button"
              tabIndex={0}
              aria-label={`${tappa.titolo}, ${tappa.luogo.nome}, ${tappa.epoca.etichetta}`}
              aria-pressed={attiva}
              onClick={() => !trascinato.current && onSeleziona(chiave)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSeleziona(chiave);
                }
              }}
            >
              <circle cy={-raggio * 1.4} r={Math.max(raggio * 1.8, 24 * unita)} fill="transparent" />
              {stileAttivo && <circle cy={-raggio * 2} r={raggio * 1.6} fill={colore} opacity={attiva ? 0.45 : 0.22} className="alone-segnaposto" />}
              {stileAttivo && <ellipse cx={0} cy={0} rx={raggio * 0.7} ry={raggio * 0.25} fill="#000" opacity="0.35" />}
              <path
                d={`M0 0 C ${-raggio * 0.4} ${-raggio * 0.9} ${-raggio} ${-raggio * 1.3} ${-raggio} ${-raggio * 2} A ${raggio} ${raggio} 0 1 1 ${raggio} ${-raggio * 2} C ${raggio} ${-raggio * 1.3} ${raggio * 0.4} ${-raggio * 0.9} 0 0 Z`}
                fill={colore}
                stroke={attiva ? '#3b2f2a' : '#fbf7ef'}
                strokeWidth={(attiva ? 3 : 2) * unita}
              />
              <circle cy={-raggio * 2} r={raggio * 0.45} fill={completata ? '#f2d9a2' : '#fbf7ef'} />
              {completata && <path d={`M${-raggio * 0.25} ${-raggio * 2} l${raggio * 0.18} ${raggio * 0.2} l${raggio * 0.35} ${-raggio * 0.4}`} stroke="#3b2f2a" strokeWidth={1.6 * unita} fill="none" />}
              {(mostraNomi || attiva) && (
                <text y={-raggio * 3.3} textAnchor="middle" fontSize={12 * unita} fontWeight="800" fill="#3b2f2a" stroke="#fbf7ef" strokeWidth={3 * unita} paintOrder="stroke" style={{ fontFamily: 'var(--font-testo)' }}>
                  {tappa.luogo.nome}
                </text>
              )}
            </g>
          );
        })}
        {posAvatar && (
          <g className="avatar-mappa" style={{ transform: `translate(${posAvatar[0] + raggio * 1.4}px, ${posAvatar[1] - raggio * 4.6}px)` }} pointerEvents="none">
            <svg width={raggio * 1.6} height={raggio * 5} overflow="visible">
              <Avatar avatar={avatar} outfit={OUTFIT_PREDEFINITO} azione={camminando ? 'cammina' : undefined} />
            </svg>
          </g>
        )}
      </svg>
    </div>
  );
}
