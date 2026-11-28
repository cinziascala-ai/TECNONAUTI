import { useState, type CSSProperties, type ReactNode } from 'react';
import type { SorgenteImmagine } from '../contenuti/media';
import { Segnaposto } from './Segnaposto';

interface Props {
  sorgente?: SorgenteImmagine;
  alt: string;
  /** cosa mostrare se l'immagine non c'è (predefinito: segnaposto elegante) */
  segnaposto?: ReactNode;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  /** per le figure su sfondo bianco non ancora scontornate dallo script */
  scontorna?: boolean;
  caricamento?: 'lazy' | 'eager';
}

/** Mostra un'immagine ottimizzata, oppure un segnaposto se manca o non si carica. */
export function Illustrazione({ sorgente, alt, segnaposto, className, style, sizes = '(max-width: 700px) 100vw, 960px', scontorna, caricamento = 'lazy' }: Props) {
  const [rotta, setRotta] = useState(false);
  if (!sorgente || rotta) return <>{segnaposto ?? <Segnaposto etichetta={alt} />}</>;
  return (
    <img
      src={sorgente.src}
      srcSet={sorgente.srcSet}
      sizes={sorgente.srcSet ? sizes : undefined}
      width={sorgente.larghezza || undefined}
      height={sorgente.altezza || undefined}
      alt={alt}
      loading={caricamento}
      decoding="async"
      className={`${className ?? ''} ${scontorna && !sorgente.trasparente ? 'scontorna-css' : ''}`}
      style={style}
      onError={() => setRotta(true)}
    />
  );
}
