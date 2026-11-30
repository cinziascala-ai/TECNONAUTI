// Area docente: accesso con PIN, modalità LIM, stato delle tappe, controllo dei contenuti.
import { useState } from 'react';
import { Link } from 'react-router';
import { T, config, fmt } from '../config';
import { catalogo, controllaTutto, erroriPremi, visibilePerStudenti } from '../contenuti/carica';
import type { ErroreContenuto } from '../contenuti/valida';
import { ErroriContenuto } from '../componenti/ErroriContenuto';
import { formattaData } from '../componenti/SchedaTappa';
import { Icona } from '../componenti/Icone';
import { entraDocente, esciDocente, impostaLim, useSessione } from '../stato/sessione';
import { invioAttivo } from '../quiz/invio';

function Accesso() {
  const [pin, setPin] = useState('');
  const [errore, setErrore] = useState(false);
  return (
    <form
      className="scheda pila accesso-docente"
      onSubmit={(e) => {
        e.preventDefault();
        if (pin.trim() === String(config.pinDocente)) entraDocente();
        else setErrore(true);
      }}
    >
      <label className="campo">
        {T.docente.pin}
        <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => { setPin(e.target.value); setErrore(false); }} aria-invalid={errore} aria-describedby="nota-pin" />
      </label>
      {errore && <p className="avviso avviso-errore" role="alert">{T.docente.pinErrato}</p>}
      <div>
        <button type="submit" className="pulsante pulsante-primario">
          <Icona nome="lucchetto" /> {T.docente.entra}
        </button>
      </div>
      <p id="nota-pin" className="piccolo tenue">{T.docente.nota}</p>
    </form>
  );
}

export default function Docente() {
  const { docente, lim } = useSessione();
  const [controllo, setControllo] = useState<ErroreContenuto[] | null>(null);
  const [inCorso, setInCorso] = useState(false);

  if (!docente) {
    return (
      <div className="contenitore">
        <div className="titolo-pagina">
          <h1>{T.docente.titolo}</h1>
        </div>
        <Accesso />
      </div>
    );
  }

  return (
    <div className="contenitore pila">
      <div className="titolo-pagina riga-spazio">
        <h1>{T.docente.titolo}</h1>
        <button type="button" className="pulsante" onClick={esciDocente}>
          {T.docente.esci}
        </button>
      </div>

      <section className="scheda">
        <div className="interruttore-riga">
          <label htmlFor="lim">
            <strong>
              <Icona nome="lavagna" /> {T.docente.lim}
            </strong>
            <span className="aiuto piccolo tenue" style={{ display: 'block' }}>
              {T.docente.limSpiegazione}
            </span>
          </label>
          <input id="lim" type="checkbox" checked={lim} onChange={(e) => impostaLim(e.target.checked)} />
        </div>
        <div className="interruttore-riga">
          <span>
            <strong>{T.docente.risultati}</strong>
            <span className="aiuto piccolo tenue" style={{ display: 'block' }}>
              {invioAttivo ? T.docente.risultatiAttivo : T.docente.risultatiNonAttivo}
            </span>
          </span>
          <span className={`chip ${invioAttivo ? 'chip-ok' : 'chip-attenzione'}`}>{invioAttivo ? 'ON' : 'OFF'}</span>
        </div>
      </section>

      <section className="scheda riga-spazio">
        <div>
          <h2>Nuova grafica (Fase 2)</h2>
          <p className="tenue piccolo">Confronta le due proposte di stile prima di sceglierne una.</p>
        </div>
        <Link className="pulsante pulsante-primario" to="/anteprima-stili">
          Apri l'anteprima degli stili
        </Link>
      </section>

      <section className="scheda">
        <h2>{T.docente.tappe}</h2>
        <p className="piccolo tenue">{T.docente.visibilitaComeCambiare}</p>
        <div className="tabella-scorri">
          <table className="tabella-docente">
            <thead>
              <tr>
                <th scope="col">Tappa</th>
                <th scope="col">Classe</th>
                <th scope="col">Studenti</th>
                <th scope="col">File</th>
                <th scope="col"><span className="solo-lettore">{T.docente.apri}</span></th>
              </tr>
            </thead>
            <tbody>
              {catalogo.map((v) => {
                const t = v.tappa;
                const gravi = v.errori.filter((e) => e.gravita === 'errore').length;
                return (
                  <tr key={v.chiave}>
                    <td>
                      <strong>{t?.titolo ?? v.chiave}</strong>
                      <div className="piccolo tenue">{t ? `${t.luogo.nome} · ${t.area}` : <code>{v.chiave}</code>}</div>
                    </td>
                    <td>{t ? `${t.classe}ª` : '—'}</td>
                    <td>
                      {t ? (
                        visibilePerStudenti(t) ? (
                          <span className="chip chip-ok">{T.docente.visibile}</span>
                        ) : t.dataSblocco ? (
                          <span className="chip chip-attenzione">{fmt(T.docente.programmata, { data: formattaData(t.dataSblocco) })}</span>
                        ) : (
                          <span className="chip">{T.docente.nascosta}</span>
                        )
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{gravi ? <span className="chip chip-attenzione">{gravi} {T.docente.errore.toLowerCase()}</span> : <span className="chip chip-ok">✓</span>}</td>
                    <td>
                      <Link className="pulsante pulsante-piccolo" to={`/tappa/${v.chiave}`}>
                        {T.docente.apri}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="scheda pila">
        <h2>{T.docente.controlla}</h2>
        <div>
          <button
            type="button"
            className="pulsante"
            disabled={inCorso}
            onClick={async () => {
              setInCorso(true);
              setControllo(await controllaTutto());
              setInCorso(false);
            }}
          >
            {inCorso ? T.docente.controllando : T.docente.controlla}
          </button>
        </div>
        {controllo && (controllo.length === 0 ? <p className="avviso avviso-ok">{T.docente.nessunErrore}</p> : <ErroriContenuto errori={controllo} titolo={fmt(T.docente.erroriTrovati, { n: controllo.length })} />)}
        {!controllo && erroriPremi.length > 0 && <ErroriContenuto errori={erroriPremi} />}
      </section>
    </div>
  );
}
