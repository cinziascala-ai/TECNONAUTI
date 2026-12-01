// Gioco "Indovina la parola": dalla definizione, una lettera alla volta. Ogni parola indovinata fa partire un razzo.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { normalizzaParola } from './parole';

const P = T.attivita.parole;
const TASTI = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function Razzo({ errori, max, partito }: { errori: number; max: number; partito: boolean }) {
  return (
    <svg viewBox="0 -60 120 230" className={`razzo ${partito ? 'parte' : ''}`} role="img" aria-label={partito ? P.razzoPartito : fmt(P.tentativi, { n: max - errori })}>
      <rect x="10" y="150" width="100" height="10" fill="#8a7656" />
      <g className="razzo-corpo">
        <path d="M60 18 C78 40 80 80 76 118 H44 C40 80 42 40 60 18 Z" fill="#f3efe6" stroke="#3b2f2a" strokeWidth="2.5" />
        <circle cx="60" cy="62" r="10" fill="#5b9bc0" stroke="#3b2f2a" strokeWidth="2.5" />
        <path d="M44 100 L30 128 H46 Z M76 100 L90 128 H74 Z" fill="#a8432f" stroke="#3b2f2a" strokeWidth="2" />
        {partito && <path d="M48 120 Q60 165 72 120 Z" fill="#f0a35e" />}
      </g>
      {/* spie: una si spegne per ogni lettera sbagliata */}
      {Array.from({ length: max }, (_, i) => (
        <circle key={i} cx={20 + (i * 80) / Math.max(1, max - 1)} cy="166" r="3.5" fill={i < max - errori ? '#5f9f58' : '#a8432f'} />
      ))}
    </svg>
  );
}

export default function Indovina({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'indovina'>>) {
  const [k, setK] = useState(0);
  const [lettere, setLettere] = useState<Set<string>>(new Set());
  const [risultati, setRisultati] = useState<boolean[]>([]);
  const fatto = useRef(false);
  const voce = attivita.parole[k];
  const parola = normalizzaParola(voce.parola);
  const errori = [...lettere].filter((l) => !parola.includes(l)).length;
  const vinta = [...parola].every((l) => lettere.has(l));
  const persa = errori >= attivita.errori;
  const finita = vinta || persa;
  const ultima = k === attivita.parole.length - 1;

  useEffect(() => {
    if (!finita || risultati.length > k) return;
    const r = [...risultati, vinta];
    setRisultati(r);
    if (r.length === attivita.parole.length && r.filter(Boolean).length * 2 >= r.length && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finita]);

  function prova(l: string) {
    if (finita || lettere.has(l)) return;
    setLettere(new Set(lettere).add(l));
  }
  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea, select')) return;
      const l = e.key.toUpperCase();
      if (/^[A-Z]$/.test(l)) prova(l);
    };
    window.addEventListener('keydown', tasto);
    return () => window.removeEventListener('keydown', tasto);
  });
  function prossima() {
    setK(ultima ? 0 : k + 1);
    setLettere(new Set());
    if (ultima) setRisultati([]);
  }
  // la parola come la si vede: le lettere della voce originale (con spazi e apostrofi) e le caselle vuote
  let q = 0;
  const caselle = [...voce.parola].map((ch, i) => {
    const n = normalizzaParola(ch);
    if (!n) return <span key={i} className="separatore">{ch === ' ' ? ' ' : ch}</span>;
    const l = parola[q++];
    const vista = lettere.has(l) || persa;
    return (
      <span key={i} className={`casella-lettera ${persa && !lettere.has(l) ? 'mancata' : ''}`}>
        {vista ? l : ''}
      </span>
    );
  });

  return (
    <div className="indovina">
      <div className="indovina-corpo">
        <Razzo errori={errori} max={attivita.errori} partito={vinta} />
        <div>
          <p className="tenue piccolo">{fmt(P.parolaN, { n: k + 1, tot: attivita.parole.length })}</p>
          <p className="sfida-testo"><strong>{voce.definizione}</strong></p>
          <p className="parola-da-indovinare" aria-label={fmt(P.lettereParola, { n: parola.length })}>{caselle}</p>
          <p className="tenue piccolo" aria-live="polite">
            {vinta ? P.indovinata : persa ? fmt(P.persa, { p: voce.parola }) : fmt(P.tentativi, { n: attivita.errori - errori })}
          </p>
        </div>
      </div>
      <div className="tastiera-lettere" role="group" aria-label={P.tastiera}>
        {TASTI.map((l) => (
          <button key={l} type="button" className={`tasto-lettera ${lettere.has(l) ? (parola.includes(l) ? 'giusta' : 'sbagliata') : ''}`} disabled={lettere.has(l) || finita} onClick={() => prova(l)}>
            {l}
          </button>
        ))}
      </div>
      {finita && (
        <button type="button" className="pulsante pulsante-primario" onClick={prossima}>
          {ultima ? P.ricomincia : P.prossima}
        </button>
      )}
      <p className="esito" role="status">{fmt(P.punteggio, { n: risultati.filter(Boolean).length, tot: risultati.length })}</p>
    </div>
  );
}
