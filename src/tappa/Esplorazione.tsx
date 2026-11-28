// Esplorazione: punti interattivi nella scena che aprono parti della teoria.
import { useState } from 'react';
import { T, fmt } from '../config';
import type { Tappa } from '../contenuti/schemi';
import type { Teoria } from '../contenuti/teoria';
import { Modale } from '../componenti/Modale';
import { Icona } from '../componenti/Icone';
import { segnaEsplorato, useProgressi } from '../stato/progressi';
import { Scena } from './Scena';
import { SezioneTeoria } from './VistaTeoria';

const NESSUNO: string[] = [];

export function Esplorazione({ tappa, teoria, chiaveTappa, onFine }: { tappa: Tappa; teoria?: Teoria; chiaveTappa: string; onFine: () => void }) {
  const esplorati = useProgressi((s) => s.tappe[chiaveTappa]?.esplorati ?? NESSUNO);
  const [aperto, setAperto] = useState<number | null>(null);
  const punti = tappa.esplorazione;
  const punto = aperto !== null ? punti[aperto] : undefined;
  const sezione = punto && teoria?.sezioni.find((s) => s.id === punto.sezione);
  const fatti = punti.filter((p) => esplorati.includes(p.sezione)).length;

  if (!punti.length) {
    return (
      <div className="scheda centro">
        <p>{T.esplora.nessuno}</p>
        <button type="button" className="pulsante pulsante-primario" onClick={onFine}>
          {T.tappa.passi.teoria} <Icona nome="destra" />
        </button>
      </div>
    );
  }

  return (
    <div className="esplorazione">
      <p>{T.esplora.intro}</p>
      <Scena tappa={tappa} chiaveTappa={chiaveTappa}>
        {punti.map((p, i) => {
          const visto = esplorati.includes(p.sezione);
          return (
            <button
              key={i}
              type="button"
              className={`punto-esplora ${visto ? 'visto' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onClick={() => {
                setAperto(i);
                segnaEsplorato(chiaveTappa, p.sezione);
              }}
            >
              <span className="punto-cerchio" aria-hidden="true">
                {visto ? <Icona nome="check" dimensione={18} /> : i + 1}
              </span>
              <span className="punto-etichetta">{p.etichetta}</span>
            </button>
          );
        })}
      </Scena>
      <div className="riga-spazio" style={{ marginTop: '1rem' }}>
        <p className="tenue" aria-live="polite">
          {fatti === punti.length ? T.esplora.tutti : fmt(T.esplora.scoperti, { n: fatti, tot: punti.length })}
        </p>
        <button type="button" className={`pulsante ${fatti === punti.length ? 'pulsante-primario' : ''}`} onClick={onFine}>
          {T.tappa.passi.teoria} <Icona nome="destra" />
        </button>
      </div>
      <Modale aperta={aperto !== null} titolo={punto?.etichetta ?? ''} onChiudi={() => setAperto(null)}>
        {sezione ? <SezioneTeoria sezione={sezione} chiaveTappa={chiaveTappa} livelloTitolo={3} /> : <p className="tenue">{T.generale.caricamento}</p>}
      </Modale>
    </div>
  );
}
