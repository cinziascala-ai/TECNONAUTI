import { useMemo, useState } from 'react';
import { T, fmt } from '../config';
import { MappaMondo } from '../mappa/MappaMondo';
import { SchedaTappa } from '../componenti/SchedaTappa';
import { useTappeVisibili } from '../stato/usi';
import { useProgressi } from '../stato/progressi';

type FiltroClasse = 0 | 1 | 2 | 3;
type FiltroArea = 'tutte' | 'teoria' | 'disegno';

export default function Mappa() {
  const tappe = useTappeVisibili();
  const progressi = useProgressi((s) => s.tappe);
  const [classe, setClasse] = useState<FiltroClasse>(0);
  const [area, setArea] = useState<FiltroArea>('tutte');
  const [selezionata, setSelezionata] = useState<string>();

  const filtrate = useMemo(
    () => tappe.filter((v) => (!v.tappa ? classe === 0 && area === 'tutte' : (classe === 0 || v.tappa.classe === classe) && (area === 'tutte' || v.tappa.area === area))),
    [tappe, classe, area],
  );
  const segnaposti = filtrate.filter((v) => v.tappa).map((v) => ({ chiave: v.chiave, tappa: v.tappa!, completata: Boolean(progressi[v.chiave]?.timbro) }));
  const scelta = filtrate.find((v) => v.chiave === selezionata);

  return (
    <div className="contenitore">
      <div className="titolo-pagina">
        <h1>{T.mappa.titolo}</h1>
        <p>{T.mappa.intro}</p>
      </div>
      <div className="filtri scheda">
        <fieldset>
          <legend>{T.mappa.filtroClasse}</legend>
          <div className="gruppo-scelte">
            {([0, 1, 2, 3] as FiltroClasse[]).map((c) => (
              <button key={c} type="button" className="scelta" aria-pressed={classe === c} onClick={() => setClasse(c)}>
                {c === 0 ? T.mappa.tutte : fmt(T.generale.classeBreve, { n: c })}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{T.mappa.filtroArea}</legend>
          <div className="gruppo-scelte">
            {(['tutte', 'teoria', 'disegno'] as FiltroArea[]).map((a) => (
              <button key={a} type="button" className="scelta" aria-pressed={area === a} onClick={() => setArea(a)}>
                {a === 'tutte' ? T.mappa.tutte : a === 'teoria' ? T.generale.areaTeoria : T.generale.areaDisegno}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mappa-layout">
        <div className="scheda mappa-cornice">
          <MappaMondo segnaposti={segnaposti} selezionata={selezionata} onSeleziona={setSelezionata} />
        </div>
        <div className="mappa-dettaglio" aria-live="polite">
          {scelta ? <SchedaTappa voce={scelta} completata={Boolean(progressi[scelta.chiave]?.timbro)} /> : filtrate.length === 0 && <p className="avviso">{T.mappa.nessunaTappa}</p>}
        </div>
      </div>

      {filtrate.length > 0 && (
        <section aria-labelledby="elenco-tappe">
          <h2 id="elenco-tappe">{T.mappa.elenco}</h2>
          <div className="griglia griglia-3">
            {filtrate.map((v) => (
              <SchedaTappa key={v.chiave} voce={v} completata={Boolean(progressi[v.chiave]?.timbro)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
