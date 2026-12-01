// Esperimento "Mescolare i colori": ottenere i colori richiesti prima con le luci (sintesi additiva), poi con gli inchiostri (sintesi sottrattiva).
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { LIVELLI, SFIDE, componente, esadecimale, mescola, uguali, type Livello, type Modo, type Terna } from './miscele';

const K = T.attivita.colore;

function Cerchi({ modo, terna }: { modo: Modo; terna: Terna }) {
  const W = 300, H = 270, r = 78;
  const centri: [number, number][] = [[150, 98], [110, 168], [190, 168]];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-colore" role="img" aria-label={fmt(K.disegno[modo], { a: K.livelli[modo][terna[0] * 2], b: K.livelli[modo][terna[1] * 2], c: K.livelli[modo][terna[2] * 2] })}>
      <rect width={W} height={H} rx="10" fill={modo === 'luci' ? '#101018' : '#ffffff'} />
      <g style={{ isolation: 'isolate' }}>
        {centri.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={esadecimale(componente(modo, i as 0 | 1 | 2, terna[i]))} style={{ mixBlendMode: modo === 'luci' ? 'screen' : 'multiply' }} />
        ))}
      </g>
      {/* i contorni mostrano dove sono i cerchi anche quando sono spenti o vuoti */}
      {centri.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={modo === 'luci' ? '#8a8a99' : '#9a8f86'} strokeWidth="1.2" strokeDasharray="5 4" />
      ))}
    </svg>
  );
}

function Parte({ modo, fatte, onRiuscita }: { modo: Modo; fatte: Set<string>; onRiuscita: (id: string) => void }) {
  const sfide = SFIDE.filter((s) => s.modo === modo);
  const [terna, setTerna] = useState<Terna>([0, 0, 0]);
  const prossima = sfide.find((s) => !fatte.has(s.id));
  const finite = !prossima;
  const colore = mescola(modo, terna);
  useEffect(() => {
    if (prossima && uguali(terna, prossima.terna)) {
      reagisci('gioia', 1000);
      onRiuscita(prossima.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terna]);
  const cambia = (i: number, v: Livello) => setTerna((t) => t.map((x, j) => (j === i ? v : x)) as Terna);

  return (
    <section className="colore-parte">
      <h3>{K.titoli[modo]}</h3>
      <p className="sfida-testo"><strong>{K.sfide[modo]}</strong></p>
      <ul className="sfide-elenco">
        {sfide.map((s) => <li key={s.id} className={fatte.has(s.id) ? 'sfida-ok' : ''}>{fatte.has(s.id) ? '✓ ' : ''}{K.nomi[s.id as keyof typeof K.nomi]}</li>)}
      </ul>
      <div className="colore-banco">
        <div className="colore-comandi">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <p className="piccolo"><strong>{K.componenti[modo][i]}</strong></p>
              <div className="gruppo-scelte" role="group" aria-label={K.componenti[modo][i]}>
                {LIVELLI.map((v) => (
                  <button key={v} type="button" className="scelta" aria-pressed={terna[i] === v} onClick={() => cambia(i, v)}>{K.livelli[modo][v * 2]}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Cerchi modo={modo} terna={terna} />
      </div>
      <div className="colore-campioni" aria-live="polite">
        <div>
          <span className="colore-campione" style={{ background: esadecimale(colore) }} aria-hidden="true" />
          <span className="piccolo">{K.tuo}</span>
        </div>
        {prossima && (
          <div>
            <span className="colore-campione" style={{ background: esadecimale(mescola(modo, prossima.terna)) }} aria-hidden="true" />
            <span className="piccolo">{fmt(K.daOttenere, { c: K.nomi[prossima.id as keyof typeof K.nomi] })}</span>
          </div>
        )}
      </div>
      <p className={finite ? 'esito esito-ok' : 'esito'}>{finite ? K.finite[modo] : K.consigli[modo]}</p>
    </section>
  );
}

export default function Colore({ onCompletata }: PropsAttivita<AttivitaDi<'colore'>>) {
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const riuscita = (id: string) => setFatte((f) => new Set(f).add(id));
  useEffect(() => {
    if (fatte.size === SFIDE.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fatte]);
  return (
    <div className="colore">
      <Parte modo="luci" fatte={fatte} onRiuscita={riuscita} />
      <Parte modo="inchiostri" fatte={fatte} onRiuscita={riuscita} />
      <p className="tenue piccolo leggibile">{K.spiega}</p>
    </div>
  );
}
