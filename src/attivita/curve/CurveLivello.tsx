// Attività "Curve di livello": leggere una carta con le isoipse, trovare la cima, confrontare i sentieri e costruire il profilo.
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { ALTA, DIRETTRICE, KM, LARGA, SENTIERI, cime, distanzaDaSegmento, isoipse, pendenza, profilo, quota, type P } from './terreno';

const K = T.attivita.curve;
const S = 400; // pixel per unità carta
const COLORE_SENTIERO = { rosso: '#c8302a', blu: '#2c6e9b' } as const;
type Fase = 'cima' | 'sentiero' | 'sezione';

function Carta({ a, b, segno, onTocca }: { a: P | null; b: P | null; segno: P | null; onTocca: (p: P) => void }) {
  const linee = useMemo(() => isoipse(), []);
  const W = LARGA * S, H = ALTA * S;
  const tocca = (e: PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    if (q.x < 0 || q.y < 0 || q.x > W || q.y > H) return;
    onTocca([q.x / S, q.y / S]);
  };
  return (
    <svg viewBox={`0 0 ${W} ${H + 30}`} className="foglio-curve" role="img" aria-label={K.cartaDescrizione} onPointerDown={tocca}>
      <rect width={W} height={H} fill="#f6f1df" />
      {linee.map(({ livello, segmenti }) => {
        const dir = livello % DIRETTRICE === 0;
        return (
          <g key={livello} stroke="#9a6a3a" strokeWidth={dir ? 2.2 : 0.9} fill="none">
            {segmenti.map(([p, q], i) => <line key={i} x1={p[0] * S} y1={p[1] * S} x2={q[0] * S} y2={q[1] * S} />)}
            {dir && segmenti.length > 0 && (() => {
              const [p] = segmenti[Math.floor(segmenti.length / 3)];
              return <text x={p[0] * S} y={p[1] * S} fontSize="13" fontWeight="700" fill="#7a4a1a" stroke="#f6f1df" strokeWidth="3" paintOrder="stroke" textAnchor="middle">{livello}</text>;
            })()}
          </g>
        );
      })}
      {SENTIERI.map((s) => <polyline key={s.id} points={s.punti.map(([x, y]) => `${x * S},${y * S}`).join(' ')} fill="none" stroke={COLORE_SENTIERO[s.id]} strokeWidth="3" strokeDasharray="8 5" />)}
      {a && <circle cx={a[0] * S} cy={a[1] * S} r="7" fill="#3b2f2a" />}
      {a && <text x={a[0] * S + 10} y={a[1] * S - 8} fontSize="16" fontWeight="800" fill="#3b2f2a">A</text>}
      {b && <circle cx={b[0] * S} cy={b[1] * S} r="7" fill="#3b2f2a" />}
      {b && <text x={b[0] * S + 10} y={b[1] * S - 8} fontSize="16" fontWeight="800" fill="#3b2f2a">B</text>}
      {a && b && <line x1={a[0] * S} y1={a[1] * S} x2={b[0] * S} y2={b[1] * S} stroke="#3b2f2a" strokeWidth="2.5" />}
      {segno && <text x={segno[0] * S} y={segno[1] * S + 6} fontSize="20" textAnchor="middle">📍</text>}
      <g transform={`translate(10 ${H + 18})`}>
        <rect width={S / KM} height="6" fill="#3b2f2a" />
        <text x={S / KM + 6} y="7" fontSize="12" fill="#3b2f2a">{K.scalaGrafica}</text>
      </g>
    </svg>
  );
}

function Profilo({ a, b }: { a: P; b: P }) {
  const pr = profilo(a, b);
  const W = 520, H = 220, M = 40;
  const dmax = pr[pr.length - 1].d * KM || 1;
  const hmin = 0, hmax = 900;
  const x = (d: number) => M + ((d * KM) / dmax) * (W - 2 * M);
  const y = (h: number) => H - M - ((h - hmin) / (hmax - hmin)) * (H - 2 * M);
  const punti = pr.map((p) => `${x(p.d)},${y(p.h)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-curve" role="img" aria-label={fmt(K.profiloDescrizione, { l: (dmax).toLocaleString('it-IT', { maximumFractionDigits: 1 }) })}>
      <rect width={W} height={H} fill="#fffdf8" />
      {[0, 250, 500, 750].map((h) => (
        <g key={h}>
          <line x1={M} y1={y(h)} x2={W - M} y2={y(h)} stroke="#d9c7a7" strokeDasharray="3 3" />
          <text x={M - 5} y={y(h) + 4} fontSize="10" textAnchor="end" fill="#3b2f2a">{h}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${punti} ${x(pr[pr.length - 1].d)},${y(0)}`} fill="#c9b27a" opacity="0.5" />
      <polyline points={punti} fill="none" stroke="#7a4a1a" strokeWidth="2.5" />
      <line x1={M} y1={y(0)} x2={W - M} y2={y(0)} stroke="#3b2f2a" />
      <text x={M} y={H - M + 16} fontSize="12" fontWeight="700">A</text>
      <text x={W - M} y={H - M + 16} fontSize="12" fontWeight="700" textAnchor="end">B</text>
      <text x={W / 2} y={H - 6} fontSize="11" textAnchor="middle" fill="#3b2f2a">{fmt(K.asseDistanza, { l: dmax.toLocaleString('it-IT', { maximumFractionDigits: 1 }) })}</text>
      <text x="12" y={H / 2} fontSize="11" textAnchor="middle" fill="#3b2f2a" transform={`rotate(-90 12 ${H / 2})`}>{K.asseQuota}</text>
    </svg>
  );
}

