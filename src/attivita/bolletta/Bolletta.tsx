// Esperimento "La bolletta di casa": ridurre i kWh di un anno scegliendo apparecchi e abitudini.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { APPARECCHI, EURO_KWH, INIZIALI, KWH_INIZIALI, QUOTA_META, RISPARMIO_MIN, SPESA_POCA, bolletta, kwhDi, sfidaEconomica, sfidaMeta, type Scelte } from './consumi';

const K = T.attivita.bolletta;
const num = (n: number, c = 0) => n.toLocaleString('it-IT', { maximumFractionDigits: c });

export default function Bolletta({ onCompletata }: PropsAttivita<AttivitaDi<'bolletta'>>) {
  const [scelte, setScelte] = useState<Scelte>({ ...INIZIALI });
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const b = bolletta(scelte);
  useEffect(() => {
    const n = new Set(fatte);
    if (sfidaMeta(b)) n.add('meta');
    if (sfidaEconomica(b)) n.add('economica');
    if (n.size === fatte.size) return;
    reagisci('gioia', 1200);
    setFatte(n);
    if (n.size === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scelte]);
  const perc = Math.round(b.quota * 100);

  return (
    <div className="mobilita">
      <ul className="sfide-elenco">
        <li className={fatte.has('meta') ? 'sfida-ok' : ''}>{fatte.has('meta') ? '✓ ' : ''}{fmt(K.sfidaMeta, { q: Math.round(QUOTA_META * 100) })}</li>
        <li className={fatte.has('economica') ? 'sfida-ok' : ''}>{fatte.has('economica') ? '✓ ' : ''}{fmt(K.sfidaEconomica, { k: RISPARMIO_MIN, e: SPESA_POCA })}</li>
      </ul>
      <div className="mobilita-tragitti">
        {APPARECCHI.map((a) => {
          const testi = K.apparecchi[a.id as keyof typeof K.apparecchi];
          return (
            <fieldset key={a.id} className="mobilita-tragitto">
              <legend>{testi.nome}</legend>
              <p className="tenue piccolo">{testi.uso}</p>
              <div className="gruppo-scelte" role="group" aria-label={testi.nome}>
                {a.opzioni.map((o) => (
                  <button key={o.id} type="button" className="scelta" aria-pressed={scelte[a.id] === o.id} onClick={() => setScelte((s) => ({ ...s, [a.id]: o.id }))}>
                    {testi.opzioni[o.id as keyof typeof testi.opzioni]}
                  </button>
                ))}
              </div>
              <p className="piccolo">{fmt(K.riga, { k: num(kwhDi(a, scelte[a.id])), e: num(kwhDi(a, scelte[a.id]) * EURO_KWH) })} {a.opzioni.find((o) => o.id === scelte[a.id])!.spesa > 0 && <span className="tenue">{fmt(K.acquisto, { e: a.opzioni.find((o) => o.id === scelte[a.id])!.spesa })}</span>}</p>
            </fieldset>
          );
        })}
      </div>
      <p className={fatte.size === 2 ? "riepilogo-fisso esito-ok" : "riepilogo-fisso"}>{fmt(K.riepilogo, { k: num(b.kwh), p: perc, n: fatte.size })}</p>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.totale, { k: num(b.kwh), i: num(KWH_INIZIALI), p: perc })}</strong></p>
        <div className="barra-fondo" role="img" aria-label={fmt(K.barra, { p: perc })}><span style={{ width: `${perc}%`, background: b.quota <= QUOTA_META ? '#2f7d4f' : '#c8502a' }} /></div>
        <p>{fmt(K.conti, { e: num(b.euro), c: num(b.co2), s: num(b.spesa), r: num(b.risparmioEuro) })}</p>
        {b.spesa > 0 && b.risparmioEuro > 0 && <p>{fmt(K.ripaga, { a: num(b.anni, 1) })}</p>}
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
