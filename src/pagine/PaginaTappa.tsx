// Pagina di una tappa: arrivo → esplorazione → teoria → esperimento → gioco → prova → timbro.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { T, fmt } from '../config';
import { caricaQuiz, caricaTeoria, trovaTappa, visibilePerStudenti } from '../contenuti/carica';
import type { Quiz } from '../contenuti/schemi';
import type { Teoria } from '../contenuti/teoria';
import type { ErroreContenuto } from '../contenuti/valida';
import { ErroriContenuto } from '../componenti/ErroriContenuto';
import { Icona } from '../componenti/Icone';
import { Timbro } from '../componenti/Timbro';
import { Coriandoli } from '../componenti/Coriandoli';
import { VistaAttivita } from '../attivita/registro';
import { Arrivo } from '../tappa/Arrivo';
import { Esplorazione } from '../tappa/Esplorazione';
import { VistaTeoria } from '../tappa/VistaTeoria';
import { Prova } from '../quiz/Prova';
import { segnaArrivo, useProgressi, PROGRESSO_VUOTO } from '../stato/progressi';
import { useDocente } from '../stato/usi';
import { impostaEpoca } from '../suoni/suoni';
import { AnimatePresence, motion } from 'motion/react';
import { estraiStudio } from '../contenuti/teoria';
import { VistaSegmento } from '../teoria/Segmento';

type Passo = 'arrivo' | 'esplora' | 'teoria' | 'esperimento' | 'gioco' | 'prova' | 'timbro';
const ICONE: Record<Passo, string> = { arrivo: 'bussola', esplora: 'occhio', teoria: 'libro', esperimento: 'provetta', gioco: 'gioco', prova: 'documento', timbro: 'passaporto' };

/** Ogni tappa ha la sua pagina: cambiando tappa lo stato riparte da zero. */
export default function PaginaTappa() {
  const { classe, id } = useParams();
  return <ContenutoTappa key={`${classe}/${id}`} />;
}

