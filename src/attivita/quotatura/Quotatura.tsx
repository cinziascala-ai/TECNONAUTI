// Gioco "Caccia all'errore": quote giuste e sbagliate su tre disegni tecnici. Trovato l'errore, la quota si corregge.
import { useEffect, useRef, useState, type ReactElement } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import { REGOLE, TAVOLE, erroriDi, quotaDaDisegnare, type IdTavola, type Quota, type QuotaLineare, type Tavola } from './tavole';

const Q = T.attivita.quotatura;
const INCHIOSTRO = '#3e4248', VERDE = '#2f7d4f', ROSSO = '#a8432f';

function Freccia({ x, y, dx, dy, colore }: { x: number; y: number; dx: number; dy: number; colore: string }) {
  // punta in (x, y), rivolta nella direzione (dx, dy)
  const l = 3.5, w = 0.9;
  const bx = x - dx * l, by = y - dy * l;
  return <path d={`M${x} ${y} L${bx - dy * w} ${by + dx * w} L${bx + dy * w} ${by - dx * w} Z`} fill={colore} />;
}

function Lineare({ q, colore }: { q: QuotaLineare; colore: string }) {
  const gap = 1.5, oltre = 2;
  const el: ReactElement[] = [];
  if (q.verso === 'o') {
    const [x1, x2] = [q.da[0], q.a[0]];
    if (!q.senzaRiferimenti)
      for (const p of [q.da, q.a]) {
        const s = q.linea > p[1] ? 1 : -1;
        el.push(<line key={`r${p[0]}-${p[1]}`} x1={p[0]} y1={p[1] + s * gap} x2={p[0]} y2={q.linea + s * oltre} />);
      }
    el.push(<line key="m" x1={x1} y1={q.linea} x2={x2} y2={q.linea} />);
    const d = Math.sign(x2 - x1);
    el.push(<Freccia key="f1" x={x1} y={q.linea} dx={-d} dy={0} colore={colore} />);
    if (q.frecce !== 1) el.push(<Freccia key="f2" x={x2} y={q.linea} dx={d} dy={0} colore={colore} />);
    el.push(
      <text key="t" x={(x1 + x2) / 2} y={q.cifra === 'sotto' ? q.linea + 5.6 : q.linea - 1.4} textAnchor="middle" fontSize="5" fill={colore} stroke="none">
        {q.testo}
      </text>,
    );
  } else {
    const [y1, y2] = [q.da[1], q.a[1]];
    if (!q.senzaRiferimenti)
      for (const p of [q.da, q.a]) {
        const s = q.linea > p[0] ? 1 : -1;
        el.push(<line key={`r${p[0]}-${p[1]}`} x1={p[0] + s * gap} y1={p[1]} x2={q.linea + s * oltre} y2={p[1]} />);
      }
    el.push(<line key="m" x1={q.linea} y1={y1} x2={q.linea} y2={y2} />);
    const d = Math.sign(y2 - y1);
    el.push(<Freccia key="f1" x={q.linea} y={y1} dx={0} dy={-d} colore={colore} />);
    if (q.frecce !== 1) el.push(<Freccia key="f2" x={q.linea} y={y2} dx={0} dy={d} colore={colore} />);
    const ym = (y1 + y2) / 2;
    const xt = q.capovolta ? q.linea + 1.4 : q.linea - 1.4;
    el.push(
      <text key="t" x={xt} y={ym} textAnchor="middle" fontSize="5" fill={colore} stroke="none" transform={`rotate(${q.capovolta ? 90 : -90} ${xt} ${ym})`}>
        {q.testo}
      </text>,
    );
  }
  return <g stroke={colore} strokeWidth="0.3">{el}</g>;
}

function Diametro({ q, colore }: { q: Extract<Quota, { tipo: 'diametro' }>; colore: string }) {
  const a = (q.angolo * Math.PI) / 180, u = [Math.cos(a), -Math.sin(a)];
  const p1 = [q.c[0] - q.r * u[0], q.c[1] - q.r * u[1]], p2 = [q.c[0] + q.r * u[0], q.c[1] + q.r * u[1]];
  const p3 = [p2[0] + 12 * u[0], p2[1] + 12 * u[1]];
  return (
    <g stroke={colore} strokeWidth="0.3">
      <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} />
      <line x1={p3[0]} y1={p3[1]} x2={p3[0] + 14} y2={p3[1]} />
      <Freccia x={p1[0]} y={p1[1]} dx={-u[0]} dy={-u[1]} colore={colore} />
      <Freccia x={p2[0]} y={p2[1]} dx={u[0]} dy={u[1]} colore={colore} />
      <text x={p3[0] + 7} y={p3[1] - 1.4} textAnchor="middle" fontSize="5" fill={colore} stroke="none">
        {q.testo}
      </text>
    </g>
  );
}

/** Rettangolo (in mm) che contiene la quota: serve per toccarla e per evidenziarla. */
function ingombro(q: Quota): [number, number, number, number] {
  if (q.tipo === 'diametro') {
    const a = (q.angolo * Math.PI) / 180, u = [Math.cos(a), -Math.sin(a)];
    const xs = [q.c[0] - q.r * u[0], q.c[0] + (q.r + 12) * u[0] + 14], ys = [q.c[1] - q.r * u[1], q.c[1] + (q.r + 12) * u[1] - 7];
    return [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2];
  }
  if (q.verso === 'o') {
    const xs = [q.da[0], q.a[0]];
    return [Math.min(...xs) - 2, q.linea - 7.5, Math.max(...xs) + 2, q.linea + (q.cifra === 'sotto' ? 7.5 : 3)];
  }
  const ys = [q.da[1], q.a[1]];
  return [q.linea - 7.5, Math.min(...ys) - 2, q.linea + 7.5, Math.max(...ys) + 2];
}

