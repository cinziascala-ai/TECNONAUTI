// Esperimento "Il sole anche di sera": pannelli, batteria e lavatrice per usare l'energia del sole in una giornata.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { AUTOSUFFICIENZA_ALTA, AUTOSUFFICIENZA_SENZA, BATTERIE, PANNELLI, SPESA_MAX, sfidaAutonomia, sfidaSenzaBatteria, simula, type Lavatrice, type Ora } from './giornata';

const K = T.attivita.accumulo;
const num = (n: number, c = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: c });

function Grafico({ ore, capacita }: { ore: Ora[]; capacita: number }) {
  const W = 480, H = 220, x0 = 34, y0 = 180, larg = (W - x0 - 8) / 24, scala = 47; // pixel per kWh
  const y = (v: number) => y0 - v * scala;
  const yb = (v: number) => y0 - (v / Math.max(capacita, 1)) * 140;
  const sole = ore.map((o, i) => `${x0 + (i + 0.5) * larg},${y(o.sole)}`).join(' ');
  const carica = ore.map((o, i) => `${x0 + (i + 1) * larg},${yb(o.carica)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-mobilita" role="img" aria-label={K.graficoDescrizione}>
      <rect x={x0} y="10" width={W - x0 - 8} height={y0 - 10} fill="#fffdf8" stroke="#d9c9a8" />
      {[0, 1, 2, 3].map((v) => <g key={v}><line x1={x0} y1={y(v)} x2={W - 8} y2={y(v)} stroke="#e8dcc4" /><text x={x0 - 4} y={y(v) + 4} fontSize="10" textAnchor="end" fill="#3b2f2a">{v}</text></g>)}
      {ore.map((o, i) => (
        <g key={i}>
          <rect x={x0 + i * larg + 2} y={y(o.consumo)} width={larg - 4} height={o.consumo * scala} fill={o.prelievo > 0.001 ? '#c8502a' : '#2f7d4f'} opacity="0.8" />
          {i % 3 === 0 && <text x={x0 + i * larg} y={y0 + 14} fontSize="10" fill="#3b2f2a">{i}</text>}
        </g>
      ))}
      <polyline points={sole} fill="none" stroke="#e0a000" strokeWidth="3" />
      {capacita > 0 && <polyline points={carica} fill="none" stroke="#5b6bc0" strokeWidth="2.5" strokeDasharray="6 3" />}
      <text x={x0} y={y0 + 30} fontSize="10" fill="#3b2f2a">{K.asseOre}</text>
      <text x="4" y="14" fontSize="10" fill="#3b2f2a">kWh</text>
    </svg>
  );
}

export default function Accumulo({ onCompletata }: PropsAttivita<AttivitaDi<'accumulo'>>) {
  const [kwp, setKwp] = useState<number>(1.5);
  const [capacita, setCapacita] = useState<number>(0);
  const [lavatrice, setLavatrice] = useState<Lavatrice>('sera');
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const r = simula(kwp, capacita, lavatrice);
  useEffect(() => {
    const n = new Set(fatte);
    if (sfidaAutonomia(r)) n.add('autonomia');
    if (sfidaSenzaBatteria(r, capacita)) n.add('senza');
    if (n.size === fatte.size) return;
    reagisci('gioia', 1200);
    setFatte(n);
    if (n.size === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kwp, capacita, lavatrice]);

  return (
    <div className="alimenti">
      <ul className="sfide-elenco">
        <li className={fatte.has('autonomia') ? 'sfida-ok' : ''}>{fatte.has('autonomia') ? '✓ ' : ''}{fmt(K.sfidaAutonomia, { p: Math.round(AUTOSUFFICIENZA_ALTA * 100), e: num(SPESA_MAX, 0) })}</li>
        <li className={fatte.has('senza') ? 'sfida-ok' : ''}>{fatte.has('senza') ? '✓ ' : ''}{fmt(K.sfidaSenza, { p: Math.round(AUTOSUFFICIENZA_SENZA * 100) })}</li>
      </ul>
      <div className="alimenti-banco">
        <div className="alimenti-comandi">
          <p className="piccolo"><strong>{K.pannelli}</strong></p>
          <div className="gruppo-scelte" role="group" aria-label={K.pannelli}>
            {PANNELLI.map((p) => <button key={p} type="button" className="scelta" aria-pressed={kwp === p} onClick={() => setKwp(p)}>{fmt(K.kwp, { p: num(p) })}</button>)}
          </div>
          <p className="piccolo"><strong>{K.batteria}</strong></p>
          <div className="gruppo-scelte" role="group" aria-label={K.batteria}>
            {BATTERIE.map((b) => <button key={b} type="button" className="scelta" aria-pressed={capacita === b} onClick={() => setCapacita(b)}>{b ? fmt(K.kwh, { b }) : K.nessuna}</button>)}
          </div>
          <p className="piccolo"><strong>{K.lavatrice}</strong></p>
          <div className="gruppo-scelte" role="group" aria-label={K.lavatrice}>
            {(['sera', 'mezzogiorno'] as const).map((l) => <button key={l} type="button" className="scelta" aria-pressed={lavatrice === l} onClick={() => setLavatrice(l)}>{K.quando[l]}</button>)}
          </div>
          <p className="piccolo">{fmt(K.costo, { e: num(r.costo, 0) })}</p>
        </div>
        <div>
          <Grafico ore={r.ore} capacita={capacita} />
          <p className="tenue piccolo">{K.legenda}</p>
        </div>
      </div>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.risultato, { c: num(r.consumato), s: Math.round(r.autosufficienza * 100) })}</strong></p>
        <p>{fmt(K.dettagli, { p: num(r.prodotto), r: num(r.prelevato), i: num(r.immesso) })}</p>
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
