import { type RefObject, useEffect, useId } from 'react';
import { T } from '../config';
import { ferma, leggiElemento, sintesiDisponibile, useInLettura } from '../narrazione/narratore';
import { Icona } from './Icone';

interface Props {
  bersaglio: RefObject<HTMLElement | null>;
  /** URL di un audio registrato (se c'è, si usa al posto della voce sintetica) */
  audio?: string;
  etichetta?: string;
  piccolo?: boolean;
  id?: string;
}

/** Pulsante 🔊 che legge ad alta voce il contenuto di un elemento. */
export function PulsanteLeggi({ bersaglio, audio, etichetta, piccolo, id }: Props) {
  const idAuto = useId();
  const mioId = id ?? idAuto;
  const inLettura = useInLettura();
  const attivo = inLettura === mioId;
  useEffect(() => () => {
    // smette di leggere se il componente sparisce
    if (attivo) ferma();
  }, [attivo]);
  if (!sintesiDisponibile && !audio) return null;
  return (
    <button
      type="button"
      data-non-leggere
      className={`pulsante leggi-pulsante ${piccolo ? 'pulsante-piccolo' : ''}`}
      aria-pressed={attivo}
      onClick={() => {
        if (attivo) ferma();
        else if (bersaglio.current) leggiElemento(bersaglio.current, mioId, audio);
      }}
    >
      <Icona nome={attivo ? 'stop' : 'altoparlante'} />
      <span className={piccolo ? 'solo-lettore' : undefined}>{attivo ? T.narrazione.ferma : (etichetta ?? T.narrazione.leggi)}</span>
    </button>
  );
}
