// Esperimento "Il banco dei ponti": scegli una struttura, sposta il carico e guarda quali parti sono compresse e quali tese.
import { useEffect, useMemo, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import {
  CARICO_MASSIMO,
  LUCE,
  STRUTTURE,
  frecciaTrave,
  momentoTrave,
  risolvi,
  riferimenti,
  statoRuolo,
  type IdStruttura,
  type Ruolo,
  type Struttura,
} from './strutture';

const S = T.attivita.ponte;
const K = 40; // pixel per metro di disegno
const BLU = [47, 109, 179], ROSSO = [192, 57, 43], GRIGIO = [160, 165, 171];

/** Colore dell'asta: dal grigio (scarica) al blu (compressa) o al rosso (tesa). */
function colore(n: number, rif: number) {
  const t = Math.min(1, Math.abs(n) / rif);
  if (t < 0.03) return `rgb(${GRIGIO.join(',')})`;
  const c = n < 0 ? BLU : ROSSO, k = 0.35 + 0.65 * Math.sqrt(t);
  return `rgb(${c.map((v, i) => Math.round(GRIGIO[i] + (v - GRIGIO[i]) * k)).join(',')})`;
}

const SPESSORE: Record<Ruolo, number> = {
  'corrente-superiore': 5, 'corrente-inferiore': 5, montante: 3.5, diagonale: 3.5, arco: 7, impalcato: 4, cavo: 2.6, pendino: 1.8, torre: 7, strallo: 2,
};

const px = (x: number, y: number) => [x * K, -y * K] as const;

function Ambiente({ acqua, alto, spalla = 0 }: { acqua: number; alto: number; spalla?: number }) {
  const [, ya] = px(0, acqua);
  const [, yb] = px(0, acqua - 1.2);
  const [xs] = px(-2.4, 0), [xd] = px(LUCE + 2.4, 0);
  const [, yTop] = px(0, alto);
  return (
    <g aria-hidden="true">
      <rect x={xs} y={yTop} width={xd - xs} height={yb - yTop} fill="#fdf9f0" />
      <rect x={xs} y={ya} width={xd - xs} height={yb - ya} fill="#a9cbe0" opacity="0.7" />
      <path d={`M${xs} ${ya + 6} q 20 -6 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`} fill="none" stroke="#7fa9c4" strokeWidth="1.5" />
      {/* spalle di pietra: la strada continua sulla terraferma */}
      {[[-2.4, 0], [LUCE, LUCE + 2.4]].map(([a, b], i) => {
        const [x1, y1] = px(a, spalla), [x2, y2] = px(b, acqua - 1.2);
        return <rect key={i} x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="#c9b79a" stroke="#8a7656" strokeWidth="1.5" />;
      })}
    </g>
  );
}

function Vincolo({ x, y, tipo }: { x: number; y: number; tipo: 'cerniera' | 'carrello' }) {
  const [X, Y] = px(x, y);
  return (
    <g aria-hidden="true" stroke="#3b2f2a" strokeWidth="1.5" fill="#fffdf8">
      <path d={`M${X} ${Y} l-9 15 h18 z`} />
      {tipo === 'carrello' && (
        <>
          <circle cx={X - 5} cy={Y + 19} r="3.5" />
          <circle cx={X + 5} cy={Y + 19} r="3.5" />
        </>
      )}
    </g>
  );
}

function Carico({ x, y, P }: { x: number; y: number; P: number }) {
  if (P <= 0) return null;
  const [X, Y] = px(x, y);
  const h = 14 + P * 5;
  return (
    <g aria-hidden="true">
      <rect x={X - 22} y={Y - h - 18} width="44" height={h} rx="4" fill="#c98d1e" stroke="#3b2f2a" strokeWidth="1.5" />
      <text x={X} y={Y - h / 2 - 13} textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b2f2a">{P * 10} t</text>
      <path d={`M${X} ${Y - 17} V${Y - 3} M${X - 5} ${Y - 9} L${X} ${Y - 3} L${X + 5} ${Y - 9}`} stroke="#3b2f2a" strokeWidth="2.2" fill="none" />
    </g>
  );
}

function Travatura({ s, nome, xCarico, P, deforma, scelta, onScegli }: { s: Struttura; nome: string; xCarico: number; P: number; deforma: boolean; scelta: number | null; onScegli: (i: number) => void }) {
  const rif = useMemo(() => riferimenti(s), [s]);
  const r = risolvi(s, xCarico, P);
  const f = deforma ? 0.8 / rif.spost : 0;
  const pos = s.nodi.map((n, i) => px(n.x + r.spostamenti[i][0] * f, n.y + r.spostamenti[i][1] * f));
  const ys = s.nodi.map((n) => n.y);
  const acqua = Math.min(Math.min(...ys) - 0.5, -2.6);
  // le spalle arrivano sotto gli appoggi dell'impalcato
  const appoggi = s.nodi.filter((n, i) => n.vincolo && n.y >= -2 && !(s.ancoraggi ?? []).includes(i) && !(s.pile ?? []).includes(i));
  const spalla = appoggi.length ? Math.min(...appoggi.map((n) => n.y)) - 0.5 : 0;
  // dove passa il carico, sull'impalcato deformato
  const xs = s.impalcato.map((n) => s.nodi[n].x);
  let k = xs.findIndex((_, i) => i < xs.length - 1 && xCarico <= xs[i + 1] + 1e-9);
  if (k < 0) k = xs.length - 2;
  const t = (xCarico - xs[k]) / (xs[k + 1] - xs[k]);
  const pa = pos[s.impalcato[k]], pb = pos[s.impalcato[k + 1]];
  const caricoY = -(pa[1] + (pb[1] - pa[1]) * t) / K;
  const [vx0, vy0] = px(-2.4, Math.max(...ys) + 2.2), [vx1, vy1] = px(LUCE + 2.4, acqua - 1.2);
  return (
    <svg viewBox={`${vx0} ${vy0} ${vx1 - vx0} ${vy1 - vy0}`} className="foglio-ponte" role="img" aria-label={fmt(S.titoloDisegno, { nome })}>
      <Ambiente acqua={acqua} alto={Math.max(...ys) + 2.2} spalla={spalla} />
      {(s.pile ?? []).map((n) => {
        const [x1, y1] = px(s.nodi[n].x - 0.35, s.nodi[n].y), [x2, y2] = px(s.nodi[n].x + 0.35, acqua - 1.2);
        return <rect key={`p${n}`} x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="#c9c3b8" stroke="#7d756b" strokeWidth="1.5" />;
      })}
      {s.nodi.map((n, i) =>
        n.vincolo && n.y < -2 ? (
          <rect key={`b${i}`} x={px(n.x - 0.7, 0)[0]} y={px(0, n.y - 0.4)[1]} width={1.4 * K} height={(n.y - 0.4 - (acqua - 1.2)) * K} fill="#c9c3b8" stroke="#7d756b" strokeWidth="1.5" />
        ) : null,
      )}
      {(s.ancoraggi ?? []).map((n) => {
        const [x, y] = px(s.nodi[n].x, s.nodi[n].y);
        return <rect key={`a${n}`} x={x - 18} y={y - 10} width="36" height="26" fill="#9a8f80" stroke="#5a5046" strokeWidth="1.5" />;
      })}
      <g strokeLinecap="round">
        {s.aste.map((a, i) => (
          <line key={i} x1={pos[a.a][0]} y1={pos[a.a][1]} x2={pos[a.b][0]} y2={pos[a.b][1]} stroke={colore(r.sforzi[i], rif.sforzo)} strokeWidth={SPESSORE[a.ruolo] + (scelta === i ? 3 : 0)} />
        ))}
        {/* strisce invisibili più larghe: rendono facile toccare le aste */}
        {s.aste.map((a, i) => (
          <line key={`t${i}`} x1={pos[a.a][0]} y1={pos[a.a][1]} x2={pos[a.b][0]} y2={pos[a.b][1]} stroke="transparent" strokeWidth="16" style={{ cursor: 'pointer' }} onClick={() => onScegli(i)} />
        ))}
      </g>
      {s.nodi.map((n, i) => (n.vincolo && n.y >= -2 && !(s.ancoraggi ?? []).includes(i) ? <Vincolo key={`v${i}`} x={pos[i][0] / K} y={-pos[i][1] / K} tipo={n.vincolo} /> : null))}
      {s.nodi.map((_, i) => <circle key={`n${i}`} cx={pos[i][0]} cy={pos[i][1]} r="2.6" fill="#3b2f2a" />)}
      <Carico x={xCarico} y={caricoY + 0.15} P={P} />
    </svg>
  );
}

function Trave({ xCarico, P, deforma }: { xCarico: number; P: number; deforma: boolean }) {
  const rif = useMemo(() => {
    let m = 0, v = 0;
    for (let k = 0; k <= 24; k++) {
      const a = (LUCE * k) / 24;
      for (let j = 0; j <= 48; j++) {
        const x = (LUCE * j) / 48;
        m = Math.max(m, Math.abs(momentoTrave(x, a, CARICO_MASSIMO)));
        v = Math.max(v, frecciaTrave(x, a, CARICO_MASSIMO));
      }
    }
    return { m, v };
  }, []);
  const f = deforma ? 0.8 / rif.v : 0;
  const h = 0.36;
  const n = 48;
  const punti = Array.from({ length: n + 1 }, (_, j) => (LUCE * j) / n);
  const y = (x: number) => -frecciaTrave(x, xCarico, P) * f;
  const pezzi = punti.slice(0, -1).map((x0, j) => {
    const x1 = punti[j + 1], m = momentoTrave((x0 + x1) / 2, xCarico, P);
    const sopra = [px(x0, y(x0) + h), px(x1, y(x1) + h), px(x1, y(x1)), px(x0, y(x0))];
    const sotto = [px(x0, y(x0)), px(x1, y(x1)), px(x1, y(x1) - h), px(x0, y(x0) - h)];
    return { sopra, sotto, m };
  });
  const poli = (p: readonly (readonly [number, number])[]) => p.map((q) => q.join(',')).join(' ');
  const acqua = -2.6;
  const [vx0, vy0] = px(-2.4, 3), [vx1, vy1] = px(LUCE + 2.4, acqua - 1.2);
  return (
    <svg viewBox={`${vx0} ${vy0} ${vx1 - vx0} ${vy1 - vy0}`} className="foglio-ponte" role="img" aria-label={S.nomi.trave}>
      <Ambiente acqua={acqua} alto={3} spalla={-h - 0.5} />
      {pezzi.map((q, j) => (
        <g key={j}>
          <polygon points={poli(q.sopra)} fill={colore(-q.m, rif.m)} stroke={colore(-q.m, rif.m)} strokeWidth="0.6" />
          <polygon points={poli(q.sotto)} fill={colore(q.m, rif.m)} stroke={colore(q.m, rif.m)} strokeWidth="0.6" />
        </g>
      ))}
      <polyline points={poli(punti.map((x) => px(x, y(x) + h)))} fill="none" stroke="#3b2f2a" strokeWidth="1.5" />
      <polyline points={poli(punti.map((x) => px(x, y(x) - h)))} fill="none" stroke="#3b2f2a" strokeWidth="1.5" />
      <polyline points={poli(punti.map((x) => px(x, y(x))))} fill="none" stroke="#3b2f2a" strokeWidth="1" strokeDasharray="10 4 2 4" />
      <Vincolo x={0} y={-h} tipo="cerniera" />
      <Vincolo x={LUCE} y={-h} tipo="carrello" />
      <Carico x={xCarico} y={y(xCarico) + h} P={P} />
    </svg>
  );
}

export default function BancoPonti({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'ponte'>>) {
  const [id, setId] = useState<IdStruttura>(attivita.strutture[0]);
  const [posizione, setPosizione] = useState(50);
  const [peso, setPeso] = useState(2);
  const [deforma, setDeforma] = useState(true);
  const [scelta, setScelta] = useState<number | null>(null);
  const [provati, setProvati] = useState<Set<IdStruttura>>(new Set());
  const minimo = Math.min(3, attivita.strutture.length);
  const s = useMemo(() => (id === 'trave' ? null : STRUTTURE[id]()), [id]);
  const xCarico = (LUCE * posizione) / 100;
  const P = (peso / 4) * CARICO_MASSIMO;

  // un ponte conta come provato quando si sposta il carico
  const [mosso, setMosso] = useState(false);
  useEffect(() => {
    if (!mosso || provati.has(id)) return;
    const nuovi = new Set(provati).add(id);
    setProvati(nuovi);
    if (nuovi.size === minimo) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mosso, id]);

  const risultato = s ? risolvi(s, xCarico, P) : null;
  const rif = useMemo(() => (s ? riferimenti(s) : null), [s]);
  const ruoli = s && risultato && rif ? [...new Set(s.aste.map((a) => a.ruolo))].map((ruolo) => ({ ruolo, stato: statoRuolo(s.aste.map((a, i) => (a.ruolo === ruolo ? risultato.sforzi[i] : 0)), rif.sforzo * 0.03) })) : [];
  const astaScelta = s && risultato && rif && scelta !== null && s.aste[scelta] ? { ruolo: s.aste[scelta].ruolo, stato: statoRuolo([risultato.sforzi[scelta]], rif.sforzo * 0.03) } : null;

  return (
    <div className="banco-ponti">
      {attivita.strutture.length > 1 && (
        <div className="gruppo-scelte" role="group" aria-label={S.scegli}>
          {attivita.strutture.map((x) => (
            <button key={x} type="button" className="scelta" aria-pressed={id === x} onClick={() => { setId(x); setScelta(null); setMosso(false); }}>
              {provati.has(x) ? '✓ ' : ''}{S.nomi[x]}
            </button>
          ))}
        </div>
      )}
      <div className="riga">
        <label className="campo campo-riga piccolo">
          {S.posizione}
          <input type="range" min={0} max={100} value={posizione} onChange={(e) => { setPosizione(Number(e.target.value)); setMosso(true); }} />
        </label>
        <label className="campo campo-riga piccolo">
          {fmt(S.peso, { t: peso * 10 })}
          <input type="range" min={0} max={4} step={1} value={peso} onChange={(e) => { setPeso(Number(e.target.value)); setMosso(true); }} />
        </label>
        <label className="campo-riga piccolo">
          <input type="checkbox" checked={deforma} onChange={(e) => setDeforma(e.target.checked)} /> {S.deformazione}
        </label>
      </div>
      <p className="leggibile">{S.spiega[id]}</p>
      <ZoomPan>
        {s ? <Travatura s={s} nome={S.nomi[id]} xCarico={xCarico} P={P} deforma={deforma} scelta={scelta} onScegli={setScelta} /> : <Trave xCarico={xCarico} P={P} deforma={deforma} />}
      </ZoomPan>
      <div className="ponte-legenda piccolo" aria-label={S.legenda}>
        <span><i style={{ background: `rgb(${BLU.join(',')})` }} /> {S.compressione}</span>
        <span><i style={{ background: `rgb(${ROSSO.join(',')})` }} /> {S.trazione}</span>
        <span><i style={{ background: `rgb(${GRIGIO.join(',')})` }} /> {S.scarico}</span>
        {s && <span className="tenue">{S.tocca}</span>}
      </div>
      <div aria-live="polite">
        {astaScelta && <p className="esito"><strong>{fmt(S.asta, { ruolo: S.ruoli[astaScelta.ruolo], stato: S.stati[astaScelta.stato] })}</strong></p>}
      </div>
      <details className="ponte-riepilogo">
        <summary>{S.riepilogo}</summary>
        <ul>
          {s ? (
            ruoli.map((q) => (
              <li key={q.ruolo}>
                {S.ruoli[q.ruolo]}: {S.stati[q.stato]}
              </li>
            ))
          ) : (
            <>
              <li>{S.fibreSopra}: {S.stati.compresso}</li>
              <li>{S.fibreSotto}: {S.stati.teso}</li>
            </>
          )}
        </ul>
      </details>
      <p className="tenue piccolo">{fmt(S.provati, { n: provati.size, tot: attivita.strutture.length, min: minimo })}</p>
    </div>
  );
}
