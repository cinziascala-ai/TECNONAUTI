// Esperimento "Leggere l'etichetta": confronta le etichette di quattro prodotti e rispondi alle domande.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { DOMANDE, PRODOTTI, corretta, perPorzione, type Prodotto, type Valori } from './prodotti';

const E = T.attivita.etichetta;
const RIGHE: (keyof Valori)[] = ['energia', 'grassi', 'saturi', 'carboidrati', 'zuccheri', 'fibre', 'proteine', 'sale'];
const num = (v: number) => String(v).replace('.', ',');

function Etichetta({ p, scelto, onScegli }: { p: Prodotto; scelto: boolean; onScegli?: () => void }) {
  return (
    <article className={`etichetta-prodotto ${scelto ? 'scelto' : ''}`}>
      <button type="button" className="etichetta-testa" onClick={onScegli} disabled={!onScegli} aria-pressed={scelto}>
        <span className="etichetta-icona">{p.icona}</span>
        <strong>{E.nomi[p.id as keyof typeof E.nomi]}</strong>
        <span className="tenue piccolo">{fmt(E.peso, { g: p.peso })}</span>
      </button>
      <p className="piccolo">
        <strong>{E.ingredienti}:</strong>{' '}
        {p.ingredienti.map((i, k) => (
          <span key={i.nome}>{i.allergene ? <strong>{i.nome.toUpperCase()}</strong> : i.nome}{k < p.ingredienti.length - 1 ? ', ' : '.'}</span>
        ))}
      </p>
      <table className="tabella-valori piccolo">
        <thead>
          <tr><th>{E.valori}</th><th>{E.per100}</th><th>{fmt(E.perPorzione, { g: p.porzione })}</th></tr>
        </thead>
        <tbody>
          {RIGHE.map((r) => (
            <tr key={r} className={r === 'saturi' || r === 'zuccheri' ? 'sottovoce' : ''}>
              <td>{E.voci[r]}</td>
              <td>{num(p.valori[r])}{r === 'energia' ? ' kcal' : ' g'}</td>
              <td>{num(perPorzione(p, p.valori[r]))}{r === 'energia' ? ' kcal' : ' g'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="piccolo">{p.data.tipo === 'entro' ? fmt(E.entro, { d: p.data.quando }) : fmt(E.preferibilmente, { d: p.data.quando })}</p>
    </article>
  );
}

export default function Etichette({ onCompletata }: PropsAttivita<AttivitaDi<'etichetta-alimentare'>>) {
  const [k, setK] = useState(0);
  const [scelti, setScelti] = useState<string[]>([]);
  const [opzione, setOpzione] = useState<number | null>(null);
  const [risolte, setRisolte] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState('');
  const fatto = useRef(false);
  const d = DOMANDE[k];
  useEffect(() => {
    if (risolte.size === DOMANDE.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [risolte]);

  function vai(i: number) {
    setK(i);
    setScelti([]);
    setOpzione(null);
    setMsg('');
  }
  function scegli(id: string) {
    setMsg('');
    if (d.tipo === 'prodotti') setScelti((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
    else setScelti([id]);
  }
  function controlla() {
    const r = d.tipo === 'opzioni' ? (opzione ?? -1) : d.tipo === 'prodotti' ? scelti : scelti[0];
    if (corretta(d, r)) {
      setRisolte(new Set(risolte).add(d.id));
      setMsg(`${E.giusto} ${E.spiegazioni[d.id as keyof typeof E.spiegazioni]}`);
    } else setMsg(E.riprova);
  }
  const daScegliere = d.tipo !== 'opzioni';
  return (
    <div className="etichette">
      <div className="gruppo-scelte" role="group" aria-label={E.domande}>
        {DOMANDE.map((x, i) => (
          <button key={x.id} type="button" className="scelta" aria-pressed={k === i} onClick={() => vai(i)}>{risolte.has(x.id) ? '✓ ' : ''}{fmt(E.domanda, { n: i + 1 })}</button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{E.testi[d.id as keyof typeof E.testi]}</strong> {daScegliere && <span className="tenue piccolo">{d.tipo === 'prodotti' ? E.sceglineTanti : E.sceglineUno}</span>}</p>
      {d.tipo === 'opzioni' && (
        <div className="gruppo-scelte" role="group" aria-label={E.risposte}>
          {d.opzioni.map((o, i) => (
            <button key={o} type="button" className="scelta" aria-pressed={opzione === i} onClick={() => { setOpzione(i); setMsg(''); }}>{o}</button>
          ))}
        </div>
      )}
      <div className="etichette-griglia">
        {PRODOTTI.map((p) => (
          <Etichetta key={p.id} p={p} scelto={scelti.includes(p.id)} onScegli={daScegliere ? () => scegli(p.id) : undefined} />
        ))}
      </div>
      <div className="riga">
        <button type="button" className="pulsante pulsante-primario" onClick={controlla}>{E.controlla}</button>
        {risolte.has(d.id) && k < DOMANDE.length - 1 && <button type="button" className="pulsante" onClick={() => vai(k + 1)}>{E.prossima}</button>}
      </div>
      <p className={`esito ${msg.startsWith(E.giusto) ? 'esito-ok' : ''}`} role="status" aria-live="polite">{msg}</p>
      <p className="tenue piccolo">{fmt(E.risolte, { n: risolte.size, tot: DOMANDE.length })}</p>
    </div>
  );
}
