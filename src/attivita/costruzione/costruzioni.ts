// Costruzioni geometriche con riga e compasso (piano di lavoro 600 × 450).
// Ogni costruzione ha: dati iniziali, passi animati, obiettivo per la modalità "prova tu".
import type { IdCostruzione } from '../../contenuti/elenchi';
import type { P } from './geometria';

export type Azione =
  | { tipo: 'compasso'; centro: string; per: string }
  | { tipo: 'riga'; da: string; a: string; evidenzia?: boolean }
  | { tipo: 'punti'; nomi: string[] };

export interface Costruzione {
  titolo: string;
  punti: Record<string, P>;
  /** punti mostrati all'inizio */
  dati: string[];
  /** segmenti già disegnati all'inizio */
  segmentiDati: [string, string][];
  passi: { testo: string; azioni: Azione[] }[];
  obiettivo: { testo: string; segmenti: [string, string][] };
}

const r3 = Math.sqrt(3);

function esagono(): Costruzione {
  const O = { x: 300, y: 225 }, r = 150;
  const v = (k: number): P => ({ x: O.x + r * Math.cos((k * Math.PI) / 3), y: O.y - r * Math.sin((k * Math.PI) / 3) });
  return {
    titolo: 'Esagono regolare inscritto in una circonferenza',
    punti: { O, A: v(0), B: v(1), C: v(2), D: v(3), E: v(4), F: v(5) },
    dati: ['O', 'A'],
    segmentiDati: [],
    passi: [
      { testo: 'Punta il compasso in O e aprilo fino ad A: disegna la circonferenza. La distanza OA è il raggio.', azioni: [{ tipo: 'compasso', centro: 'O', per: 'A' }] },
      { testo: 'Senza cambiare apertura, punta in A e traccia un arco: taglia la circonferenza in B e in F.', azioni: [{ tipo: 'compasso', centro: 'A', per: 'O' }, { tipo: 'punti', nomi: ['B', 'F'] }] },
      { testo: 'Punta in B con la stessa apertura: trovi il punto C.', azioni: [{ tipo: 'compasso', centro: 'B', per: 'O' }, { tipo: 'punti', nomi: ['C'] }] },
      { testo: 'Punta in C: trovi D. Punta in D: trovi E.', azioni: [{ tipo: 'compasso', centro: 'C', per: 'O' }, { tipo: 'punti', nomi: ['D'] }, { tipo: 'compasso', centro: 'D', per: 'O' }, { tipo: 'punti', nomi: ['E'] }] },
      {
        testo: 'Con la riga unisci i sei punti in ordine. Il lato dell\'esagono regolare è uguale al raggio della circonferenza!',
        azioni: [
          { tipo: 'riga', da: 'A', a: 'B', evidenzia: true },
          { tipo: 'riga', da: 'B', a: 'C', evidenzia: true },
          { tipo: 'riga', da: 'C', a: 'D', evidenzia: true },
          { tipo: 'riga', da: 'D', a: 'E', evidenzia: true },
          { tipo: 'riga', da: 'E', a: 'F', evidenzia: true },
          { tipo: 'riga', da: 'F', a: 'A', evidenzia: true },
        ],
      },
    ],
    obiettivo: { testo: 'disegna l\'esagono regolare con i vertici sulla circonferenza di centro O e raggio OA', segmenti: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'A']] },
  };
}

function triangolo(): Costruzione {
  const A = { x: 200, y: 340 }, B = { x: 400, y: 340 };
  const C = { x: 300, y: 340 - 200 * (r3 / 2) };
  return {
    titolo: 'Triangolo equilatero dato il lato AB',
    punti: { A, B, C },
    dati: ['A', 'B'],
    segmentiDati: [['A', 'B']],
    passi: [
      { testo: 'Punta il compasso in A con apertura uguale al lato AB e traccia un arco.', azioni: [{ tipo: 'compasso', centro: 'A', per: 'B' }] },
      { testo: 'Con la stessa apertura punta in B e traccia un altro arco: i due archi si incontrano nel punto C.', azioni: [{ tipo: 'compasso', centro: 'B', per: 'A' }, { tipo: 'punti', nomi: ['C'] }] },
      { testo: 'Unisci C con A e con B: ecco il triangolo equilatero, con tre lati uguali e tre angoli di 60°.', azioni: [{ tipo: 'riga', da: 'A', a: 'C', evidenzia: true }, { tipo: 'riga', da: 'B', a: 'C', evidenzia: true }] },
    ],
    obiettivo: { testo: 'costruisci il triangolo equilatero che ha per lato il segmento AB', segmenti: [['A', 'C'], ['B', 'C']] },
  };
}

