// Esperimento "La giornata a tavola": scegliere i cinque pasti per una giornata equilibrata.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { CARBOIDRATI, COLAZIONE_MIN, FRUTTA_VERDURA_MIN, GIORNATA_INIZIALE, GRASSI, INDUSTRIALI_MAX, KCAL_MAX, KCAL_MIN, MENU, PASTI, calorie, valuta, type Giornata } from './menu';

const K = T.attivita.pasti;

export default function Pasti({ onCompletata }: PropsAttivita<AttivitaDi<'pasti'>>) {
  const [giornata, setGiornata] = useState<Giornata>({ ...GIORNATA_INIZIALE });
  const fatto = useRef(false);
  const r = valuta(giornata);
  useEffect(() => {
    if (r.ok && !fatto.current) {
      fatto.current = true;
      reagisci('gioia', 1600);
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.ok]);
  const criteri: [keyof typeof r.criteri, string][] = [
    ['energia', fmt(K.criteri.energia, { min: KCAL_MIN, max: KCAL_MAX, k: Math.round(r.kcal) })],
    ['carboidrati', fmt(K.criteri.carboidrati, { a: CARBOIDRATI[0], b: CARBOIDRATI[1], p: Math.round(r.quote.carboidrati) })],
    ['grassi', fmt(K.criteri.grassi, { a: GRASSI[0], b: GRASSI[1], p: Math.round(r.quote.grassi) })],
    ['fruttaVerdura', fmt(K.criteri.fruttaVerdura, { m: FRUTTA_VERDURA_MIN, n: r.fruttaVerdura })],
    ['industriali', fmt(K.criteri.industriali, { m: INDUSTRIALI_MAX, n: r.industriali })],
    ['colazione', fmt(K.criteri.colazione, { m: COLAZIONE_MIN, p: Math.round(r.colazione) })],
  ];
  const quote: [keyof typeof r.quote, string][] = [['carboidrati', '#e0a000'], ['proteine', '#c8502a'], ['grassi', '#5b9bc0']];

  return (
    <div className="pasti">
      <p className="sfida-testo"><strong>{K.sfida}</strong></p>
      <div className="pasti-elenco">
        {PASTI.map((p) => {
          const scelto = MENU[p].find((x) => x.id === giornata[p])!;
          return (
            <fieldset key={p} className="mobilita-tragitto">
              <legend>{K.pasti[p]}</legend>
              <div className="gruppo-scelte" role="group" aria-label={K.pasti[p]}>
                {MENU[p].map((x) => (
                  <button key={x.id} type="button" className="scelta" aria-pressed={giornata[p] === x.id} onClick={() => setGiornata((g) => ({ ...g, [p]: x.id }))}>
                    {K.piatti[x.id as keyof typeof K.piatti]}
                  </button>
                ))}
              </div>
              <p className="tenue piccolo">{fmt(K.dettaglio, { k: Math.round(calorie(scelto)), f: scelto.fruttaVerdura })}</p>
            </fieldset>
          );
        })}
      </div>
      <p className={r.ok ? "riepilogo-fisso esito-ok" : "riepilogo-fisso"}>{fmt(K.riepilogo, { k: Math.round(r.kcal), n: Object.values(r.criteri).filter(Boolean).length, t: criteri.length })}</p>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.totale, { k: Math.round(r.kcal) })}</strong></p>
        <div className="pasti-quote" role="img" aria-label={fmt(K.quoteDescrizione, { c: Math.round(r.quote.carboidrati), p: Math.round(r.quote.proteine), g: Math.round(r.quote.grassi) })}>
          {quote.map(([k, c]) => <span key={k} style={{ width: `${r.quote[k]}%`, background: c }} />)}
        </div>
        <p className="piccolo">{quote.map(([k, c]) => <span key={k} className="pasti-legenda"><span style={{ background: c }} />{fmt(K.quota[k], { p: Math.round(r.quote[k]) })}</span>)}</p>
        <ul className="sfide-elenco">
          {criteri.map(([k, t]) => <li key={k} className={r.criteri[k] ? 'sfida-ok' : ''}>{r.criteri[k] ? '✓ ' : '✗ '}{t}</li>)}
        </ul>
        <p className={r.ok ? 'esito esito-ok' : 'esito'}>{r.ok ? K.riuscita : K.consigli[criteri.find(([k]) => !r.criteri[k])![0]]}</p>
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
