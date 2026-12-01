// Gioco "Cruciverba": lo schema si costruisce da solo con le parole della tappa.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { creaCruciverba, normalizzaParola, type Posizionata } from './parole';

const P = T.attivita.parole;
const k = (r: number, c: number) => `${r},${c}`;
const celleDi = (p: Posizionata) => Array.from({ length: p.parola.length }, (_, q) => (p.verso === 'o' ? k(p.r, p.c + q) : k(p.r + q, p.c)));

export default function Cruciverba({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'cruciverba'>>) {
  const schema = useMemo(() => creaCruciverba(attivita.parole.map((p) => p.parola)), [attivita.parole]);
  const [scritte, setScritte] = useState<Record<string, string>>({});
  const [attiva, setAttiva] = useState<Posizionata>(schema.parole[0]);
  const [controlla, setControlla] = useState(false);
  const caselle = useRef<Record<string, HTMLInputElement | null>>({});
  const fatto = useRef(false);

  const giuste = [...schema.lettere].every(([s, l]) => scritte[s] === l);
  useEffect(() => {
    if (giuste && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giuste]);

  const paroleDi = (s: string) => schema.parole.filter((p) => celleDi(p).includes(s));
  function vai(s: string) {
    caselle.current[s]?.focus();
  }
  function scegli(p: Posizionata) {
    setAttiva(p);
    vai(celleDi(p).find((s) => !scritte[s]) ?? celleDi(p)[0]);
  }
  function scrivi(s: string, valore: string) {
    const l = normalizzaParola(valore).slice(-1);
    setScritte((v) => ({ ...v, [s]: l }));
    setControlla(false);
    if (!l) return;
    const celle = celleDi(attiva);
    const i = celle.indexOf(s);
    if (i >= 0 && i < celle.length - 1) vai(celle[i + 1]);
  }
  function tasto(s: string, e: React.KeyboardEvent<HTMLInputElement>) {
    const [r, c] = s.split(',').map(Number);
    const sposta = (dr: number, dc: number) => {
      e.preventDefault();
      const t = k(r + dr, c + dc);
      if (schema.lettere.has(t)) vai(t);
    };
    if (e.key === 'ArrowRight') sposta(0, 1);
    else if (e.key === 'ArrowLeft') sposta(0, -1);
    else if (e.key === 'ArrowDown') sposta(1, 0);
    else if (e.key === 'ArrowUp') sposta(-1, 0);
    else if (e.key === 'Backspace' && !scritte[s]) {
      const celle = celleDi(attiva), i = celle.indexOf(s);
      if (i > 0) {
        e.preventDefault();
        setScritte((v) => ({ ...v, [celle[i - 1]]: '' }));
        vai(celle[i - 1]);
      }
    }
  }
  function aiuto() {
    const s = celleDi(attiva).find((x) => scritte[x] !== schema.lettere.get(x));
    if (s) {
      setScritte((v) => ({ ...v, [s]: schema.lettere.get(s)! }));
      vai(s);
    }
  }
  const evidenziate = new Set(celleDi(attiva));
  const numeri = new Map(schema.parole.map((p) => [k(p.r, p.c), p.numero]));
  const definizione = (p: Posizionata) => attivita.parole[p.indice].definizione;
  const lista = (v: 'o' | 'v') =>
    schema.parole
      .filter((p) => p.verso === v)
      .sort((a, b) => a.numero - b.numero)
      .map((p) => {
        const ok = celleDi(p).every((s) => scritte[s] === schema.lettere.get(s));
        return (
          <li key={`${v}${p.numero}`}>
            <button type="button" className={`definizione ${attiva === p ? 'attiva' : ''} ${ok ? 'fatta' : ''}`} onClick={() => scegli(p)}>
              <strong>{p.numero}.</strong> {definizione(p)} <span className="tenue">({p.parola.length})</span>
            </button>
          </li>
        );
      });

  return (
    <div className="cruciverba">
      <div className="cruciverba-corpo">
        <div className="cruciverba-schema" style={{ gridTemplateColumns: `repeat(${schema.colonne}, minmax(1.6rem, 2.3rem))` }} role="grid" aria-label={P.schema}>
          {Array.from({ length: schema.righe }, (_, r) =>
            Array.from({ length: schema.colonne }, (_, c) => {
              const s = k(r, c);
              if (!schema.lettere.has(s)) return <span key={s} className="cella-vuota" />;
              const sbagliata = controlla && scritte[s] && scritte[s] !== schema.lettere.get(s);
              return (
                <label key={s} className={`cella-cruci ${evidenziate.has(s) ? 'evidenziata' : ''} ${sbagliata ? 'sbagliata' : ''}`}>
                  {numeri.has(s) && <span className="numero-cella">{numeri.get(s)}</span>}
                  <input
                    ref={(el) => { caselle.current[s] = el; }}
                    value={scritte[s] ?? ''}
                    maxLength={2}
                    autoCapitalize="characters"
                    autoComplete="off"
                    aria-label={fmt(P.casella, { r: r + 1, c: c + 1 })}
                    onFocus={() => { const ps = paroleDi(s); if (!ps.includes(attiva)) setAttiva(ps[0]); }}
                    onClick={() => { const ps = paroleDi(s); if (ps.length > 1 && ps.includes(attiva)) setAttiva(ps.find((p) => p !== attiva)!); }}
                    onChange={(e) => scrivi(s, e.target.value)}
                    onKeyDown={(e) => tasto(s, e)}
                  />
                </label>
              );
            }),
          )}
        </div>
        <div className="cruciverba-definizioni">
          <h4>{P.orizzontali}</h4>
          <ol className="senza-punti">{lista('o')}</ol>
          <h4>{P.verticali}</h4>
          <ol className="senza-punti">{lista('v')}</ol>
        </div>
      </div>
      <div className="riga">
        <button type="button" className="pulsante" onClick={() => setControlla(true)}>{P.controlla}</button>
        <button type="button" className="pulsante" onClick={aiuto}>{P.aiuto}</button>
        {lim && (
          <button type="button" className="pulsante" onClick={() => setScritte(Object.fromEntries(schema.lettere))}>{P.soluzione}</button>
        )}
      </div>
      <p className="esito" role="status" aria-live="polite">
        {giuste ? P.completato : controlla ? P.controllate : ''}
      </p>
    </div>
  );
}
