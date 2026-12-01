// Esperimento "Il trattamento del latte": temperatura e tempo per eliminare i batteri senza rovinare il gusto.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { TEMPI, sfidaFresco, sfidaUht, trattaLatte } from './modelli';

const K = T.attivita.latte;
const tempo = (s: number) => (s < 60 ? fmt(K.secondi, { n: s }) : fmt(K.minuti, { n: s / 60 }));

function Barra({ etichetta, valore, colore, testo }: { etichetta: string; valore: number; colore: string; testo: string }) {
  return (
    <div className="barra-latte">
      <span>{etichetta}</span>
      <span className="barra-fondo" aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(100, valore))}%`, background: colore }} /></span>
      <strong>{testo}</strong>
    </div>
  );
}

export default function TrattamentoLatte({ onCompletata }: PropsAttivita<AttivitaDi<'trattamento-latte'>>) {
  const [temp, setTemp] = useState(65);
  const [k, setK] = useState(3); // indice in TEMPI
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const s = TEMPI[k];
  const r = trattaLatte(temp, s);
  useEffect(() => {
    const n = new Set(fatte);
    if (sfidaFresco(temp, s)) n.add('fresco');
    if (sfidaUht(temp, s)) n.add('uht');
    if (n.size === fatte.size) return;
    reagisci('gioia', 1200);
    setFatte(n);
    if (n.size === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [temp, k]);
  // le barre: 5 potenze di 10 per i patogeni e 9 per le spore riempiono la barra
  const potenze = (x: number) => (x >= 1000 ? K.moltissimi : fmt(K.potenze, { n: x.toLocaleString('it-IT', { maximumFractionDigits: 1 }) }));
  const tipo = r.sterile ? (r.gusto >= 60 ? 'uht' : 'cotto') : r.sicuro ? 'pastorizzato' : 'crudo';

  return (
    <div className="alimenti">
      <ul className="sfide-elenco">
        <li className={fatte.has('fresco') ? 'sfida-ok' : ''}>{fatte.has('fresco') ? '✓ ' : ''}{K.sfidaFresco}</li>
        <li className={fatte.has('uht') ? 'sfida-ok' : ''}>{fatte.has('uht') ? '✓ ' : ''}{K.sfidaUht}</li>
      </ul>
      <div className="alimenti-banco">
        <div className="alimenti-comandi">
          <label className="cursore">{fmt(K.temperatura, { t: temp })}<input type="range" min={60} max={145} step={1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} /></label>
          <label className="cursore">{fmt(K.tempo, { t: tempo(s) })}<input type="range" min={0} max={TEMPI.length - 1} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} /></label>
          <p className="tenue piccolo">{K.esempi}</p>
        </div>
        <div className="latte-misure" aria-live="polite">
          <Barra etichetta={K.patogeni} valore={(r.patogeni / 5) * 100} colore={r.sicuro ? '#2f7d4f' : '#a8432f'} testo={potenze(r.patogeni)} />
          <Barra etichetta={K.spore} valore={(r.spore / 9) * 100} colore={r.sterile ? '#2f7d4f' : '#c98d1e'} testo={potenze(r.spore)} />
          <Barra etichetta={K.gusto} valore={r.gusto} colore={r.gusto >= 95 ? '#2f7d4f' : r.gusto >= 60 ? '#c98d1e' : '#a8432f'} testo={`${Math.round(r.gusto)}%`} />
        </div>
      </div>
      <div className="leggibile" aria-live="polite">
        <p><strong>{K.tipi[tipo]}</strong></p>
        <p>{K.durate[r.durata]}</p>
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
