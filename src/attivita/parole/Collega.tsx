// Gioco "Collega con le linee": si unisce ogni parola alla sua definizione tracciando una linea.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { casualeDa, mescola } from './parole';

const P = T.attivita.parole;
type Punto = { x: number; y: number };

export default function Collega({ attivita, onCompletata, chiaveTappa }: PropsAttivita<AttivitaDi<'collega'>>) {
  const coppie = attivita.coppie;
  const destra = useMemo(() => mescola(coppie.map((_, i) => i), casualeDa(chiaveTappa + attivita.titolo)), [coppie, chiaveTappa, attivita.titolo]);
  const [unite, setUnite] = useState<Set<number>>(new Set());
  const [errore, setErrore] = useState<[number, number] | null>(null);
  const [scelta, setScelta] = useState<number | null>(null); // parola di sinistra scelta (con un tocco)
  const [trascina, setTrascina] = useState<{ da: number; a: Punto } | null>(null);
  const [errori, setErrori] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const sinistri = useRef<(HTMLButtonElement | null)[]>([]);
  const destri = useRef<(HTMLButtonElement | null)[]>([]);
  const [, ridisegna] = useState(0);
  const fatto = useRef(false);

  // le linee si ricalcolano se cambia la larghezza
  useLayoutEffect(() => {
    const o = new ResizeObserver(() => ridisegna((n) => n + 1));
    if (box.current) o.observe(box.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (unite.size === coppie.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unite]);

  const rel = (el: HTMLElement | null | undefined, lato: 'destro' | 'sinistro'): Punto | null => {
    if (!el || !box.current) return null;
    const b = box.current.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: (lato === 'destro' ? r.right : r.left) - b.left, y: r.top + r.height / 2 - b.top };
  };
  function prova(i: number, j: number) {
    setScelta(null);
    if (unite.has(i)) return;
    if (i === j) setUnite((u) => new Set(u).add(i));
    else {
      setErrore([i, j]);
      setErrori((e) => e + 1);
      window.setTimeout(() => setErrore(null), 700);
    }
  }
  function muovi(e: PE<HTMLDivElement>) {
    if (!trascina || !box.current) return;
    const b = box.current.getBoundingClientRect();
    setTrascina({ ...trascina, a: { x: e.clientX - b.left, y: e.clientY - b.top } });
  }
  function rilascia(e: PE<HTMLDivElement>) {
    if (!trascina) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-destra]') as HTMLElement | null;
    if (el) prova(trascina.da, Number(el.dataset.destra));
    setTrascina(null);
  }
  const linea = (a: Punto | null, b: Punto | null, colore: string, key: string, tratteggio?: string) =>
    a && b ? <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colore} strokeWidth="4" strokeLinecap="round" strokeDasharray={tratteggio} /> : null;

  return (
    <div className="collega">
      <p className="tenue piccolo">{P.istruzioniCollega}</p>
      <div className="collega-colonne" ref={box} onPointerMove={muovi} onPointerUp={rilascia} onPointerCancel={() => setTrascina(null)}>
        <svg className="collega-linee" aria-hidden="true">
          {[...unite].map((i) => linea(rel(sinistri.current[i], 'destro'), rel(destri.current[destra.indexOf(i)], 'sinistro'), '#2f7d4f', `u${i}`))}
          {errore && linea(rel(sinistri.current[errore[0]], 'destro'), rel(destri.current[destra.indexOf(errore[1])], 'sinistro'), '#a8432f', 'err')}
          {trascina && linea(rel(sinistri.current[trascina.da], 'destro'), trascina.a, '#c98d1e', 'tr', '8 5')}
        </svg>
        <div className="collega-colonna">
          {coppie.map((c, i) => (
            <button
              key={i}
              ref={(el) => { sinistri.current[i] = el; }}
              type="button"
              className={`collega-voce ${unite.has(i) ? 'fatta' : ''} ${scelta === i ? 'scelta' : ''}`}
              aria-pressed={scelta === i}
              disabled={unite.has(i)}
              onPointerDown={(e) => {
                if (unite.has(i) || !box.current) return;
                const b = box.current.getBoundingClientRect();
                (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
                setTrascina({ da: i, a: { x: e.clientX - b.left, y: e.clientY - b.top } });
              }}
              onClick={() => setScelta(scelta === i ? null : i)}
            >
              {c.sinistra}
              <span className="punto-collega destro" />
            </button>
          ))}
        </div>
        <div className="collega-colonna">
          {destra.map((j, pos) => (
            <button
              key={j}
              ref={(el) => { destri.current[pos] = el; }}
              type="button"
              data-destra={j}
              className={`collega-voce ${unite.has(j) ? 'fatta' : ''}`}
              disabled={unite.has(j)}
              onClick={() => scelta !== null && prova(scelta, j)}
            >
              <span className="punto-collega sinistro" />
              {coppie[j].destra}
            </button>
          ))}
        </div>
      </div>
      <p className="esito" role="status" aria-live="polite">
        {unite.size === coppie.length ? fmt(P.collegatoTutto, { e: errori }) : fmt(P.collegate, { n: unite.size, tot: coppie.length })}
      </p>
    </div>
  );
}
