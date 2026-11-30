// Prova finale: dati dello studente → domande → riepilogo (PDF e invio opzionale al docente).
import { useMemo, useRef, useState } from 'react';
import type { Quiz, Tappa } from '../contenuti/schemi';
import { immagineTappa } from '../contenuti/media';
import { T, config, fmt } from '../config';
import { Icona } from '../componenti/Icone';
import { Illustrazione } from '../componenti/Illustrazione';
import { PulsanteLeggi } from '../componenti/PulsanteLeggi';
import { mescola } from '../attivita/registro';
import { salvaStudente, useProfilo } from '../stato/profilo';
import { registraProva } from '../stato/progressi';
import { VistaDomanda } from './Domande';
import { codiceControllo, completa, correggi, rispostaVuota, type DatiRiepilogo, type Risposta } from './valutazione';
import { scaricaPdf } from './pdf';
import { datiDaInviare, inviaRisultato, invioAttivo, type EsitoInvio } from './invio';
import { AvatarReattivo, reagisci } from '../avatar2/reazioni';
import { suona } from '../suoni/suoni';

function Riepilogo({ r, onRifai, onTimbro }: { r: DatiRiepilogo; onRifai: () => void; onTimbro: () => void }) {
  const codice = useMemo(() => codiceControllo(r, config.chiaveControllo), [r]);
  const [invio, setInvio] = useState<EsitoInvio | 'in-corso' | null>(null);
  const [pdf, setPdf] = useState(false);
  const messaggi: Record<EsitoInvio, string> = {
    inviato: T.riepilogo.inviato,
    'inviato-non-confermato': T.riepilogo.inviatoNonConfermato,
    'in-coda': T.riepilogo.inCoda,
    errore: T.riepilogo.erroreInvio,
  };
  return (
    <div className="riepilogo pila">
      <div className={`scheda riepilogo-testa ${r.superata ? 'superata' : ''}`}>
        <h2>{T.riepilogo.titolo}</h2>
        <div className="riepilogo-punteggio">
          <span className="riepilogo-percentuale">{r.percentuale}%</span>
          <span>
            {String(r.punteggio).replace('.', ',')} / {r.totale}
          </span>
        </div>
        <p className={r.superata ? 'esito esito-ok' : 'esito esito-no'}>{r.superata ? T.riepilogo.superata : T.riepilogo.nonSuperata}</p>
        <dl className="riepilogo-dati">
          <div><dt>{T.riepilogo.studente}</dt><dd>{r.nome} {r.cognome} · {r.classe}</dd></div>
          <div><dt>{T.riepilogo.tappa}</dt><dd>{r.titoloTappa}</dd></div>
          <div><dt>{T.riepilogo.data}</dt><dd>{new Date(r.data).toLocaleString('it-IT', { dateStyle: 'long', timeStyle: 'short' })}</dd></div>
          <div><dt>{T.riepilogo.codice}</dt><dd><code className="codice">{codice}</code></dd></div>
        </dl>
        <p className="piccolo tenue">{T.riepilogo.codiceSpiegazione}</p>
        <div className="riga">
          <button type="button" className="pulsante pulsante-primario" disabled={pdf} onClick={async () => { setPdf(true); try { await scaricaPdf(r, codice); } finally { setPdf(false); } }}>
            <Icona nome="documento" /> {T.riepilogo.scaricaPdf}
          </button>
          {invioAttivo && (
            <button
              type="button"
              className="pulsante pulsante-secondario"
              disabled={invio === 'in-corso' || invio === 'inviato' || invio === 'inviato-non-confermato'}
              onClick={async () => {
                setInvio('in-corso');
                setInvio(await inviaRisultato(datiDaInviare(r, codice)));
              }}
            >
              <Icona nome="invia" /> {invio === 'in-corso' ? T.riepilogo.inviando : T.riepilogo.invia}
            </button>
          )}
        </div>
        <p className="piccolo tenue">{T.riepilogo.pdfSpiegazione}</p>
        {invio && invio !== 'in-corso' && <p className={`avviso ${invio === 'errore' ? 'avviso-errore' : 'avviso-ok'}`} role="status">{messaggi[invio]}</p>}
      </div>
      <div className="scheda">
        <ol className="riepilogo-risposte">
          {r.risposte.map((x, i) => (
            <li key={i} className={x.punti >= x.max ? 'giusta' : x.punti > 0 ? 'parziale' : 'sbagliata'}>
              <div className="riga-spazio">
                <strong>{x.domanda}</strong>
                <span className="chip">{String(x.punti).replace('.', ',')}/{x.max}</span>
              </div>
              <p className="piccolo">{T.riepilogo.tuaRisposta}: {x.data}</p>
              {x.punti < x.max && <p className="piccolo tenue">{T.riepilogo.corretta}: {x.corretta}</p>}
            </li>
          ))}
        </ol>
      </div>
      <div className="riga">
        <button type="button" className="pulsante" onClick={onRifai}>
          {T.riepilogo.rifai}
        </button>
        {r.superata && (
          <button type="button" className="pulsante pulsante-primario" onClick={onTimbro}>
            <Icona nome="passaporto" /> {T.riepilogo.timbro}
          </button>
        )}
      </div>
    </div>
  );
}

