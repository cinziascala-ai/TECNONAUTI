// Esperimento "Dalle viste al solido": si costruisce un solido a blocchetti e si vedono le tre proiezioni ortogonali.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { MATITA_2H, MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { LATO, SFIDE, linee, stesseViste, vuota, type Altezze, type Vista } from './proiezioni';

const V = T.attivita.viste;
const U = 22, K = 4; // pixel per blocchetto, altezza massima

function Tavola({ h, titolo }: { h: Altezze; titolo: string }) {
  const m = 30, g = 40;
  const pv = { x: m, y: m }, pl = { x: m + LATO * U + g, y: m }, po = { x: m, y: m + K * U + g };
  const W = m * 2 + LATO * U * 2 + g, H = m * 2 + K * U + LATO * U + g;
  const disegna = (vista: Vista, o: { x: number; y: number }) =>
    linee(h, vista).map((s, q) => {
      const tr = (u: number, v: number) => (vista === 'po' ? [o.x + u * U, o.y + v * U] : [o.x + u * U, o.y + (K - v) * U]);
      const [x1, y1] = tr(s.x1, s.y1), [x2, y2] = tr(s.x2, s.y2);
      return s.nascosto ? (
        <line key={`${vista}${q}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray="4 3" />
      ) : (
        <line key={`${vista}${q}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} strokeLinecap="round" />
      );
    });
  const lt = m + K * U + g / 2, ll = m + LATO * U + g / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-viste" role="img" aria-label={titolo}>
      <rect width={W} height={H} fill="#fffdf8" />
      {/* linea di terra e linea tra P.V. e P.L. */}
      <line x1="6" y1={lt} x2={W - 6} y2={lt} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />
      <line x1={ll} y1="6" x2={ll} y2={H - 6} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />
      <line x1={ll} y1={lt} x2={W - 6} y2={lt + (W - 6 - ll)} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} strokeDasharray="2 3" />
      <text x={m} y={m - 10} fontSize="11" fontWeight="800" fill="#5a4a36">P.V.</text>
      <text x={pl.x} y={m - 10} fontSize="11" fontWeight="800" fill="#5a4a36">P.L.</text>
      <text x={m} y={po.y - 8} fontSize="11" fontWeight="800" fill="#5a4a36">P.O.</text>
      {disegna('pv', pv)}
      {disegna('pl', pl)}
      {disegna('po', po)}
    </svg>
  );
}

function Isometrica({ h }: { h: Altezze }) {
  const A = 16;
  const ox = LATO * A + 14, oy = K * A + 14;
  const base = (i: number, j: number, k: number) => [ox + (i - j) * A, oy + (i + j) * (A / 2) - k * A];
  const cubi: [number, number, number][] = [];
  h.forEach((riga, j) => riga.forEach((n, i) => { for (let k = 0; k < n; k++) cubi.push([i, j, k]); }));
  cubi.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  const W = 2 * LATO * A + 28, H = LATO * A + K * A + 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-viste-iso" role="img" aria-label={V.isometrica}>
      {cubi.map(([i, j, k]) => {
        const [x, y] = base(i, j, k + 1);
        return (
          <g key={`${i}${j}${k}`} stroke="#5a4a36" strokeWidth="0.8" strokeLinejoin="round">
            <polygon points={`${x},${y} ${x + A},${y + A / 2} ${x},${y + A} ${x - A},${y + A / 2}`} fill="#e8d6a8" />
            <polygon points={`${x - A},${y + A / 2} ${x},${y + A} ${x},${y + 2 * A} ${x - A},${y + 1.5 * A}`} fill="#cdb27e" />
            <polygon points={`${x},${y + A} ${x + A},${y + A / 2} ${x + A},${y + 1.5 * A} ${x},${y + 2 * A}`} fill="#b39663" />
          </g>
        );
      })}
    </svg>
  );
}