function asse(): Costruzione {
  const A = { x: 220, y: 240 }, B = { x: 380, y: 240 };
  const h = Math.sqrt(160 * 160 - 80 * 80);
  return {
    titolo: 'Asse di un segmento (e punto medio)',
    punti: { A, B, C: { x: 300, y: 240 - h }, D: { x: 300, y: 240 + h }, M: { x: 300, y: 240 } },
    dati: ['A', 'B'],
    segmentiDati: [['A', 'B']],
    passi: [
      { testo: 'Punta il compasso in A con un\'apertura maggiore di metà segmento (qui usiamo tutto AB) e traccia un arco.', azioni: [{ tipo: 'compasso', centro: 'A', per: 'B' }] },
      { testo: 'Con la stessa apertura punta in B: i due archi si incontrano in C (sopra) e in D (sotto).', azioni: [{ tipo: 'compasso', centro: 'B', per: 'A' }, { tipo: 'punti', nomi: ['C', 'D'] }] },
      { testo: 'Unisci C e D con la riga: è l\'asse del segmento, perpendicolare ad AB. Taglia AB nel punto medio M.', azioni: [{ tipo: 'riga', da: 'C', a: 'D', evidenzia: true }, { tipo: 'punti', nomi: ['M'] }] },
    ],
    obiettivo: { testo: 'traccia l\'asse del segmento AB', segmenti: [['C', 'D']] },
  };
}

function bisettrice(): Costruzione {
  const V = { x: 140, y: 380 };
  const ang = (50 * Math.PI) / 180;
  const A = { x: 540, y: 380 };
  const B = { x: V.x + 400 * Math.cos(ang), y: V.y - 400 * Math.sin(ang) };
  const D = { x: V.x + 170, y: V.y };
  const E = { x: V.x + 170 * Math.cos(ang), y: V.y - 170 * Math.sin(ang) };
  const F = { x: D.x + E.x - V.x, y: D.y + E.y - V.y };
  return {
    titolo: 'Bisettrice di un angolo',
    punti: { V, A, B, D, E, F },
    dati: ['V', 'A', 'B', 'D'],
    segmentiDati: [['V', 'A'], ['V', 'B']],
    passi: [
      { testo: 'Punta il compasso nel vertice V con apertura VD: l\'arco taglia l\'altro lato dell\'angolo in E.', azioni: [{ tipo: 'compasso', centro: 'V', per: 'D' }, { tipo: 'punti', nomi: ['E'] }] },
      { testo: 'Con la stessa apertura punta in D e poi in E: i due archi si incontrano in F.', azioni: [{ tipo: 'compasso', centro: 'D', per: 'V' }, { tipo: 'compasso', centro: 'E', per: 'V' }, { tipo: 'punti', nomi: ['F'] }] },
      { testo: 'Unisci V con F: la semiretta divide l\'angolo in due angoli uguali. È la bisettrice.', azioni: [{ tipo: 'riga', da: 'V', a: 'F', evidenzia: true }] },
    ],
    obiettivo: { testo: 'traccia la bisettrice dell\'angolo di vertice V', segmenti: [['V', 'F']] },
  };
}

export const COSTRUZIONI_DISPONIBILI: Record<IdCostruzione, () => Costruzione> = {
  'esagono-regolare': esagono,
  'triangolo-equilatero': triangolo,
  'asse-segmento': asse,
  'bisettrice-angolo': bisettrice,
};
