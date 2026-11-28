// Scheda di teoria: versione completa e versione studio, con lettura ad alta voce e stampa.
import { useRef, useState } from 'react';
import { T, config } from '../config';
import type { Tappa } from '../contenuti/schemi';
import { estraiStudio, type Sezione, type Teoria } from '../contenuti/teoria';
import { primoAudio } from '../contenuti/media';
import { BloccoPonte, TestoMd, VistaSegmento } from '../teoria/Segmento';
import { MappaConcettuale } from '../teoria/MappaConcettuale';
import { PulsanteLeggi } from '../componenti/PulsanteLeggi';
import { Icona } from '../componenti/Icone';
import { segnaTeoria, useProgressi } from '../stato/progressi';

export function Glossario({ voci }: { voci: Tappa['glossario'] }) {
  if (!voci.length) return null;
  return (
    <section className="box box-glossario" aria-labelledby="titolo-glossario">
      <div className="box-titolo" id="titolo-glossario">
        <span className="box-icona">
          <Icona nome="inglese" />
        </span>
        {T.teoria.glossario}
      </div>
      <div className="tabella-scorri">
        <table className="glossario">
          <thead>
            <tr>
              <th scope="col">{T.teoria.glossarioIt}</th>
              <th scope="col" lang="en">{T.teoria.glossarioEn}</th>
            </tr>
          </thead>
          <tbody>
            {voci.map((v) => (
              <tr key={v.it}>
                <td>
                  <strong>{v.it}</strong>
                  {v.definizione && <span className="piccolo tenue"> — {v.definizione}</span>}
                </td>
                <td lang="en">{v.en}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SezioneTeoria({ sezione, chiaveTappa, livelloTitolo = 2 }: { sezione: Sezione; chiaveTappa: string; livelloTitolo?: 2 | 3 }) {
  const ref = useRef<HTMLElement>(null);
  const Titolo = livelloTitolo === 2 ? 'h2' : 'h3';
  return (
    <section ref={ref} id={`sez-${sezione.id}`} className="sezione-teoria">
      <div className="riga-spazio">
        {sezione.id !== 'introduzione' && <Titolo>{sezione.titolo}</Titolo>}
        <PulsanteLeggi bersaglio={ref} piccolo audio={primoAudio(chiaveTappa, [`sezione-${sezione.id}`])} id={`leggi-${sezione.id}`} />
      </div>
      {sezione.segmenti.map((s, i) => (
        <VistaSegmento key={i} s={s} chiaveTappa={chiaveTappa} />
      ))}
    </section>
  );
}

export function VistaTeoria({ tappa, teoria, chiaveTappa }: { tappa: Tappa; teoria: Teoria; chiaveTappa: string }) {
  const [modo, setModo] = useState<'completa' | 'studio'>('completa');
  const letta = useProgressi((s) => s.tappe[chiaveTappa]?.teoriaLetta ?? false);
  const refStudio = useRef<HTMLDivElement>(null);
  const studio = estraiStudio(teoria);
  const capitoli = teoria.sezioni.filter((s) => s.id !== 'introduzione');

  return (
    <div className={`teoria modo-${modo}`}>
      <div className="teoria-barra riga-spazio non-stampare">
        <div className="gruppo-scelte" role="group" aria-label={T.tappa.passi.teoria}>
          <button type="button" className="scelta" aria-pressed={modo === 'completa'} onClick={() => setModo('completa')}>
            <Icona nome="libro" dimensione={18} /> {T.teoria.completa}
          </button>
          <button type="button" className="scelta" aria-pressed={modo === 'studio'} onClick={() => setModo('studio')}>
            <Icona nome="stella" dimensione={18} /> {T.teoria.studio}
          </button>
        </div>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => window.print()}>
          <Icona nome="stampa" /> {T.teoria.stampa}
        </button>
      </div>

      <header className="intestazione-stampa">
        <p>
          {config.nomeApp} · {tappa.luogo.nome}, {tappa.epoca.etichetta}
        </p>
        <h1>
          {teoria.titolo ?? tappa.titolo}
          {modo === 'studio' ? ` — ${T.teoria.studio}` : ''}
        </h1>
      </header>

      {modo === 'completa' ? (
        <article className="scheda foglio">
          {capitoli.length > 2 && (
            <nav className="indice non-stampare" aria-label={T.teoria.indice}>
              <strong>{T.teoria.indice}</strong>
              <ol>
                {capitoli.map((s) => (
                  <li key={s.id}>
                    <a href={`#sez-${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`sez-${s.id}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
                      {s.titolo}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {teoria.sezioni.map((s) => (
            <SezioneTeoria key={s.id} sezione={s} chiaveTappa={chiaveTappa} />
          ))}
          {tappa.curiosita.length > 0 && (
            <aside className="box box-sapevi">
              <div className="box-titolo">
                <span className="box-icona">
                  <Icona nome="lampadina" />
                </span>
                {T.teoria.curiosita}
              </div>
              <ul>
                {tappa.curiosita.map((c, i) => (
                  <li key={i}>
                    <TestoMd testo={c} chiaveTappa={chiaveTappa} />
                  </li>
                ))}
              </ul>
            </aside>
          )}
          {tappa.ponti.length > 0 && (
            <section>
              <h2>{T.teoria.ponti}</h2>
              <div className="griglia griglia-2">
                {tappa.ponti.map((p, i) => (
                  <BloccoPonte key={i} materia={p.materia} testo={p.testo} chiaveTappa={chiaveTappa} />
                ))}
              </div>
            </section>
          )}
          <Glossario voci={tappa.glossario} />
        </article>
      ) : (
        <article className="scheda foglio foglio-studio" ref={refStudio}>
          <div className="riga-spazio">
            <p className="tenue">{T.teoria.studioIntro}</p>
            <PulsanteLeggi bersaglio={refStudio} id="leggi-studio" />
          </div>
          {studio.capitoli.length > 0 && (
            <section>
              <h2>{T.teoria.studioCapitoli}</h2>
              <ol className="studio-capitoli">
                {studio.capitoli.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
            </section>
          )}
          {!studio.chiavi.length && !studio.definizioni.length && <p className="avviso">{T.teoria.studioVuoto}</p>}
          {studio.chiavi.length > 0 && (
            <section>
              <h2>{T.teoria.puntoChiave}</h2>
              {studio.chiavi.map((s, i) => (
                <VistaSegmento key={i} s={s} chiaveTappa={chiaveTappa} />
              ))}
            </section>
          )}
          {studio.definizioni.length > 0 && (
            <section>
              <h2>{T.teoria.definizione}</h2>
              <dl className="definizioni">
                {studio.definizioni.map((d, i) => (
                  <div key={i}>
                    <dt>{d.argomento ?? T.teoria.definizione}</dt>
                    <dd>
                      <TestoMd testo={d.testo} chiaveTappa={chiaveTappa} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {studio.mappe.map((m, i) => (
            <section key={i} className="box box-mappa">
              <div className="box-titolo">{T.teoria.mappa}</div>
              <MappaConcettuale radice={m} />
            </section>
          ))}
          <Glossario voci={tappa.glossario} />
        </article>
      )}

      <div className="centro non-stampare" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="pulsante pulsante-primario" disabled={letta} onClick={() => segnaTeoria(chiaveTappa)}>
          <Icona nome="check" /> {letta ? T.teoria.giaLetta : T.teoria.letta}
        </button>
      </div>
    </div>
  );
}