export default function CurveLivello({ onCompletata }: PropsAttivita<AttivitaDi<'curve-livello'>>) {
  const [fase, setFase] = useState<Fase>('cima');
  const [fatte, setFatte] = useState<Set<Fase>>(new Set());
  const [segno, setSegno] = useState<P | null>(null);
  const [a, setA] = useState<P | null>(null);
  const [b, setB] = useState<P | null>(null);
  const [msg, setMsg] = useState('');
  const fatto = useRef(false);
  const [alta, bassa] = useMemo(() => cime(), []);
  const piuRipido = pendenza(SENTIERI[0].punti) > pendenza(SENTIERI[1].punti) ? 'rosso' : 'blu';

  const riesci = (f: Fase, testo: string) => {
    setMsg(testo);
    reagisci('gioia', 1200);
    setFatte((s) => {
      const n = new Set(s).add(f);
      if (n.size === 3 && !fatto.current) {
        fatto.current = true;
        onCompletata();
      }
      return n;
    });
  };
  const tocca = (p: P) => {
    if (fase === 'cima') {
      setSegno(p);
      const h = Math.round(quota(...p));
      if (Math.hypot(p[0] - alta.x, p[1] - alta.y) < 0.05) riesci('cima', fmt(K.cimaGiusta, { h: Math.round(alta.h) }));
      else if (Math.hypot(p[0] - bassa.x, p[1] - bassa.y) < 0.05) setMsg(fmt(K.cimaBassa, { h: Math.round(bassa.h) }));
      else setMsg(fmt(K.cimaNo, { h }));
    } else if (fase === 'sezione') {
      if (!a || b) { setA(p); setB(null); setMsg(K.toccaB); return; }
      setB(p);
      const passa = (c: { x: number; y: number }) => distanzaDaSegmento([c.x, c.y], a, p) < 0.04;
      if (passa(alta) && passa(bassa)) riesci('sezione', K.sezioneGiusta);
      else setMsg(K.sezioneNo);
    }
  };
  const sentiero = (id: 'rosso' | 'blu') => {
    const pr = SENTIERI.map((s) => Math.round(pendenza(s.punti)));
    if (id === piuRipido) riesci('sentiero', fmt(K.sentieroGiusto, { r: pr[0], b: pr[1] }));
    else setMsg(K.sentieroNo);
  };
  const cambiaFase = (f: Fase) => { setFase(f); setMsg(''); setSegno(null); };

  return (
    <div className="curve">
      <div className="gruppo-scelte" role="group" aria-label={K.sfide}>
        {(['cima', 'sentiero', 'sezione'] as Fase[]).map((f, i) => (
          <button key={f} type="button" className="scelta" aria-pressed={fase === f} onClick={() => cambiaFase(f)}>{fatte.has(f) ? '✓ ' : ''}{fmt(K.sfida, { n: i + 1 })}</button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{K.consegne[fase]}</strong></p>
      {fase === 'sentiero' && (
        <div className="riga">
          <button type="button" className="pulsante" onClick={() => sentiero('rosso')}>{K.sentieroRosso}</button>
          <button type="button" className="pulsante" onClick={() => sentiero('blu')}>{K.sentieroBlu}</button>
        </div>
      )}
      <ZoomPan>
        <Carta a={a} b={b} segno={fase === 'cima' ? segno : null} onTocca={tocca} />
      </ZoomPan>
      <p className={`esito ${fatte.has(fase) ? 'esito-ok' : ''}`} role="status" aria-live="polite">{msg}</p>
      {a && b && (
        <>
          <h4>{K.profiloTitolo}</h4>
          <Profilo a={a} b={b} />
          <p className="tenue piccolo">{K.profiloSpiega}</p>
        </>
      )}
      <p className="tenue piccolo">{fmt(K.legenda, { e: 50, d: DIRETTRICE })}</p>
    </div>
  );
}