export default function VisteSolido({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'viste-solido'>>) {
  const [modo, setModo] = useState<'sfide' | 'libero'>(attivita.sfide ? 'sfide' : 'libero');
  const [k, setK] = useState(0);
  const [h, setH] = useState<Altezze>(vuota);
  const [togli, setTogli] = useState(false);
  const [risolte, setRisolte] = useState<Set<string>>(new Set());
  const sfida = SFIDE[k];
  const giusto = modo === 'sfide' && stesseViste(h, sfida.altezze);
  const fatto = useRef(false);

  useEffect(() => {
    if (!giusto || risolte.has(sfida.id)) return;
    const n = new Set(risolte).add(sfida.id);
    setRisolte(n);
    if (n.size >= Math.min(3, SFIDE.length) && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giusto]);
  useEffect(() => {
    if (modo === 'libero' && !attivita.sfide && h.flat().some((n) => n > 0) && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h]);

  function tocca(i: number, j: number) {
    setH(h.map((r, jj) => r.map((n, ii) => (ii === i && jj === j ? Math.max(0, Math.min(K, n + (togli ? -1 : 1))) : n))));
  }

  return (
    <div className="viste-solido">
      {attivita.sfide && (
        <div className="gruppo-scelte" role="group" aria-label={V.modo}>
          <button type="button" className="scelta" aria-pressed={modo === 'sfide'} onClick={() => setModo('sfide')}>{V.sfide}</button>
          <button type="button" className="scelta" aria-pressed={modo === 'libero'} onClick={() => setModo('libero')}>{V.libero}</button>
        </div>
      )}
      {modo === 'sfide' && (
        <>
          <div className="gruppo-scelte" role="group" aria-label={V.sfide}>
            {SFIDE.map((s, q) => (
              <button key={s.id} type="button" className="scelta" aria-pressed={k === q} onClick={() => { setK(q); setH(vuota()); }}>
                {risolte.has(s.id) ? '✓ ' : ''}{fmt(V.sfida, { n: q + 1 })}
              </button>
            ))}
          </div>
          <p className="sfida-testo"><strong>{V.consegnaSfida}</strong></p>
        </>
      )}
      <div className="viste-banco">
        <div>
          <div className="gruppo-scelte" role="group" aria-label={V.strumento}>
            <button type="button" className="scelta" aria-pressed={!togli} onClick={() => setTogli(false)}>➕ {V.metti}</button>
            <button type="button" className="scelta" aria-pressed={togli} onClick={() => setTogli(true)}>➖ {V.togli}</button>
          </div>
          <div className="stampa-griglia" style={{ gridTemplateColumns: `repeat(${LATO}, 1fr)` }} role="grid" aria-label={V.pianta}>
            {h.map((r, j) =>
              r.map((n, i) => (
                <button key={`${i}-${j}`} type="button" className="stampa-cella" style={{ background: n ? `color-mix(in srgb, #b39663 ${20 + n * 18}%, #fff)` : undefined }} onClick={() => tocca(i, j)} aria-label={fmt(V.cella, { c: i + 1, r: j + 1, h: n })}>
                  {n || ''}
                </button>
              )),
            )}
          </div>
          <p className="tenue piccolo">{V.istruzioni}</p>
          <Isometrica h={h} />
        </div>
        <div className="viste-tavole">
          {modo === 'sfide' && (
            <figure>
              <ZoomPan>
                <Tavola h={sfida.altezze} titolo={V.daOttenere} />
              </ZoomPan>
              <figcaption className="piccolo"><strong>{V.daOttenere}</strong></figcaption>
            </figure>
          )}
          <figure>
            <ZoomPan>
              <Tavola h={h} titolo={V.tue} />
            </ZoomPan>
            <figcaption className="piccolo"><strong>{modo === 'sfide' ? V.tue : V.vistaLibera}</strong></figcaption>
          </figure>
        </div>
      </div>
      <div className="riga">
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setH(vuota())}>{V.svuota}</button>
        {lim && modo === 'sfide' && <button type="button" className="pulsante pulsante-piccolo" onClick={() => setH(sfida.altezze.map((r) => [...r]))}>{V.soluzione}</button>}
      </div>
      <p className={`esito ${giusto ? 'esito-ok' : ''}`} role="status" aria-live="polite">
        {modo === 'sfide' ? (giusto ? V.giusto : fmt(V.risolte, { n: risolte.size, tot: SFIDE.length })) : V.spiegaLibero}
      </p>
    </div>
  );
}
