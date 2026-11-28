// Timbro del passaporto: usa timbro-base.png se c'è, altrimenti un timbro disegnato.
import { useId } from 'react';
import type { Tappa } from '../contenuti/schemi';
import { immagineComune } from '../contenuti/media';
import { Icona } from './Icone';
import { formattaAnno } from './SchedaTappa';

const COLORI_CLASSE: Record<number, string> = { 1: '#b5532d', 2: '#3f6690', 3: '#5f7f58' };
const base = immagineComune('timbro-base.png');

export function Timbro({ tappa, data, piccolo }: { tappa: Tappa; data?: string | null; piccolo?: boolean }) {
  const id = useId().replace(/:/g, '');
  const colore = tappa.timbro.colore ?? COLORI_CLASSE[tappa.classe];
  const rot = ((tappa.id.length * 37) % 14) - 7;
  return (
    <figure className={`timbro ${piccolo ? 'timbro-piccolo' : ''}`} style={{ ['--colore-timbro' as string]: colore, transform: `rotate(${rot}deg)` }}>
      <div className="timbro-disegno">
        {base ? (
          <img src={base.src} alt="" className="timbro-base" style={{ filter: 'grayscale(1)' }} />
        ) : (
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <path id={`arco-${id}`} d="M30 100 A70 70 0 0 1 170 100" />
              <path id={`arco2-${id}`} d="M38 112 A62 62 0 0 0 162 112" />
              <filter id={`inch-${id}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
                <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" />
                <feComposite in="SourceGraphic" operator="in" />
              </filter>
            </defs>
            <g filter={`url(#inch-${id})`} fill="none" stroke={colore}>
              <circle cx="100" cy="100" r="92" strokeWidth="6" />
              <circle cx="100" cy="100" r="80" strokeWidth="2" strokeDasharray="3 4" />
              <circle cx="100" cy="100" r="50" strokeWidth="2.5" />
              <text fill={colore} stroke="none" fontSize="17" fontWeight="800" letterSpacing="2" style={{ fontFamily: 'var(--font-testo)' }}>
                <textPath href={`#arco-${id}`} startOffset="50%" textAnchor="middle">
                  {tappa.luogo.nome.toUpperCase()}
                </textPath>
              </text>
              <text fill={colore} stroke="none" fontSize="14" fontWeight="700" style={{ fontFamily: 'var(--font-testo)' }}>
                <textPath href={`#arco2-${id}`} startOffset="50%" textAnchor="middle">
                  {formattaAnno(tappa.epoca.anno)}
                </textPath>
              </text>
            </g>
          </svg>
        )}
        <span className="timbro-simbolo" style={{ color: colore }}>
          <Icona nome={tappa.timbro.simbolo} dimensione={piccolo ? 30 : 46} />
        </span>
      </div>
      {!piccolo && (
        <figcaption>
          <strong>{tappa.titolo}</strong>
          {data && <span className="piccolo tenue">{new Date(data).toLocaleDateString('it-IT')}</span>}
        </figcaption>
      )}
    </figure>
  );
}
