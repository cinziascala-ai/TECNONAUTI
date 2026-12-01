// Simulazione "Pesca sostenibile": scegli ogni anno quanto pescare e con quale rete, per vent'anni, senza svuotare il mare.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { ANNI, CAPACITA, COLLASSO, INIZIO, PESCATO_SFIDA, PESCE_SFIDA, QUOTA_MAX, annoDopo, riuscita, type Anno, type Maglia } from './mare';

const K = T.attivita.pesca;
const num = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

function Grafico({ storia }: { storia: Anno[] }) {
  const W = 420, H = 230, M = 36;
  const x = (a: number) => M + (a / ANNI) * (W - 2 * M);
  const y = (v: number) => H - M - (v / CAPACITA) * (H - 2 * M);
  const linea = storia.map((a) => `${x(a.anno)},${y(a.pesce)}`).join(' ');
  const bw = ((W - 2 * M) / ANNI) * 0.6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-pesca" role="img" aria-label={fmt(K.graficoDescrizione, { a: storia[storia.length - 1].anno, p: num(storia[storia.length - 1].pesce) })}>
      <rect width={W} height={H} fill="#eef6fa" />
      <rect x={M} y={y(COLLASSO)} width={W - 2 * M} height={y(0) - y(COLLASSO)} fill="#a8432f" opacity="0.15" />
      <text x={W - M - 4} y={y(COLLASSO) - 4} fontSize="10" textAnchor="end" fill="#a8432f">{K.zonaCollasso}</text>
      <line x1={M} y1={y(0)} x2={W - M} y2={y(0)} stroke="#3b2f2a" />
      <line x1={M} y1={y(0)} x2={M} y2={M} stroke="#3b2f2a" />
      {[0, 25, 50, 75, 100].map((v) => <text key={v} x={M - 5} y={y(v) + 3} fontSize="10" textAnchor="end" fill="#3b2f2a">{v}</text>)}
      {[0, 5, 10, 15, 20].map((a) => <text key={a} x={x(a)} y={H - M + 14} fontSize="10" textAnchor="middle" fill="#3b2f2a">{a}</text>)}
      <text x={W / 2} y={H - 4} fontSize="11" textAnchor="middle" fontWeight="700" fill="#3b2f2a">{K.asseAnni}</text>
      {storia.slice(1).map((a) => <rect key={a.anno} x={x(a.anno) - bw / 2} y={y(a.pescato)} width={bw} height={y(0) - y(a.pescato)} fill="#e8c23a" stroke="#a07a1a" strokeWidth="0.8" />)}
      <polyline points={linea} fill="none" stroke="#2c6e9b" strokeWidth="3" />
      {storia.map((a) => <circle key={a.anno} cx={x(a.anno)} cy={y(a.pesce)} r="3" fill="#2c6e9b" />)}
    </svg>
  );
}

export default function PescaSostenibile({ onCompletata }: PropsAttivita<AttivitaDi<'pesca-sostenibile'>>) {
  const [quota, setQuota] = useState(15);
  const [maglia, setMaglia] = useState<Maglia>('stretta');
  const [storia, setStoria] = useState<Anno[]>([{ anno: 0, pesce: INIZIO, pescato: 0, scarti: 0 }]);
  const fatto = useRef(false);
  const ultimo = storia[storia.length - 1];
  const esito = riuscita(storia);
  useEffect(() => {
    if (esito.ok && !fatto.current) {
      fatto.current = true;
      reagisci('gioia', 1600);
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esito.ok]);
  const avanti = (anni: number) => {
    setStoria((s) => {
      const r = [...s];
      for (let i = 0; i < anni && r[r.length - 1].anno < ANNI; i++) {
        const u = r[r.length - 1];
        const n = annoDopo(u.pesce, quota, maglia);
        r.push({ anno: u.anno + 1, ...n });
      }
      return r;
    });
  };
  const messaggio = !esito.finito ? (esito.crollato ? K.crollato : '') : esito.ok ? K.riuscita : esito.crollato ? K.crollato : ultimo.pesce < PESCE_SFIDA ? K.pocoPesce : K.pocoPescato;

  return (
    <div className="pesca">
      <p className="sfida-testo"><strong>{fmt(K.sfida, { a: ANNI, t: PESCATO_SFIDA, p: PESCE_SFIDA })}</strong></p>
      <div className="pesca-banco">
        <div className="alimenti-comandi">
          <label className="cursore">{fmt(K.quota, { q: quota })}<input type="range" min={0} max={QUOTA_MAX} step={1} value={quota} onChange={(e) => setQuota(Number(e.target.value))} /></label>
          <label className="campo">{K.rete}
            <select value={maglia} onChange={(e) => setMaglia(e.target.value as Maglia)}>
              <option value="stretta">{K.maglie.stretta}</option>
              <option value="larga">{K.maglie.larga}</option>
            </select>
          </label>
          <div className="riga">
            <button type="button" className="pulsante pulsante-primario" disabled={ultimo.anno >= ANNI} onClick={() => avanti(1)}>{K.unAnno}</button>
            <button type="button" className="pulsante" disabled={ultimo.anno >= ANNI} onClick={() => avanti(ANNI)}>{K.tuttiGliAnni}</button>
            <button type="button" className="pulsante" onClick={() => setStoria([{ anno: 0, pesce: INIZIO, pescato: 0, scarti: 0 }])}>{K.ricomincia}</button>
          </div>
          <p className="tenue piccolo">{K.legenda}</p>
        </div>
        <Grafico storia={storia} />
      </div>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.stato, { a: ultimo.anno, p: num(ultimo.pesce), t: num(esito.totale) })}</strong></p>
        {ultimo.anno > 0 && <p>{fmt(K.ultimoAnno, { q: num(ultimo.pescato), s: num(ultimo.scarti) })}</p>}
        {messaggio && <p className={esito.ok ? 'esito esito-ok' : 'esito'}>{messaggio}</p>}
      </div>
    </div>
  );
}
