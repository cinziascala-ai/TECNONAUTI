// Esperimento "La settimana della famiglia": scegliere i mezzi per ogni spostamento riducendo la CO₂, senza perdere tempo e muovendosi di più.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { MOVIMENTO_MIN, QUOTA_CO2, RIFERIMENTO, TRAGITTI, TUTTA_AUTO, riuscita, viaggio, type Mezzo, type Scelte } from './mezzi';

const K = T.attivita.mobilita;
const ICONE: Record<Mezzo, string> = { piedi: '🚶', bici: '🚲', autobus: '🚌', treno: '🚆', autoBenzina: '🚗', autoElettrica: '🔌' };
const num = (n: number, c = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: c });

function Barra({ valore, massimo, limite, etichetta }: { valore: number; massimo: number; limite: number; etichetta: string }) {
  const W = 420, H = 46;
  const x = (v: number) => (Math.min(v, massimo) / massimo) * (W - 20) + 10;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-mobilita" role="img" aria-label={etichetta}>
      <rect x="10" y="12" width={W - 20} height="18" rx="9" fill="#efe6d4" />
      <rect x="10" y="12" width={x(valore) - 10} height="18" rx="9" fill={valore <= limite ? '#2f7d4f' : '#c8502a'} />
      <line x1={x(limite)} y1="6" x2={x(limite)} y2="36" stroke="#3b2f2a" strokeWidth="2" strokeDasharray="4 3" />
      <text x={x(limite)} y="46" fontSize="10" textAnchor="middle" fill="#3b2f2a">{K.limite}</text>
    </svg>
  );
}

export default function Mobilita({ onCompletata }: PropsAttivita<AttivitaDi<'mobilita'>>) {
  const [scelte, setScelte] = useState<Scelte>({ ...TUTTA_AUTO });
  const fatto = useRef(false);
  const r = riuscita(scelte);
  useEffect(() => {
    if (r.ok && !fatto.current) {
      fatto.current = true;
      reagisci('gioia', 1600);
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.ok]);
  const perc = Math.round((r.co2 / RIFERIMENTO.co2) * 100);
  const consiglio = r.ok ? K.riuscita : r.troppoLenti.length ? K.lenti : r.co2 > RIFERIMENTO.co2 * QUOTA_CO2 ? K.troppaCo2 : K.pocoMovimento;

  return (
    <div className="mobilita">
      <p className="sfida-testo"><strong>{fmt(K.sfida, { q: Math.round(QUOTA_CO2 * 100), m: MOVIMENTO_MIN })}</strong></p>
      <div className="mobilita-tragitti">
        {TRAGITTI.map((t) => {
          const v = viaggio(t, scelte[t.id]);
          const lento = v.minuti > t.maxMinuti;
          return (
            <fieldset key={t.id} className={`mobilita-tragitto ${lento ? 'lento' : ''}`}>
              <legend>{K.tragitti[t.id as keyof typeof K.tragitti]}</legend>
              <p className="tenue piccolo">{fmt(K.dettagli, { km: t.km, v: t.volte, p: t.persone, m: t.maxMinuti })}</p>
              <div className="gruppo-scelte" role="group" aria-label={K.tragitti[t.id as keyof typeof K.tragitti]}>
                {t.mezzi.map((m) => (
                  <button key={m} type="button" aria-pressed={scelte[t.id] === m} className="scelta" onClick={() => setScelte((s) => ({ ...s, [t.id]: m }))}>
                    {ICONE[m]} {K.mezzi[m]}
                  </button>
                ))}
              </div>
              <p className="piccolo">{fmt(K.viaggio, { t: v.minuti, c: num(v.co2 / 1000, 2), e: num(v.costo, 2) })} {lento && <strong className="avviso">{K.troppoLento}</strong>}</p>
            </fieldset>
          );
        })}
      </div>
      <p className={r.ok ? "riepilogo-fisso esito-ok" : "riepilogo-fisso"}>{fmt(K.riepilogo, { c: num(r.co2 / 1000), p: perc, m: Math.round(r.movimento) })}{r.troppoLenti.length > 0 && " · " + K.riepilogoLenti}</p>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.totaleCo2, { c: num(r.co2 / 1000), r: num(RIFERIMENTO.co2 / 1000), p: perc })}</strong></p>
        <Barra valore={r.co2} massimo={RIFERIMENTO.co2} limite={RIFERIMENTO.co2 * QUOTA_CO2} etichetta={fmt(K.barraDescrizione, { p: perc })} />
        <p>{fmt(K.totali, { e: num(r.costo, 2), k: num(r.energia), m: Math.round(r.movimento) })}</p>
        <p className={r.ok ? 'esito esito-ok' : 'esito'}>{consiglio}</p>
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
