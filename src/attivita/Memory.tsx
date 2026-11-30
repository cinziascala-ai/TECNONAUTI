// Gioco "Memory": trova le coppie (termine–definizione, oggetto–materiale…).
import { useMemo, useState } from 'react';
import type { AttivitaDi } from '../contenuti/schemi';
import { T, fmt } from '../config';
import { mescola, type PropsAttivita } from './registro';
import { reagisci } from '../avatar2/reazioni';

interface Carta {
  id: number;
  coppia: number;
  testo: string;
  lato: 'a' | 'b';
}

export default function Memory({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'memory'>>) {
  const [partita, setPartita] = useState(0);
  const carte = useMemo<Carta[]>(
    () => mescola(attivita.coppie.flatMap((c, i) => [{ id: i * 2, coppia: i, testo: c.a, lato: 'a' as const }, { id: i * 2 + 1, coppia: i, testo: c.b, lato: 'b' as const }])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attivita, partita],
  );
  const [girate, setGirate] = useState<number[]>([]);
  const [trovate, setTrovate] = useState<number[]>([]);
  const [mosse, setMosse] = useState(0);
  const finita = trovate.length === attivita.coppie.length;

  function gira(c: Carta) {
    if (girate.includes(c.id) || trovate.includes(c.coppia) || girate.length === 2) return;
    const nuove = [...girate, c.id];
    setGirate(nuove);
    if (nuove.length === 2) {
      setMosse((m) => m + 1);
      const [x, y] = nuove.map((id) => carte.find((k) => k.id === id)!);
      if (x.coppia === y.coppia) {
        const t = [...trovate, x.coppia];
        reagisci('gioia', 1200);
        setTrovate(t);
        setGirate([]);
        if (t.length === attivita.coppie.length) onCompletata();
      } else window.setTimeout(() => setGirate([]), 1300);
    }
  }

  const colonne = carte.length <= 8 ? 4 : carte.length <= 12 ? 4 : 6;
  return (
    <div className="memory">
      <div className="riga-spazio" aria-live="polite">
        <span>{fmt(T.attivita.memory.coppie, { n: trovate.length, tot: attivita.coppie.length })}</span>
        <span className="tenue">{fmt(T.attivita.memory.mosse, { n: mosse })}</span>
      </div>
      <div className="memory-griglia" style={{ ['--colonne' as string]: colonne }}>
        {carte.map((c, i) => {
          const visibile = girate.includes(c.id) || trovate.includes(c.coppia);
          return (
            <button
              key={c.id}
              type="button"
              className={`memory-carta ${visibile ? 'girata' : ''} ${trovate.includes(c.coppia) ? 'trovata' : ''} lato-${c.lato}`}
              onClick={() => gira(c)}
              aria-label={visibile ? c.testo : `${fmt(T.attivita.memory.carta, { n: i + 1 })}, ${T.attivita.memory.coperta}`}
            >
              <span className="memory-fronte" aria-hidden={!visibile}>{c.testo}</span>
              <span className="memory-retro" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {finita && (
        <div className="riga">
          <p className="avviso avviso-ok">{fmt(T.attivita.memory.fine, { mosse })}</p>
          <button type="button" className="pulsante" onClick={() => { setPartita((p) => p + 1); setTrovate([]); setGirate([]); setMosse(0); }}>
            {T.generale.ricomincia}
          </button>
        </div>
      )}
    </div>
  );
}
