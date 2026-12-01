// Esperimento "Programma il robot": coding a blocchi per uscire da quattro labirinti.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { LIVELLI, contaBlocchi, esegui, trova, type Comando, type Esito, type Posizione } from './robot';

const K = T.attivita.coding;
const L = 44; // pixel per casella
const ICONE: Record<Comando['tipo'], string> = { avanti: '⬆️', sinistra: '↩️', destra: '↪️', ripeti: '🔁' };

/** Il percorso di un blocco dentro il programma: indici successivi, entrando nei «ripeti». */
type Via = number[];

function Griglia({ mappa, pos }: { mappa: string[]; pos: Posizione }) {
  const [gx, gy] = (() => { for (let y = 0; y < mappa.length; y++) { const x = mappa[y].indexOf('G'); if (x >= 0) return [x, y]; } return [0, 0]; })();
  return (
    <svg viewBox={`0 0 ${mappa[0].length * L} ${mappa.length * L}`} className="foglio-coding" role="img" aria-label={fmt(K.posizione, { x: pos.x + 1, y: pos.y + 1 })}>
      {mappa.map((riga, y) => [...riga].map((c, x) => (
        <rect key={`${x}-${y}`} x={x * L} y={y * L} width={L} height={L} fill={c === '#' ? '#5a4a36' : '#f4efe6'} stroke="#d9c7a7" />
      )))}
      <text x={gx * L + L / 2} y={gy * L + L * 0.72} textAnchor="middle" fontSize={L * 0.6}>🏁</text>
      <g transform={`translate(${pos.x * L + L / 2} ${pos.y * L + L / 2}) rotate(${pos.dir * 90})`} style={{ transition: 'transform 0.3s' }}>
        <rect x={-L * 0.32} y={-L * 0.3} width={L * 0.64} height={L * 0.6} rx="6" fill="#5b9bc0" stroke="#3b2f2a" strokeWidth="2" />
        <circle cx={L * 0.12} cy={-L * 0.1} r="3" fill="#fff" />
        <circle cx={L * 0.12} cy={L * 0.1} r="3" fill="#fff" />
        <path d={`M${L * 0.32} 0 l${L * 0.14} 0`} stroke="#3b2f2a" strokeWidth="3" />
      </g>
    </svg>
  );
}

function Programma({ prog, selezionato, onSeleziona, onTogli, onVolte, via = [] }: { prog: Comando[]; selezionato: Via | null; onSeleziona: (v: Via) => void; onTogli: (v: Via) => void; onVolte: (v: Via, d: number) => void; via?: Via }) {
  const uguale = (a: Via | null, b: Via) => !!a && a.length === b.length && a.every((x, i) => x === b[i]);
  return (
    <ol className="programma">
      {prog.map((c, i) => {
        const v = [...via, i];
        return (
          <li key={i} className={`blocco blocco-${c.tipo} ${uguale(selezionato, v) ? 'selezionato' : ''}`}>
            <span className="blocco-testa">
              <button type="button" className="blocco-nome" onClick={() => c.tipo === 'ripeti' && onSeleziona(v)}>{ICONE[c.tipo]} {K.blocchi[c.tipo]}</button>
              {c.tipo === 'ripeti' && (
                <span className="blocco-volte">
                  <button type="button" onClick={() => onVolte(v, -1)} aria-label={K.meno}>−</button>
                  <strong>{c.volte}</strong>
                  <button type="button" onClick={() => onVolte(v, 1)} aria-label={K.piu}>+</button>
                  {K.volte}
                </span>
              )}
              <button type="button" className="blocco-togli" onClick={() => onTogli(v)} aria-label={K.togli}>×</button>
            </span>
            {c.tipo === 'ripeti' && <Programma prog={c.corpo} selezionato={selezionato} onSeleziona={onSeleziona} onTogli={onTogli} onVolte={onVolte} via={v} />}
          </li>
        );
      })}
    </ol>
  );
}

/** Copia del programma con una modifica nel punto indicato. */
function modifica(prog: Comando[], via: Via, f: (lista: Comando[], i: number) => void): Comando[] {
  const copia: Comando[] = JSON.parse(JSON.stringify(prog));
  let lista = copia;
  for (let k = 0; k < via.length - 1; k++) lista = (lista[via[k]] as Extract<Comando, { tipo: 'ripeti' }>).corpo;
  f(lista, via[via.length - 1]);
  return copia;
}