export function Prova({ quiz, tappa, chiaveTappa, onTimbro }: { quiz: Quiz; tappa: Tappa; chiaveTappa: string; onTimbro: () => void }) {
  const studente = useProfilo((s) => s.studente);
  const [dati, setDati] = useState(studente);
  const [fase, setFase] = useState<'dati' | 'domande' | 'fine'>('dati');
  const [tentativo, setTentativo] = useState(0);
  const domande = useMemo(() => (quiz.mescola ? mescola(quiz.domande) : quiz.domande), [quiz, tentativo]); // eslint-disable-line react-hooks/exhaustive-deps
  const [indice, setIndice] = useState(0);
  const [risposte, setRisposte] = useState<Risposta[]>([]);
  const [confermata, setConfermata] = useState(false);
  const [riepilogo, setRiepilogo] = useState<DatiRiepilogo | null>(null);
  const refDomanda = useRef<HTMLDivElement>(null);

  function inizia() {
    if (!dati.nome.trim() || !dati.cognome.trim() || !dati.classe.trim()) return;
    salvaStudente({ nome: dati.nome.trim(), cognome: dati.cognome.trim(), classe: dati.classe.trim().toUpperCase() });
    setRisposte(domande.map((d) => rispostaVuota(d, d.tipo === 'ordinamento' ? mescolaDiverso(d.elementi.length) : undefined)));
    setIndice(0);
    setConfermata(false);
    setFase('domande');
  }

  function termina() {
    const correzioni = domande.map((d, i) => correggi(d, risposte[i]));
    const punteggio = Math.round(correzioni.reduce((s, c) => s + c.punti, 0) * 10) / 10;
    const totale = correzioni.reduce((s, c) => s + c.max, 0);
    const percentuale = totale ? Math.round((punteggio / totale) * 100) : 0;
    const superata = percentuale >= quiz.soglia;
    const s = useProfilo.getState().studente;
    const r: DatiRiepilogo = {
      chiaveTappa,
      titoloTappa: `${tappa.titolo} (${tappa.luogo.nome})`,
      data: new Date().toISOString(),
      nome: s.nome,
      cognome: s.cognome,
      classe: s.classe,
      punteggio,
      totale,
      percentuale,
      superata,
      soglia: quiz.soglia,
      risposte: correzioni.map((c, i) => ({ domanda: domande[i].domanda, data: c.data, corretta: c.corretta, punti: c.punti, max: c.max })),
    };
    registraProva(chiaveTappa, percentuale, superata);
    setRiepilogo(r);
    setFase('fine');
  }

  if (fase === 'dati') {
    return (
      <form className="scheda pila prova-dati" onSubmit={(e) => { e.preventDefault(); inizia(); }}>
        <h2>{quiz.titolo ?? T.quiz.titolo}</h2>
        <p>{T.quiz.intro}</p>
        <p className="piccolo tenue">{T.quiz.datiStudente}</p>
        <div className="griglia griglia-3">
          <label className="campo">
            {T.quiz.nome}
            <input type="text" required value={dati.nome} maxLength={40} autoComplete="given-name" onChange={(e) => setDati({ ...dati, nome: e.target.value })} />
          </label>
          <label className="campo">
            {T.quiz.cognome}
            <input type="text" required value={dati.cognome} maxLength={40} autoComplete="family-name" onChange={(e) => setDati({ ...dati, cognome: e.target.value })} />
          </label>
          <label className="campo">
            {T.quiz.classe}
            <input type="text" required value={dati.classe} maxLength={10} onChange={(e) => setDati({ ...dati, classe: e.target.value })} />
          </label>
        </div>
        <div>
          <button type="submit" className="pulsante pulsante-primario">
            {T.quiz.inizia} <Icona nome="destra" />
          </button>
        </div>
      </form>
    );
  }

  if (fase === 'fine' && riepilogo) {
    return (
      <Riepilogo
        r={riepilogo}
        onTimbro={onTimbro}
        onRifai={() => {
          setTentativo((t) => t + 1);
          setFase('dati');
        }}
      />
    );
  }

  const d = domande[indice];
  const r = risposte[indice];
  const correzione = confermata ? correggi(d, r) : null;
  const ultima = indice === domande.length - 1;
  return (
    <div className="scheda prova">
      <AvatarReattivo outfit={tappa.outfit} riposo="concentrazione" />
      <div className="riga-spazio">
        <span className="chip">{fmt(T.quiz.domanda, { n: indice + 1, tot: domande.length })}</span>
        <div className="barra-progresso prova-barra" aria-hidden="true">
          <span style={{ width: `${((indice + (confermata ? 1 : 0)) / domande.length) * 100}%` }} />
        </div>
      </div>
      <div ref={refDomanda} className="domanda">
        <div className="riga-spazio">
          <h2 className="domanda-testo leggibile">{d.domanda}</h2>
          <PulsanteLeggi bersaglio={refDomanda} piccolo id={`domanda-${indice}`} />
        </div>
        {d.immagine && d.tipo !== 'trascina-immagine' && (
          <div className="domanda-immagine">
            <Illustrazione sorgente={immagineTappa(chiaveTappa, d.immagine)} alt={d.domanda} />
          </div>
        )}
        <VistaDomanda key={`${tentativo}-${indice}`} d={d} r={r} bloccata={confermata} chiaveTappa={chiaveTappa} onCambia={(nuova) => setRisposte(risposte.map((x, i) => (i === indice ? nuova : x)))} />
      </div>
      {correzione && (
        <div className={`avviso ${correzione.punti >= correzione.max ? 'avviso-ok' : correzione.punti > 0 ? '' : 'avviso-errore'}`} role="status" aria-live="polite">
          <strong>{correzione.punti >= correzione.max ? T.quiz.giusta : correzione.punti > 0 ? T.quiz.parziale : T.quiz.sbagliata}</strong>
          {correzione.punti < correzione.max && <p>{fmt(T.quiz.rispostaGiusta, { r: correzione.corretta })}</p>}
          {d.spiegazione && <p>{d.spiegazione}</p>}
        </div>
      )}
      <div className="riga-spazio">
        <span />
        {!confermata ? (
          <button type="button" className="pulsante pulsante-primario" disabled={!completa(r)} onClick={() => { setConfermata(true); const c = correggi(d, r); reagisci(c.punti >= c.max ? 'gioia' : c.punti > 0 ? 'sorriso' : 'stupore', 2200); suona(c.punti >= c.max ? 'giusto' : 'sbagliato'); }}>
            <Icona nome="check" /> {T.quiz.conferma}
          </button>
        ) : ultima ? (
          <button type="button" className="pulsante pulsante-primario" onClick={termina}>
            {T.quiz.termina} <Icona nome="destra" />
          </button>
        ) : (
          <button
            type="button"
            className="pulsante pulsante-primario"
            autoFocus
            onClick={() => {
              setIndice(indice + 1);
              setConfermata(false);
            }}
          >
            {T.quiz.prossima} <Icona nome="destra" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Ordine iniziale mescolato, ma mai già quello giusto. */
function mescolaDiverso(n: number): number[] {
  const base = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < 10; k++) {
    const o = mescola(base);
    if (o.some((v, i) => v !== i)) return o;
  }
  return [...base].reverse();
}
