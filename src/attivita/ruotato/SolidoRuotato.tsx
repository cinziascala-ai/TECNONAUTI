// Esperimento "Ruota il solido": proiezioni ortogonali di un solido ruotato e inclinato, con le sfide da riprodurre.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { SOLIDI_DISPONIBILI } from '../solido/solidi';
import { MATITA_2H, MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { SFIDE, vista, type Vista } from './viste';

const Rr = T.attivita.ruotato;
const U = 34, B = 3.8; // pixel per unità, lato del riquadro di ogni vista

function Tavola({ solido, rotazione, inclinazione, titolo }: { solido: IdSolido; rotazione: number; inclinazione: number; titolo: string }) {
  const m = 24, g = 24, lato = B * U;
  const W = 2 * lato + g + 2 * m, H = 2 * lato + g + 2 * m;
  const origine: Record<Vista, { x: number; y: number; vMin: number }> = {
    pv: { x: m, y: m, vMin: 0 },
    pl: { x: m + lato + g, y: m, vMin: 0 },
    po: { x: m, y: m + lato + g, vMin: -B / 2 },
  };
  const disegna = (q: Vista) => {
    const o = origine[q];
    const tr = ([u, v]: [number, number]) => [o.x + (u + B / 2) * U, o.y + (B - (v - o.vMin)) * U] as const;
    return vista(solido, rotazione, inclinazione, q).map((s, i) => {
      const [x1, y1] = tr(s.a), [x2, y2] = tr(s.b);
      return s.nascosto ? (
        <line key={`${q}${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray={TRATTEGGIO.trattini} />
      ) : (
        <line key={`${q}${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} strokeLinecap="round" />
      );
    });
  };
  const lt = m + lato + g / 2, ll = m + lato + g / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-viste" role="img" aria-label={titolo}>
      <rect width={W} height={H} fill="#fffdf8" />
      <line x1="6" y1={lt} x2={W - 6} y2={lt} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />
      <line x1={ll} y1="6" x2={ll} y2={H - 6} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />
      <line x1={ll} y1={lt} x2={W - 6} y2={lt + (W - 6 - ll)} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} strokeDasharray="2 3" />
      <text x={m} y={m - 8} fontSize="11" fontWeight="800" fill="#5a4a36">P.V.</text>
      <text x={origine.pl.x} y={m - 8} fontSize="11" fontWeight="800" fill="#5a4a36">P.L.</text>
      <text x={m} y={origine.po.y - 6} fontSize="11" fontWeight="800" fill="#5a4a36">P.O.</text>
      {disegna('pv')}
      {disegna('pl')}
      {disegna('po')}
    </svg>
  );
}

export default function SolidoRuotato({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'solido-ruotato'>>) {
  const [modo, setModo] = useState<'sfide' | 'libero'>('sfide');
  const [k, setK] = useState(0);
  const [solidoLibero, setSolidoLibero] = useState<IdSolido>(attivita.solidi[0]);
  const [rotazione, setRotazione] = useState(0);
  const [inclinazione, setInclinazione] = useState(0);
  const [risolte, setRisolte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const sfida = SFIDE[k];
  const solido = modo === 'sfide' ? sfida.solido : solidoLibero;
  const giusto = modo === 'sfide' && rotazione === sfida.rotazione && inclinazione === sfida.inclinazione;
  useEffect(() => {
    if (!giusto || risolte.has(sfida.id)) return;
    const n = new Set(risolte).add(sfida.id);
    setRisolte(n);
    if (n.size === SFIDE.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giusto]);

  return (
    <div className="solido-ruotato">
      <div className="gruppo-scelte" role="group" aria-label={Rr.modo}>
        <button type="button" className="scelta" aria-pressed={modo === 'sfide'} onClick={() => setModo('sfide')}>{Rr.sfide}</button>
        <button type="button" className="scelta" aria-pressed={modo === 'libero'} onClick={() => setModo('libero')}>{Rr.libero}</button>
      </div>
      {modo === 'sfide' ? (
        <>
          <div className="gruppo-scelte" role="group" aria-label={Rr.sfide}>
            {SFIDE.map((s, i) => (
              <button key={s.id} type="button" className="scelta" aria-pressed={k === i} onClick={() => { setK(i); setRotazione(0); setInclinazione(0); }}>{risolte.has(s.id) ? '✓ ' : ''}{fmt(Rr.sfida, { n: i + 1 })}</button>
            ))}
          </div>
          <p className="sfida-testo"><strong>{fmt(Rr.consegnaSfida, { s: SOLIDI_DISPONIBILI[sfida.solido]().nome.toLowerCase() })}</strong></p>
        </>
      ) : (
        attivita.solidi.length > 1 && (
          <label className="campo campo-riga">
            {T.attivita.solido.scegli}
            <select value={solidoLibero} onChange={(e) => setSolidoLibero(e.target.value as IdSolido)}>
              {attivita.solidi.map((x) => <option key={x} value={x}>{SOLIDI_DISPONIBILI[x]().nome}</option>)}
            </select>
          </label>
        )
      )}
      <div className="riga">
        <label className="campo campo-riga piccolo">
          {fmt(Rr.rotazione, { g: rotazione })}
          <input type="range" min={0} max={90} step={15} value={rotazione} onChange={(e) => setRotazione(Number(e.target.value))} />
        </label>
        <label className="campo campo-riga piccolo">
          {fmt(Rr.inclinazione, { g: inclinazione })}
          <input type="range" min={0} max={45} step={15} value={inclinazione} onChange={(e) => setInclinazione(Number(e.target.value))} />
        </label>
        {lim && modo === 'sfide' && <button type="button" className="pulsante pulsante-piccolo" onClick={() => { setRotazione(sfida.rotazione); setInclinazione(sfida.inclinazione); }}>{Rr.soluzione}</button>}
      </div>
      <div className="viste-tavole">
        {modo === 'sfide' && (
          <figure>
            <ZoomPan>
              <Tavola solido={sfida.solido} rotazione={sfida.rotazione} inclinazione={sfida.inclinazione} titolo={Rr.daOttenere} />
            </ZoomPan>
            <figcaption className="piccolo"><strong>{Rr.daOttenere}</strong></figcaption>
          </figure>
        )}
        <figure>
          <ZoomPan>
            <Tavola solido={solido} rotazione={rotazione} inclinazione={inclinazione} titolo={Rr.tue} />
          </ZoomPan>
          <figcaption className="piccolo"><strong>{modo === 'sfide' ? Rr.tue : Rr.vistaLibera}</strong></figcaption>
        </figure>
      </div>
      <p className={`esito ${giusto ? 'esito-ok' : ''}`} role="status" aria-live="polite">
        {modo === 'sfide' ? (giusto ? Rr.giusto : fmt(Rr.risolte, { n: risolte.size, tot: SFIDE.length })) : Rr.spiegaLibero}
      </p>
    </div>
  );
}