function Disegno({ t, stato, scelta, onTocca }: { t: Tavola; stato: Record<string, 'giusta' | 'errore'>; scelta: string | null; onTocca: (q: Quota) => void }) {
  const boxes = t.quote.map(ingombro);
  const xs = [...boxes.flatMap((b) => [b[0], b[2]]), ...t.assi.flat().map((p) => p[0])];
  const ys = [...boxes.flatMap((b) => [b[1], b[3]]), ...t.assi.flat().map((p) => p[1])];
  const vb = [Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) - Math.min(...xs) + 12, Math.max(...ys) - Math.min(...ys) + 12];
  return (
    <svg viewBox={vb.join(' ')} className="foglio-quote" role="img" aria-label={Q.istruzioni}>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#fffdf8" />
      <g fill="none" stroke="#3b2f2a" strokeWidth="0.7" strokeLinejoin="round">
        {t.contorni.map((d, i) => <path key={i} d={d} />)}
        {t.cerchi.map((c, i) => <circle key={i} cx={c.c[0]} cy={c.c[1]} r={c.r} />)}
      </g>
      <g stroke="#3b2f2a" strokeWidth="0.35" strokeDasharray="3 1.5">
        {t.nascoste.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}
      </g>
      <g stroke="#6b6f75" strokeWidth="0.25" strokeDasharray="8 1.5 1 1.5">
        {t.assi.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}
      </g>
      <g style={{ fontFamily: 'var(--font-testo, sans-serif)' }}>
        {t.quote.map((q, i) => {
          const s = stato[q.id];
          const d = quotaDaDisegnare(q, s === 'errore');
          const b = boxes[i];
          return (
            <g key={q.id}>
              {scelta === q.id && <rect x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} rx="1.5" fill="#ffe27a" opacity="0.45" />}
              {d ? (
                d.tipo === 'lineare' ? <Lineare q={d} colore={s === 'errore' ? VERDE : INCHIOSTRO} /> : <Diametro q={d} colore={s === 'errore' ? VERDE : INCHIOSTRO} />
              ) : (
                // quota da togliere: resta leggera e barrata
                <g opacity="0.45">
                  {q.tipo === 'lineare' ? <Lineare q={q} colore={ROSSO} /> : <Diametro q={q} colore={ROSSO} />}
                  <line x1={b[0]} y1={b[3]} x2={b[2]} y2={b[1]} stroke={ROSSO} strokeWidth="0.5" />
                </g>
              )}
              {s === 'giusta' && (
                <text x={b[2] - 1} y={b[1] + 4} fontSize="4.5" fill={VERDE} textAnchor="end">
                  ✓
                </text>
              )}
              <rect x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onTocca(q)} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function Quotatura({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'quotatura'>>) {
  const [id, setId] = useState<IdTavola>(attivita.tavole[0]);
  const [stati, setStati] = useState<Record<string, 'giusta' | 'errore'>>({});
  const [scelta, setScelta] = useState<Quota | null>(null);
  const t = TAVOLE[id];
  const trovatiIn = (x: IdTavola) => TAVOLE[x].quote.filter((q) => q.errore && stati[q.id] === 'errore').length;
  const totale = attivita.tavole.reduce((s, x) => s + erroriDi(TAVOLE[x]), 0);

  function tocca(q: Quota) {
    setScelta(q);
    setStati((s) => (s[q.id] ? s : { ...s, [q.id]: q.errore ? 'errore' : 'giusta' }));
  }

  // completata quando sono stati trovati tutti gli errori di tutte le tavole
  const fatto = useRef(false);
  const trovatiTutti = attivita.tavole.reduce((s, x) => s + trovatiIn(x), 0);
  useEffect(() => {
    if (fatto.current || trovatiTutti < totale) return;
    fatto.current = true;
    onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trovatiTutti]);

  return (
    <div className="quotatura">
      {attivita.tavole.length > 1 && (
        <div className="gruppo-scelte" role="group" aria-label={Q.scegli}>
          {attivita.tavole.map((x) => (
            <button key={x} type="button" className="scelta" aria-pressed={id === x} onClick={() => { setId(x); setScelta(null); }}>
              {trovatiIn(x) === erroriDi(TAVOLE[x]) ? '✓ ' : ''}{Q.tavole[x]}
            </button>
          ))}
        </div>
      )}
      <p className="leggibile">{Q.istruzioni}</p>
      <ZoomPan>
        <Disegno t={t} stato={stati} scelta={scelta?.id ?? null} onTocca={tocca} />
      </ZoomPan>
      <p className="tenue piccolo">{Q.scala}</p>
      <div className="esito" role="status" aria-live="polite">
        {scelta &&
          (scelta.errore ? (
            <p><strong>{Q.errore}</strong> {REGOLE[scelta.errore]}</p>
          ) : (
            <p><strong>{Q.giusta}</strong> {scelta.nota ?? ''}</p>
          ))}
      </div>
      <p>
        <strong>{fmt(Q.trovati, { n: trovatiIn(id), tot: erroriDi(t) })}</strong>
        {trovatiIn(id) === erroriDi(t) && <> {Q.tuttiTrovati}</>}
      </p>
      <details className="punti-tastiera">
        <summary>{Q.elenco}</summary>
        <div className="gruppo-scelte">
          {t.quote.map((q) => (
            <button key={q.id} type="button" className="scelta" aria-pressed={scelta?.id === q.id} onClick={() => tocca(q)}>
              {stati[q.id] === 'errore' ? '✗ ' : stati[q.id] === 'giusta' ? '✓ ' : ''}
              {fmt(Q.quota, { testo: q.testo })} ({q.dove})
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
