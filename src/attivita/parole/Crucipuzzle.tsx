// Gioco "Crucipuzzle": le parole sono nascoste nella griglia; si trovano trascinando dalla prima all'ultima lettera.
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { caselleTra, creaCrucipuzzle, trovaNascosta, type Nascosta } from './parole';

const P = T.attivita.parole;
const COLORI = ['#f6c86b', '#9fd3c7', '#f4a6a6', '#b7c7f0', '#c9e4a5', '#e6b8e8', '#f7d6a4', '#a7d8f0', '#d9c7a7', '#c5e1d2', '#f2b5c8', '#cfd8a0'];

export default function Crucipuzzle({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'crucipuzzle'>>) {
  const griglia = useMemo(
    () => creaCrucipuzzle(attivita.parole.map((p) => p.parola), attivita.titolo, { diagonali: attivita.diagonali, rovesciate: attivita.rovesciate }),
    [attivita],
  );
  const [trovate, setTrovate] = useState<Nascosta[]>([]);
  const [inizio, setInizio] = useState<[number, number] | null>(null);
  const [fine, setFine] = useState<[number, number] | null>(null);
  const [msg, setMsg] = useState('');
  const [mostra, setMostra] = useState(false);
  const trascinando = useRef(false);
  const fatto = useRef(false);

  useEffect(() => {
    if (trovate.length === griglia.nascoste.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trovate]);

  const cellaDa = (x: number, y: number): [number, number] | null => {
    const el = document.elementFromPoint(x, y)?.closest('[data-cella]') as HTMLElement | null;
    return el ? (el.dataset.cella!.split(',').map(Number) as [number, number]) : null;
  };
  function chiudi(a: [number, number], b: [number, number]) {
    const sel = caselleTra(a, b);
    setInizio(null);
    setFine(null);
    if (!sel || sel.length < 2) return;
    const n = trovaNascosta(griglia, sel);
    if (n && !trovate.includes(n)) {
      setTrovate([...trovate, n]);
      setMsg(fmt(P.trovata, { p: attivita.parole[n.indice].parola }));
    } else setMsg(P.nonTrovata);
  }
  function giu(e: PE<HTMLDivElement>) {
    const c = cellaDa(e.clientX, e.clientY);
    if (!c) return;
    e.preventDefault();
    if (inizio && !trascinando.current) {
      // secondo tocco: chiude la selezione (modo «tocca e tocca», comodo alla LIM)
      chiudi(inizio, c);
      return;
    }
    trascinando.current = true;
    setInizio(c);
    setFine(c);
  }
  function muovi(e: PE<HTMLDivElement>) {
    if (!trascinando.current) return;
    const c = cellaDa(e.clientX, e.clientY);
    if (c) setFine(c);
  }
  function su() {
    if (!trascinando.current) return;
    trascinando.current = false;
    if (inizio && fine && (inizio[0] !== fine[0] || inizio[1] !== fine[1])) chiudi(inizio, fine);
    // se si è solo toccata una casella, resta come inizio della selezione
  }

  const colore = new Map<string, string>();
  // alla LIM il docente può far vedere dove sono le parole ancora da trovare
  if (mostra) griglia.nascoste.forEach((n) => { for (let q = 0; q < n.parola.length; q++) colore.set(`${n.r + n.dr * q},${n.c + n.dc * q}`, '#eee3c8'); });
  trovate.forEach((n) => {
    for (let q = 0; q < n.parola.length; q++) colore.set(`${n.r + n.dr * q},${n.c + n.dc * q}`, COLORI[n.indice % COLORI.length]);
  });
  const selezione = new Set((inizio && fine && caselleTra(inizio, fine))?.map(([r, c]) => `${r},${c}`) ?? (inizio ? [`${inizio[0]},${inizio[1]}`] : []));

  return (
    <div className="crucipuzzle">
      <p className="tenue piccolo">{attivita.rovesciate ? P.istruzioniCrucipuzzleRovesciate : P.istruzioniCrucipuzzle}</p>
      <div className="crucipuzzle-corpo">
        <div
          className="crucipuzzle-griglia"
          style={{ gridTemplateColumns: `repeat(${griglia.lato}, 1fr)` }}
          onPointerDown={giu}
          onPointerMove={muovi}
          onPointerUp={su}
          onPointerCancel={() => { trascinando.current = false; }}
          role="grid"
          aria-label={P.grigliaLettere}
        >
          {griglia.lettere.map((riga, r) =>
            riga.map((l, c) => {
              const s = `${r},${c}`;
              return (
                <span key={s} data-cella={s} className={`lettera-cruci ${selezione.has(s) ? 'selezionata' : ''}`} style={colore.has(s) ? { background: colore.get(s) } : undefined}>
                  {l}
                </span>
              );
            }),
          )}
        </div>
        <ul className="crucipuzzle-elenco senza-punti">
          {attivita.parole.map((p, i) => {
            const ok = trovate.some((n) => n.indice === i);
            return (
              <li key={i} className={ok ? 'fatta' : ''}>
                <span className="pallino" style={{ background: ok ? COLORI[i % COLORI.length] : undefined }} />
                <strong>{p.parola}</strong>
                {p.definizione && <span className="tenue piccolo"> – {p.definizione}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      {lim && (
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setMostra(!mostra)}>{mostra ? P.nascondiSoluzione : P.soluzione}</button>
      )}
      <p className="esito" role="status" aria-live="polite">
        {trovate.length === griglia.nascoste.length ? P.tutteTrovate : `${msg} ${fmt(P.contaTrovate, { n: trovate.length, tot: griglia.nascoste.length })}`}
      </p>
    </div>
  );
}