export default function Coding({ onCompletata }: PropsAttivita<AttivitaDi<'coding'>>) {
  const [k, setK] = useState(0);
  const [programmi, setProgrammi] = useState<Comando[][]>(LIVELLI.map(() => []));
  const [dentro, setDentro] = useState<Via | null>(null); // il «ripeti» in cui si aggiungono i blocchi
  const [passo, setPasso] = useState(0);
  const [corsa, setCorsa] = useState<{ passi: Posizione[]; esito: Esito } | null>(null);
  const [risolti, setRisolti] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const liv = LIVELLI[k];
  const prog = programmi[k];
  const [sx, sy] = trova(liv, 'R');
  const pos = corsa?.passi[Math.min(passo, corsa.passi.length - 1)] ?? { x: sx, y: sy, dir: liv.direzione };

  useEffect(() => {
    if (!corsa || passo >= corsa.passi.length - 1) return;
    const t = window.setTimeout(() => setPasso(passo + 1), 380);
    return () => window.clearTimeout(t);
  }, [corsa, passo]);
  const finita = !!corsa && passo >= corsa.passi.length - 1;
  useEffect(() => {
    if (!finita || corsa?.esito !== 'arrivato' || risolti.has(liv.id)) return;
    const n = new Set(risolti).add(liv.id);
    setRisolti(n);
    if (n.size === LIVELLI.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finita]);

  const cambia = (p: Comando[]) => { setProgrammi(programmi.map((x, i) => (i === k ? p : x))); setCorsa(null); setPasso(0); };
  function aggiungiDentro(tipo: Comando['tipo']) {
    // i blocchi si aggiungono in fondo al programma, oppure dentro il «ripeti» selezionato
    const nuovo: Comando = tipo === 'ripeti' ? { tipo: 'ripeti', volte: 2, corpo: [] } : { tipo };
    if (!dentro) return cambia([...prog, nuovo]);
    const copia: Comando[] = JSON.parse(JSON.stringify(prog));
    let lista = copia;
    for (const i of dentro) lista = (lista[i] as Extract<Comando, { tipo: 'ripeti' }>).corpo;
    lista.push(nuovo);
    cambia(copia);
  }
  const togli = (v: Via) => { cambia(modifica(prog, v, (lista, i) => { lista.splice(i, 1); })); setDentro(null); };
  const volte = (v: Via, d: number) => cambia(modifica(prog, v, (lista, i) => { const c = lista[i]; if (c.tipo === 'ripeti') c.volte = Math.max(2, Math.min(9, c.volte + d)); }));
  const esito = finita ? corsa!.esito : corsa?.esito === 'troppiBlocchi' ? 'troppiBlocchi' : null;

  return (
    <div className="coding">
      <div className="gruppo-scelte" role="group" aria-label={K.livelli}>
        {LIVELLI.map((l, i) => (
          <button key={l.id} type="button" className="scelta" aria-pressed={k === i} onClick={() => { setK(i); setCorsa(null); setPasso(0); setDentro(null); }}>{risolti.has(l.id) ? '✓ ' : ''}{fmt(K.livello, { n: i + 1 })}</button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{K.consegne[liv.id as keyof typeof K.consegne]}</strong> {liv.maxBlocchi && <span className="tenue piccolo">{fmt(K.limite, { n: liv.maxBlocchi })}</span>}</p>
      <div className="coding-banco">
        <Griglia mappa={liv.mappa} pos={pos} />
        <div className="coding-editor">
          <div className="gruppo-scelte" role="group" aria-label={K.palette}>
            {(['avanti', 'sinistra', 'destra', 'ripeti'] as Comando['tipo'][]).map((t) => (
              <button key={t} type="button" className={`scelta blocco-${t}`} onClick={() => aggiungiDentro(t)}>{ICONE[t]} {K.blocchi[t]}</button>
            ))}
          </div>
          <p className="tenue piccolo">{dentro ? K.aggiungiDentro : K.aggiungiFondo} {dentro && <button type="button" className="pulsante-testo" onClick={() => setDentro(null)}>{K.esci}</button>}</p>
          {prog.length ? <Programma prog={prog} selezionato={dentro} onSeleziona={(v) => setDentro(v)} onTogli={togli} onVolte={volte} /> : <p className="tenue">{K.vuoto}</p>}
          <p className="tenue piccolo">{fmt(K.contatore, { n: contaBlocchi(prog) })}</p>
          <div className="riga">
            <button type="button" className="pulsante pulsante-primario" disabled={!prog.length} onClick={() => { setPasso(0); setCorsa(esegui(liv, prog)); }}>▶ {K.esegui}</button>
            <button type="button" className="pulsante" onClick={() => { cambia([]); setDentro(null); }}>{K.cancella}</button>
          </div>
        </div>
      </div>
      <p className={`esito ${esito === 'arrivato' ? 'esito-ok' : ''}`} role="status" aria-live="polite">{esito ? K.esiti[esito] : ''}</p>
    </div>
  );
}
