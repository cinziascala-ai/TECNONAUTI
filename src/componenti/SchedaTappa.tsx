import { Link } from 'react-router';
import type { VoceTappa } from '../contenuti/carica';
import { visibilePerStudenti } from '../contenuti/carica';
import { T, fmt } from '../config';
import { useDocente } from '../stato/usi';
import { Icona } from './Icone';

export function formattaAnno(anno: number): string {
  return anno < 0 ? `${-anno} ${T.viaggio.aC}` : `${anno}`;
}

export function formattaData(iso: string): string {
  const [a, m, g] = iso.split('-').map(Number);
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Scheda di una tappa (sulla mappa e negli elenchi). */
export function SchedaTappa({ voce, completata, compatta }: { voce: VoceTappa; completata?: boolean; compatta?: boolean }) {
  const docente = useDocente();
  const t = voce.tappa;
  if (!t) {
    return (
      <article className="scheda scheda-tappa">
        <h3>{T.mappa.inManutenzione}</h3>
        <p className="tenue">{T.mappa.manutenzioneDettaglio}</p>
        {docente && <code className="piccolo">{voce.chiave}</code>}
      </article>
    );
  }
  const [classe, id] = voce.chiave.split('/');
  const gravi = voce.errori.filter((e) => e.gravita === 'errore');
  return (
    <article className={`scheda scheda-tappa classe-${t.classe}`}>
      <div className="riga">
        <span className="chip">{fmt(T.generale.classe, { n: t.classe })}</span>
        <span className={`chip chip-${t.area}`}>{t.area === 'teoria' ? T.generale.areaTeoria : T.generale.areaDisegno}</span>
        {completata && (
          <span className="chip chip-ok">
            <Icona nome="check" dimensione={14} /> {T.mappa.completata}
          </span>
        )}
        {docente && !visibilePerStudenti(t) && (
          <span className="chip chip-attenzione">
            <Icona nome="lucchetto" dimensione={14} /> {t.dataSblocco ? fmt(T.mappa.dalData, { data: formattaData(t.dataSblocco) }) : T.mappa.nascosta}
          </span>
        )}
      </div>
      <h3>{t.titolo}</h3>
      <p className="scheda-luogo">
        <Icona nome="bussola" dimensione={18} /> {t.luogo.nome}
        {t.luogo.citta ? ` (${t.luogo.citta})` : ''}, {t.luogo.paese} · {t.epoca.etichetta}
      </p>
      {!compatta && <p>{t.descrizione}</p>}
      {gravi.length > 0 && docente && <p className="avviso avviso-errore piccolo">{gravi[0].messaggio}</p>}
      <Link className="pulsante pulsante-primario" to={`/viaggio/${classe}/${id}`}>
        {T.mappa.parti} <Icona nome="destra" />
      </Link>
    </article>
  );
}