function ContenutoTappa() {
  const { classe, id, passo: passoUrl } = useParams();
  const chiave = `${classe}/${id}`;
  const voce = trovaTappa(chiave);
  const docente = useDocente();
  const naviga = useNavigate();
  const progresso = useProgressi((s) => s.tappe[chiave] ?? PROGRESSO_VUOTO);
  const [teoria, setTeoria] = useState<Teoria>();
  const [quiz, setQuiz] = useState<Quiz>();
  const [errori, setErrori] = useState<ErroreContenuto[]>([]);
  const [affianca, setAffianca] = useState(false);

  useEffect(() => {
    if (voce?.tappa) impostaEpoca(voce.tappa.outfit);
  }, [voce]);

  useEffect(() => {
    if (!voce?.tappa) return;
    let attivo = true;
    Promise.all([caricaTeoria(voce), caricaQuiz(voce)]).then(([t, q]) => {
      if (!attivo) return;
      setTeoria(t.teoria);
      setQuiz(q.quiz);
      setErrori([...voce.errori, ...t.errori, ...q.errori]);
    });
    return () => {
      attivo = false;
    };
  }, [voce]);

  if (!voce) return <div className="contenitore"><p className="avviso">{T.tappa.nonTrovata}</p><Link to="/mappa">{T.tappa.torna}</Link></div>;
  if (!voce.tappa)
    return (
      <div className="contenitore pila">
        <h1>{T.mappa.inManutenzione}</h1>
        {docente ? <ErroriContenuto errori={voce.errori} /> : <p>{T.mappa.manutenzioneDettaglio}</p>}
        <Link to="/mappa">{T.tappa.torna}</Link>
      </div>
    );
  const tappa = voce.tappa;
  if (!docente && !visibilePerStudenti(tappa)) return <div className="contenitore"><p className="avviso">{T.tappa.nascosta}</p><Link to="/mappa">{T.tappa.torna}</Link></div>;

  const esperimenti = tappa.attivita.map((a, i) => ({ a, i })).filter((x) => x.a.ruolo === 'esperimento');
  const giochi = tappa.attivita.map((a, i) => ({ a, i })).filter((x) => x.a.ruolo === 'gioco');
  const passi: Passo[] = ['arrivo', ...(tappa.esplorazione.length ? (['esplora'] as Passo[]) : []), 'teoria', ...(esperimenti.length ? (['esperimento'] as Passo[]) : []), ...(giochi.length ? (['gioco'] as Passo[]) : []), 'prova', 'timbro'];
  const passo: Passo = passi.includes(passoUrl as Passo) ? (passoUrl as Passo) : 'arrivo';
  const vai = (p: Passo) => naviga(`/tappa/${chiave}/${p}`);
  const prossimo = passi[passi.indexOf(passo) + 1];
  const fatto: Record<Passo, boolean> = {
    arrivo: progresso.arrivato,
    esplora: tappa.esplorazione.length > 0 && tappa.esplorazione.every((p) => progresso.esplorati.includes(p.sezione)),
    teoria: progresso.teoriaLetta,
    esperimento: esperimenti.every((x) => progresso.attivita.includes(x.i)),
    gioco: giochi.every((x) => progresso.attivita.includes(x.i)),
    prova: progresso.migliorePercentuale !== null,
    timbro: Boolean(progresso.timbro),
  };
  const gravi = errori.filter((e) => e.gravita === 'errore');

  return (
    <div className="contenitore pagina-tappa">
      <div className="tappa-testa">
        <Link to="/mappa" className="pulsante-testo">
          <Icona nome="sinistra" dimensione={18} /> {T.tappa.torna}
        </Link>
        <h1>{tappa.titolo}</h1>
        <p className="tenue">
          {tappa.luogo.nome}
          {tappa.luogo.citta ? `, ${tappa.luogo.citta}` : ''} · {tappa.epoca.etichetta}
          {tappa.sottotitolo ? ` — ${tappa.sottotitolo}` : ''}
        </p>
      </div>
      <nav className="passi" aria-label={T.tappa.percorso}>
        <ol>
          {passi.map((p, i) => (
            <li key={p}>
              <button type="button" className={`passo ${p === passo ? 'attivo' : ''} ${fatto[p] ? 'fatto' : ''}`} aria-current={p === passo ? 'step' : undefined} onClick={() => vai(p)}>
                <span className="passo-icona" aria-hidden="true">
                  {fatto[p] ? <Icona nome="check" dimensione={18} /> : <Icona nome={ICONE[p]} dimensione={18} />}
                </span>
                <span className="passo-nome">
                  <span className="solo-lettore">{i + 1}. </span>
                  {T.tappa.passi[p]}
                </span>
                {fatto[p] && <span className="solo-lettore"> ({T.tappa.completato})</span>}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {docente && errori.length > 0 && <ErroriContenuto errori={errori} titolo={T.teoria.errori} />}
      {!docente && gravi.length > 0 && <p className="avviso">{T.mappa.manutenzioneDettaglio}</p>}

      <AnimatePresence mode="wait">
      <motion.div
        key={passo}
        className={`tappa-corpo ${(passo === 'esperimento' || passo === 'gioco') && affianca && teoria ? 'con-teoria' : ''}`}
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {(passo === 'esperimento' || passo === 'gioco') && teoria && (
          <button type="button" className="pulsante pulsante-piccolo pulsante-affianca" aria-pressed={affianca} onClick={() => setAffianca(!affianca)}>
            <Icona nome="libro" /> {affianca ? 'Nascondi la teoria' : 'Teoria accanto'}
          </button>
        )}
        {(passo === 'esperimento' || passo === 'gioco') && affianca && teoria && (
          <aside className="teoria-accanto scheda" aria-label="Ripasso della teoria">
            <h2>{T.teoria.studio}</h2>
            {(() => {
              const st = estraiStudio(teoria);
              return [...st.chiavi, ...st.definizioni].map((s, i) => <VistaSegmento key={i} s={s} chiaveTappa={chiave} />);
            })()}
          </aside>
        )}
        <div className="tappa-passo">
        {passo === 'arrivo' && (
          <Arrivo
            tappa={tappa}
            chiaveTappa={chiave}
            onFine={() => {
              segnaArrivo(chiave);
              vai(prossimo);
            }}
          />
        )}
        {passo === 'esplora' && <Esplorazione tappa={tappa} teoria={teoria} chiaveTappa={chiave} onFine={() => vai('teoria')} />}
        {passo === 'teoria' && (teoria ? <VistaTeoria tappa={tappa} teoria={teoria} chiaveTappa={chiave} /> : <p className="tenue">{T.generale.caricamento}</p>)}
        {passo === 'esperimento' && esperimenti.map((x) => <VistaAttivita key={x.i} attivita={x.a} indice={x.i} chiaveTappa={chiave} />)}
        {passo === 'gioco' && giochi.map((x) => <VistaAttivita key={x.i} attivita={x.a} indice={x.i} chiaveTappa={chiave} />)}
        {passo === 'prova' && (quiz ? <Prova quiz={quiz} tappa={tappa} chiaveTappa={chiave} onTimbro={() => vai('timbro')} /> : <p className="tenue">{T.generale.caricamento}</p>)}
        {passo === 'timbro' && (
          <div className="scheda centro pila timbro-pagina">
            {progresso.timbro ? (
              <>
                <Coriandoli />
                <h2>{T.timbro.titolo}</h2>
                <Timbro tappa={tappa} data={progresso.timbro} />
                <p>{fmt(T.timbro.testo, { luogo: tappa.luogo.nome })}</p>
              </>
            ) : (
              <>
                <Timbro tappa={tappa} piccolo />
                <p>{fmt(T.timbro.nonAncora, { soglia: quiz?.soglia ?? 60 })}</p>
              </>
            )}
            <div className="riga" style={{ justifyContent: 'center' }}>
              <Link className="pulsante pulsante-primario" to="/passaporto">
                {T.timbro.vaiPassaporto}
              </Link>
              <Link className="pulsante" to="/mappa">
                {T.timbro.nuovaTappa}
              </Link>
            </div>
          </div>
        )}
        </div>
      </motion.div>
      </AnimatePresence>

      {prossimo && passo !== 'arrivo' && passo !== 'prova' && (
        <div className="tappa-piede">
          <button type="button" className="pulsante" onClick={() => vai(prossimo)}>
            {fmt(T.tappa.prossimo, { passo: T.tappa.passi[prossimo] })} <Icona nome="destra" />
          </button>
        </div>
      )}
    </div>
  );
}
