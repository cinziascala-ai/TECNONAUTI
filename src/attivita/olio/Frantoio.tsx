// Esperimento "Al frantoio": scegliere quando raccogliere, quanto aspettare e a che temperatura gramolare per ottenere tanto olio o un olio di alta qualità.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { ATTESE, LITRI_TANTI, POLIFENOLI_ALTI, RACCOLTE, T_FREDDO, T_MAX, T_MIN, frangi, sfidaQualita, sfidaQuantita, type Attesa, type Raccolta } from './olive';

const K = T.attivita.frantoio;
const num = (n: number, c = 1) => n.toLocaleString('it-IT', { minimumFractionDigits: c, maximumFractionDigits: c });

function Barra({ etichetta, valore, colore, testo }: { etichetta: string; valore: number; colore: string; testo: string }) {
  return (
    <div className="barra-latte">
      <span>{etichetta}</span>
      <span className="barra-fondo" aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(100, valore))}%`, background: colore }} /></span>
      <strong>{testo}</strong>
    </div>
  );
}

export default function Frantoio({ onCompletata }: PropsAttivita<AttivitaDi<'frantoio'>>) {
  const [raccolta, setRaccolta] = useState<Raccolta>('novembre');
  const [attesa, setAttesa] = useState<Attesa>(72);
  const [temp, setTemp] = useState(32);
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const r = frangi(raccolta, attesa, temp);
  useEffect(() => {
    const n = new Set(fatte);
    if (sfidaQuantita(r)) n.add('quantita');
    if (sfidaQualita(r)) n.add('qualita');
    if (n.size === fatte.size) return;
    reagisci('gioia', 1200);
    setFatte(n);
    if (n.size === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raccolta, attesa, temp]);

  return (
    <div className="alimenti">
      <ol className="frantoio-fasi">
        {K.fasi.map((f: string, i: number) => <li key={i}>{f}</li>)}
      </ol>
      <ul className="sfide-elenco">
        <li className={fatte.has('quantita') ? 'sfida-ok' : ''}>{fatte.has('quantita') ? '✓ ' : ''}{fmt(K.sfidaQuantita, { l: LITRI_TANTI })}</li>
        <li className={fatte.has('qualita') ? 'sfida-ok' : ''}>{fatte.has('qualita') ? '✓ ' : ''}{fmt(K.sfidaQualita, { t: T_FREDDO, p: POLIFENOLI_ALTI })}</li>
      </ul>
      <div className="alimenti-banco">
        <div className="alimenti-comandi">
          <p className="piccolo"><strong>{K.raccolta}</strong></p>
          <div className="gruppo-scelte" role="group" aria-label={K.raccolta}>
            {RACCOLTE.map((x) => <button key={x} type="button" className="scelta" aria-pressed={raccolta === x} onClick={() => setRaccolta(x)}>{K.mesi[x]}</button>)}
          </div>
          <p className="piccolo"><strong>{K.attesa}</strong></p>
          <div className="gruppo-scelte" role="group" aria-label={K.attesa}>
            {ATTESE.map((x) => <button key={x} type="button" className="scelta" aria-pressed={attesa === x} onClick={() => setAttesa(x)}>{K.attese[String(x) as keyof typeof K.attese]}</button>)}
          </div>
          <label className="cursore">{fmt(K.temperatura, { t: temp })}<input type="range" min={T_MIN} max={T_MAX} step={1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} /></label>
          <p className="tenue piccolo">{r.freddo ? fmt(K.freddo, { t: T_FREDDO }) : fmt(K.caldo, { t: T_FREDDO })}</p>
        </div>
        <div className="latte-misure" aria-live="polite">
          <Barra etichetta={K.olio} valore={(r.litri / 25) * 100} colore="#a3a32a" testo={fmt(K.litri, { l: num(r.litri) })} />
          <Barra etichetta={K.acidita} valore={(r.acidita / 2) * 100} colore={r.categoria === 'extravergine' ? '#2f7d4f' : r.categoria === 'vergine' ? '#c98d1e' : '#a8432f'} testo={`${num(r.acidita, 2)}%`} />
          <Barra etichetta={K.polifenoli} valore={(r.polifenoli / 650) * 100} colore={r.polifenoli >= POLIFENOLI_ALTI ? '#2f7d4f' : '#c98d1e'} testo={fmt(K.mgkg, { p: Math.round(r.polifenoli) })} />
          <p><strong>{K.categorie[r.categoria]}</strong></p>
        </div>
      </div>
      <p className="tenue piccolo leggibile">{K.spiega}</p>
    </div>
  );
}
