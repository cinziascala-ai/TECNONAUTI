import { useEffect, useState } from 'react';
import { T } from '../config';
import { cambiaImpostazioni, useImpostazioni } from '../stato/impostazioni';
import { leggiTesto, sintesiDisponibile, useVoci } from '../narrazione/narratore';
import { azzeraProgressi } from '../stato/progressi';
import { salvaStudente, useProfilo } from '../stato/profilo';
import { mostraAvviso } from '../componenti/Avvisi';
import { Icona } from '../componenti/Icone';

type EventoInstallazione = Event & { prompt: () => Promise<void> };

export default function Impostazioni() {
  const imp = useImpostazioni();
  const voci = useVoci();
  const studente = useProfilo((s) => s.studente);
  const [installa, setInstalla] = useState<EventoInstallazione | null>(null);
  useEffect(() => {
    const f = (e: Event) => {
      e.preventDefault();
      setInstalla(e as EventoInstallazione);
    };
    window.addEventListener('beforeinstallprompt', f);
    return () => window.removeEventListener('beforeinstallprompt', f);
  }, []);

  return (
    <div className="contenitore impostazioni">
      <div className="titolo-pagina">
        <h1>{T.impostazioni.titolo}</h1>
      </div>
      <div className="griglia griglia-2">
        <section className="scheda">
          <h2>{T.impostazioni.lettura}</h2>
          <div className="interruttore-riga">
            <label htmlFor="dim">{T.impostazioni.dimensioneTesto}</label>
            <div className="riga">
              <button type="button" className="pulsante pulsante-icona" aria-label="A−" onClick={() => cambiaImpostazioni({ dimensioneTesto: Math.max(0.85, +(imp.dimensioneTesto - 0.1).toFixed(2)) })}>
                A−
              </button>
              <input id="dim" type="range" min={0.85} max={1.8} step={0.05} value={imp.dimensioneTesto} onChange={(e) => cambiaImpostazioni({ dimensioneTesto: Number(e.target.value) })} aria-valuetext={`${Math.round(imp.dimensioneTesto * 100)}%`} />
              <button type="button" className="pulsante pulsante-icona" aria-label="A+" onClick={() => cambiaImpostazioni({ dimensioneTesto: Math.min(1.8, +(imp.dimensioneTesto + 0.1).toFixed(2)) })}>
                A+
              </button>
            </div>
          </div>
          <div className="interruttore-riga">
            <label htmlFor="font">{T.impostazioni.font}</label>
            <select id="font" value={imp.font} onChange={(e) => cambiaImpostazioni({ font: e.target.value as typeof imp.font })}>
              <option value="predefinito">{T.impostazioni.fontPredefinito}</option>
              <option value="atkinson">{T.impostazioni.fontAtkinson}</option>
              <option value="opendyslexic">{T.impostazioni.fontOpenDyslexic}</option>
            </select>
          </div>
          <div className="interruttore-riga">
            <label htmlFor="contrasto">{T.impostazioni.altoContrasto}</label>
            <input id="contrasto" type="checkbox" checked={imp.altoContrasto} onChange={(e) => cambiaImpostazioni({ altoContrasto: e.target.checked })} />
          </div>
          <div className="interruttore-riga">
            <label htmlFor="ridotte">{T.impostazioni.animazioniRidotte}</label>
            <input id="ridotte" type="checkbox" checked={imp.animazioniRidotte} onChange={(e) => cambiaImpostazioni({ animazioniRidotte: e.target.checked })} />
          </div>
        </section>

        <section className="scheda">
          <h2>{T.impostazioni.narrazione}</h2>
          {!sintesiDisponibile && <p className="avviso">{T.narrazione.nonDisponibile}</p>}
          <div className="interruttore-riga">
            <label htmlFor="auto">
              {T.impostazioni.narrazioneAutomatica}
              <span className="aiuto piccolo tenue" style={{ display: 'block' }}>
                {T.impostazioni.narrazioneSpiegazione}
              </span>
            </label>
            <input id="auto" type="checkbox" checked={imp.narrazioneAutomatica} onChange={(e) => cambiaImpostazioni({ narrazioneAutomatica: e.target.checked })} />
          </div>
          <div className="interruttore-riga">
            <label htmlFor="voce">{T.impostazioni.voce}</label>
            <select id="voce" value={imp.voce ?? ''} onChange={(e) => cambiaImpostazioni({ voce: e.target.value || null })}>
              <option value="">{T.impostazioni.voceAuto}</option>
              {voci.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          {sintesiDisponibile && voci.length === 0 && <p className="piccolo tenue">{T.impostazioni.nessunaVoce}</p>}
          <div className="interruttore-riga">
            <label htmlFor="vel">{T.impostazioni.velocita}</label>
            <input id="vel" type="range" min={0.5} max={1.8} step={0.1} value={imp.velocita} onChange={(e) => cambiaImpostazioni({ velocita: Number(e.target.value) })} aria-valuetext={`${imp.velocita}×`} />
          </div>
          <button type="button" className="pulsante" disabled={!sintesiDisponibile} onClick={() => leggiTesto(T.impostazioni.fraseProva)}>
            <Icona nome="altoparlante" /> {T.impostazioni.prova}
          </button>
        </section>

        <section className="scheda">
          <h2>{T.impostazioni.dati}</h2>
          <p className="piccolo tenue">{T.impostazioni.datiSpiegazione}</p>
          <div className="griglia griglia-2">
            <label className="campo">
              {T.quiz.nome}
              <input type="text" value={studente.nome} maxLength={40} autoComplete="given-name" onChange={(e) => salvaStudente({ ...studente, nome: e.target.value })} />
            </label>
            <label className="campo">
              {T.quiz.cognome}
              <input type="text" value={studente.cognome} maxLength={40} autoComplete="family-name" onChange={(e) => salvaStudente({ ...studente, cognome: e.target.value })} />
            </label>
            <label className="campo">
              {T.quiz.classe}
              <input type="text" value={studente.classe} maxLength={10} onChange={(e) => salvaStudente({ ...studente, classe: e.target.value.toUpperCase() })} />
            </label>
          </div>
          <hr className="separatore" />
          <button
            type="button"
            className="pulsante"
            onClick={() => {
              if (window.confirm(T.impostazioni.confermaCancella)) {
                azzeraProgressi();
                mostraAvviso(T.impostazioni.cancellati, 'check');
              }
            }}
          >
            {T.impostazioni.cancellaDati}
          </button>
        </section>

        {installa && (
          <section className="scheda">
            <h2>{T.impostazioni.installa}</h2>
            <p>{T.impostazioni.installaSpiegazione}</p>
            <button type="button" className="pulsante pulsante-primario" onClick={() => installa.prompt().then(() => setInstalla(null))}>
              {T.impostazioni.installa}
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
