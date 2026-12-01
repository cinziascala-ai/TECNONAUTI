// Esperimento "Dalla pelle al cuoio": mettere in ordine le fasi della conceria, poi scegliere la concia giusta per ogni prodotto.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { FASI, FASI_MESCOLATE, PRODOTTI, aggiungi, type Concia as TipoConcia, type Fase } from './fasi';

const K = T.attivita.concia;

export default function Concia({ onCompletata }: PropsAttivita<AttivitaDi<'concia'>>) {
  const [sequenza, setSequenza] = useState<Fase[]>([]);
  const [errore, setErrore] = useState<Fase | null>(null);
  const [risposte, setRisposte] = useState<Record<string, TipoConcia>>({});
  const fatto = useRef(false);
  const ordinate = sequenza.length === FASI.length;
  const giuste = PRODOTTI.filter((p) => risposte[p.id] === p.concia).length;
  useEffect(() => {
    if (ordinate && giuste === PRODOTTI.length && !fatto.current) {
      fatto.current = true;
      reagisci('gioia', 1600);
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordinate, giuste]);
  const tocca = (f: Fase) => {
    const r = aggiungi(sequenza, f);
    setSequenza(r.sequenza);
    setErrore(r.giusta ? null : f);
    if (r.giusta && r.sequenza.length === FASI.length) reagisci('gioia', 1000);
  };
  const rispondi = (id: string, c: TipoConcia) => {
    setRisposte((r) => ({ ...r, [id]: c }));
    if (PRODOTTI.find((p) => p.id === id)!.concia === c) reagisci('gioia', 800);
  };

  return (
    <div className="concia">
      <section>
        <h3>{K.parte1}</h3>
        <p className="sfida-testo"><strong>{K.sfida1}</strong></p>
        <ol className="concia-sequenza">
          {FASI.map((f, i) => (
            <li key={f} className={i < sequenza.length ? 'sfida-ok' : 'tenue'}>
              {i < sequenza.length ? <><strong>{K.fasi[f].nome}</strong>: {K.fasi[f].cosa}</> : '…'}
            </li>
          ))}
        </ol>
        {!ordinate && (
          <div className="gruppo-scelte" role="group" aria-label={K.daOrdinare}>
            {FASI_MESCOLATE.filter((f) => !sequenza.includes(f)).map((f) => (
              <button key={f} type="button" className="scelta" onClick={() => tocca(f)}>{K.fasi[f].nome}</button>
            ))}
          </div>
        )}
        <p className={ordinate ? 'esito esito-ok' : 'esito'} aria-live="polite">
          {ordinate ? K.ordinate : errore ? fmt(K.nonAncora, { f: K.fasi[errore].nome, perche: K.fasi[errore].quando }) : fmt(K.prossima, { n: sequenza.length + 1 })}
        </p>
      </section>
      <section>
        <h3>{K.parte2}</h3>
        <p className="sfida-testo"><strong>{K.sfida2}</strong></p>
        <div className="concia-confronto">
          <div><strong>{K.tipi.vegetale}</strong><p className="piccolo">{K.descrizioni.vegetale}</p></div>
          <div><strong>{K.tipi.cromo}</strong><p className="piccolo">{K.descrizioni.cromo}</p></div>
        </div>
        <ul className="concia-prodotti">
          {PRODOTTI.map((p) => {
            const r = risposte[p.id];
            const nome = K.prodotti[p.id as keyof typeof K.prodotti];
            return (
              <li key={p.id} className={r === p.concia ? 'sfida-ok' : ''}>
                <span><strong>{nome.nome}</strong> <span className="tenue piccolo">{nome.serve}</span></span>
                <div className="gruppo-scelte" role="group" aria-label={nome.nome}>
                  {(['vegetale', 'cromo'] as const).map((c) => (
                    <button key={c} type="button" className="scelta" aria-pressed={r === c} onClick={() => rispondi(p.id, c)}>{K.tipi[c]}</button>
                  ))}
                </div>
                {r && <p className="piccolo" aria-live="polite">{r === p.concia ? '✓ ' + nome.perche : K.riprova}</p>}
              </li>
            );
          })}
        </ul>
        <p className={giuste === PRODOTTI.length ? 'esito esito-ok' : 'esito'}>{giuste === PRODOTTI.length ? K.tutti : fmt(K.contatore, { n: giuste, t: PRODOTTI.length })}</p>
      </section>
      <p className="tenue piccolo leggibile">{K.spiega}</p>
    </div>
  );
}
