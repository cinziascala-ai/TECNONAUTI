// Disegna una mappa concettuale (albero) a partire dal blocco :::mappa.
import type { ReactElement } from 'react';
import type { NodoMappa } from '../contenuti/teoria';

const LARGHEZZA_BOX = 170;
const SPAZIO_X = 46;
const ALTEZZA_RIGA = 18;
const MARGINE = 10;
const COLORI = ['#b5532d', '#3f6690', '#5f7f58', '#c98d1e', '#7a5c8f'];
const SFONDI = ['#f6dccd', '#dbe6f1', '#e0ead8', '#f6e7c4', '#e8def0'];

function aCapo(testo: string, max = 22): string[] {
  const parole = testo.split(/\s+/);
  const righe: string[] = [];
  let r = '';
  for (const p of parole) {
    if ((r + ' ' + p).trim().length > max && r) {
      righe.push(r);
      r = p;
    } else r = (r + ' ' + p).trim();
  }
  if (r) righe.push(r);
  return righe;
}

interface Disposto {
  nodo: NodoMappa;
  x: number;
  y: number;
  h: number;
  righe: string[];
  livello: number;
  ramo: number;
  figli: Disposto[];
}

function disponi(nodo: NodoMappa, livello: number, yIniziale: number, ramo: number): { d: Disposto; fine: number } {
  const righe = aCapo(nodo.testo.replace(/\*\*/g, ''));
  const h = righe.length * ALTEZZA_RIGA + 14;
  const x = livello * (LARGHEZZA_BOX + SPAZIO_X);
  if (!nodo.figli.length) {
    return { d: { nodo, x, y: yIniziale, h, righe, livello, ramo, figli: [] }, fine: yIniziale + h + MARGINE };
  }
  let y = yIniziale;
  const figli: Disposto[] = [];
  nodo.figli.forEach((f, i) => {
    const r = disponi(f, livello + 1, y, livello === 0 ? i : ramo);
    figli.push(r.d);
    y = r.fine;
  });
  const centro = (figli[0].y + figli[0].h / 2 + figli[figli.length - 1].y + figli[figli.length - 1].h / 2) / 2;
  const mioY = Math.max(yIniziale, centro - h / 2);
  return { d: { nodo, x, y: mioY, h, righe, livello, ramo, figli }, fine: Math.max(y, mioY + h + MARGINE) };
}

function profondita(n: NodoMappa): number {
  return 1 + Math.max(0, ...n.figli.map(profondita));
}

export function MappaConcettuale({ radice, titolo }: { radice: NodoMappa; titolo?: string }) {
  const { d, fine } = disponi(radice, 0, 0, 0);
  const larghezza = profondita(radice) * (LARGHEZZA_BOX + SPAZIO_X) - SPAZIO_X;
  const elementi: ReactElement[] = [];
  const visita = (n: Disposto) => {
    n.figli.forEach((f) => {
      const x1 = n.x + LARGHEZZA_BOX, y1 = n.y + n.h / 2, x2 = f.x, y2 = f.y + f.h / 2;
      const mx = (x1 + x2) / 2;
      elementi.push(<path key={`l-${f.x}-${f.y}`} d={`M${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} fill="none" stroke={COLORI[f.ramo % COLORI.length]} strokeWidth="2" opacity="0.8" />);
      visita(f);
    });
    const colore = n.livello === 0 ? '#3b2f2a' : COLORI[n.ramo % COLORI.length];
    const sfondo = n.livello === 0 ? '#3b2f2a' : n.livello === 1 ? SFONDI[n.ramo % SFONDI.length] : '#fffdf8';
    elementi.push(
      <g key={`n-${n.x}-${n.y}`}>
        <rect x={n.x} y={n.y} width={LARGHEZZA_BOX} height={n.h} rx="12" fill={sfondo} stroke={colore} strokeWidth={n.livello === 1 ? 2 : 1.5} />
        {n.righe.map((r, i) => (
          <text key={i} x={n.x + LARGHEZZA_BOX / 2} y={n.y + 7 + ALTEZZA_RIGA * (i + 0.78)} textAnchor="middle" fontSize="14" fontWeight={n.livello <= 1 ? 800 : 600} fill={n.livello === 0 ? '#fbf7ef' : '#3b2f2a'} style={{ fontFamily: 'var(--font-testo)' }}>
            {r}
          </text>
        ))}
      </g>,
    );
  };
  visita(d);
  const descrizione = (n: NodoMappa, liv = 0): string => `${'  '.repeat(liv)}${n.testo}${n.figli.length ? ': ' + n.figli.map((f) => f.testo).join(', ') : ''}`;
  return (
    <figure className="mappa-concettuale">
      <div className="mappa-concettuale-scorri">
        <svg viewBox={`-4 -4 ${larghezza + 8} ${fine + 4}`} width={larghezza + 8} role="img" aria-label={`${titolo ?? 'Mappa concettuale'}. ${descrizione(radice)}`}>
          {elementi}
        </svg>
      </div>
      <details className="mappa-testo" data-non-leggere>
        <summary>Versione testuale della mappa</summary>
        <AlberoTesto nodo={radice} />
      </details>
    </figure>
  );
}

function AlberoTesto({ nodo }: { nodo: NodoMappa }) {
  return (
    <ul>
      <li>
        {nodo.testo}
        {nodo.figli.length > 0 && nodo.figli.map((f, i) => <AlberoTesto key={i} nodo={f} />)}
      </li>
    </ul>
  );
}
