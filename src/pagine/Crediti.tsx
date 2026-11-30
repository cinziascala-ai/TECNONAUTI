// Crediti e licenze: diritti d'autore del progetto e parti di terzi.
import { T, config, fmt } from '../config';

export function rigaDiritti(): string {
  return fmt(T.crediti.diritti, { anno: config.annoDiritti, titolari: config.titolariDiritti });
}

export default function Crediti() {
  return (
    <div className="contenitore">
      <div className="titolo-pagina">
        <h1>{T.crediti.titolo}</h1>
        <p>{T.crediti.intro}</p>
      </div>
      <div className="griglia griglia-2">
        <section className="scheda">
          <h2>{config.nomeApp}</h2>
          <p>
            <strong>{rigaDiritti()}</strong>
          </p>
          <h3>{T.crediti.permessoTitolo}</h3>
          <p>{T.crediti.permesso}</p>
          <h3>{T.crediti.divietoTitolo}</h3>
          <p>{T.crediti.divieto}</p>
        </section>
        <section className="scheda">
          <h2>{T.crediti.terziTitolo}</h2>
          <p>{T.crediti.terzi}</p>
          <ul>
            <li>{T.crediti.caratteri}</li>
            <li>{T.crediti.librerie}</li>
            <li>{T.crediti.suoni}</li>
            <li>{T.crediti.immagini}</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
