import type { ErroreContenuto } from '../contenuti/valida';
import { T, fmt } from '../config';

/** Elenco leggibile degli errori nei file dei contenuti, con file e riga. */
export function ErroriContenuto({ errori, titolo }: { errori: ErroreContenuto[]; titolo?: string }) {
  if (!errori.length) return null;
  const gravi = errori.some((e) => e.gravita === 'errore');
  return (
    <div className={`avviso ${gravi ? 'avviso-errore' : ''}`} role="status">
      {titolo && <strong>{titolo}</strong>}
      <ul>
        {errori.map((e, i) => (
          <li key={i}>
            <strong>{e.gravita === 'errore' ? T.docente.errore : T.docente.avviso}</strong> — <code>{e.file}</code>
            {e.riga ? `, ${fmt(T.errori.riga, { n: e.riga })}` : ''}: {e.messaggio}
          </li>
        ))}
      </ul>
    </div>
  );
}
