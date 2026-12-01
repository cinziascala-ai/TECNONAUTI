// Esperimento "Il materiale giusto": per ogni progetto scegliere il materiale che soddisfa tutti i requisiti.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { MATERIALI, PROGETTI, adatto, type Materiale } from './futuro';

const K = T.attivita.materialiFuturo;
const num = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

function Punti({ valore, etichetta }: { valore: number; etichetta: string }) {
  return (
    <span className="materiali-punti" role="img" aria-label={fmt(K.suCinque, { e: etichetta, n: valore })}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= valore ? 'pieno' : ''} />)}
    </span>
  );
}

function Scheda({ m }: { m: Materiale }) {
  return (
    <dl className="materiali-scheda">
      <dt>{K.proprieta.densita}</dt><dd>{fmt(K.densita, { d: num(m.densita) })}</dd>
      <dt>{K.proprieta.resistenza}</dt><dd><Punti valore={m.resistenza} etichetta={K.proprieta.resistenza} /></dd>
      <dt>{K.proprieta.rigidita}</dt><dd><Punti valore={m.rigidita} etichetta={K.proprieta.rigidita} /></dd>
      <dt>{K.proprieta.isolamento}</dt><dd><Punti valore={m.isolamento} etichetta={K.proprieta.isolamento} /></dd>
      <dt>{K.proprieta.costo}</dt><dd>{'€'.repeat(m.costo)}</dd>
      <dt>{K.proprieta.riciclabile}</dt><dd>{m.riciclabile ? K.si : K.no}</dd>
      <dt>{K.proprieta.memoria}</dt><dd>{m.memoria ? K.si : K.no}</dd>
    </dl>
  );
}

export default function MaterialiFuturo({ onCompletata }: PropsAttivita<AttivitaDi<'materiali-futuro'>>) {
  const [progetto, setProgetto] = useState(PROGETTI[0].id);
  const [scelte, setScelte] = useState<Record<string, string>>({});
  const fatto = useRef(false);
  const p = PROGETTI.find((x) => x.id === progetto)!;
  const scelto = MATERIALI.find((m) => m.id === scelte[progetto]);
  const riusciti = PROGETTI.filter((x) => scelte[x.id] && adatto(x, MATERIALI.find((m) => m.id === scelte[x.id])!));
  useEffect(() => {
    if (riusciti.length === PROGETTI.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riusciti.length]);
  const scegli = (id: string) => {
    setScelte((s) => ({ ...s, [progetto]: id }));
    if (adatto(p, MATERIALI.find((m) => m.id === id)!)) reagisci('gioia', 1000);
  };
  const testoProgetto = K.progetti[progetto as keyof typeof K.progetti];

  return (
    <div className="materiali-futuro">
      <p className="sfida-testo"><strong>{K.sfida}</strong></p>
      <div className="gruppo-scelte" role="group" aria-label={K.iProgetti}>
        {PROGETTI.map((x) => (
          <button key={x.id} type="button" className="scelta" aria-pressed={progetto === x.id} onClick={() => setProgetto(x.id)}>
            {riusciti.includes(x) ? '✓ ' : ''}{K.progetti[x.id as keyof typeof K.progetti].nome}
          </button>
        ))}
      </div>
      <div className="leggibile">
        <p>{testoProgetto.descrizione}</p>
        <ul className="sfide-elenco">
          {p.requisiti.map((r) => {
            const ok = scelto ? r.ok(scelto) : false;
            return <li key={r.id} className={ok ? 'sfida-ok' : ''}>{scelto ? (ok ? '✓ ' : '✗ ') : ''}{K.requisiti[r.id as keyof typeof K.requisiti]}</li>;
          })}
        </ul>
      </div>
      <div className="gruppo-scelte" role="group" aria-label={K.iMateriali}>
        {MATERIALI.map((m) => (
          <button key={m.id} type="button" className="scelta" aria-pressed={scelto?.id === m.id} onClick={() => scegli(m.id)}>{K.materiali[m.id as keyof typeof K.materiali].nome}</button>
        ))}
      </div>
      {scelto && (
        <div className="materiali-dettaglio" aria-live="polite">
          <div>
            <p><strong>{K.materiali[scelto.id as keyof typeof K.materiali].nome}</strong></p>
            <p className="piccolo">{K.materiali[scelto.id as keyof typeof K.materiali].cosa}</p>
          </div>
          <Scheda m={scelto} />
        </div>
      )}
      <p className={scelto && adatto(p, scelto) ? 'esito esito-ok' : 'esito'}>
        {riusciti.length === PROGETTI.length ? K.tutti : scelto ? (adatto(p, scelto) ? testoProgetto.giusto : K.nonVa) : K.scegli}
      </p>
    </div>
  );
}
