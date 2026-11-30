// Costruzioni geometriche con riga e compasso (piano di lavoro 600 × 450).
// Ogni costruzione ha: dati iniziali, passi animati, obiettivo per la modalità "prova tu".
import type { IdCostruzione } from '../../contenuti/elenchi';
import { dist, type P } from './geometria';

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

/** Punto sulla circonferenza di centro O e raggio r, all'angolo indicato in gradi (0° = destra, 90° = in alto). */
const sulCerchio = (O: P, r: number, gradi: number): P => ({
  x: O.x + r * Math.cos((gradi * Math.PI) / 180),
  y: O.y - r * Math.sin((gradi * Math.PI) / 180),
});

function quadrato(): Costruzione {
  const A = { x: 210, y: 290 }, B = { x: 390, y: 290 };
  const l = 180, h = (l * r3) / 2;
  return {
    titolo: 'Quadrato dato il lato AB',
    punti: {
      A, B,
      E: { x: 300, y: 290 - h }, F: { x: 300, y: 290 + h },
      M: { x: 300, y: 290 }, N: { x: 300, y: 290 - l / 2 },
      C: { x: 390, y: 290 - l }, D: { x: 210, y: 290 - l },
    },
    dati: ['A', 'B'],
    segmentiDati: [['A', 'B']],
    passi: [
      { testo: 'Punta il compasso in A con apertura AB e traccia la circonferenza. Fai lo stesso puntando in B: le due circonferenze si incontrano in E (sopra) e in F (sotto).', azioni: [{ tipo: 'compasso', centro: 'A', per: 'B' }, { tipo: 'compasso', centro: 'B', per: 'A' }, { tipo: 'punti', nomi: ['E', 'F'] }] },
      { testo: 'Unisci E e F con la riga: è l\'asse del lato AB e lo taglia nel punto medio M.', azioni: [{ tipo: 'riga', da: 'E', a: 'F' }, { tipo: 'punti', nomi: ['M'] }] },
      { testo: 'Punta in M con apertura MA: l\'arco taglia l\'asse in N. N è il centro del quadrato, perché dista da AB quanto metà del lato.', azioni: [{ tipo: 'compasso', centro: 'M', per: 'A' }, { tipo: 'punti', nomi: ['N'] }] },
      { testo: 'Punta in N con apertura NA e traccia la circonferenza che passa per i quattro vertici. Taglia la prima circonferenza in D e la seconda in C.', azioni: [{ tipo: 'compasso', centro: 'N', per: 'A' }, { tipo: 'punti', nomi: ['C', 'D'] }] },
      { testo: 'Unisci B con C, C con D e D con A: ecco il quadrato, con quattro lati uguali e quattro angoli retti.', azioni: [{ tipo: 'riga', da: 'B', a: 'C', evidenzia: true }, { tipo: 'riga', da: 'C', a: 'D', evidenzia: true }, { tipo: 'riga', da: 'D', a: 'A', evidenzia: true }] },
    ],
    obiettivo: { testo: 'costruisci il quadrato che ha per lato il segmento AB, sopra il lato', segmenti: [['B', 'C'], ['C', 'D'], ['D', 'A']] },
  };
}

function pentagono(): Costruzione {
  const O = { x: 300, y: 225 }, r = 170;
  const Q = sulCerchio(O, r, 0), Pp = sulCerchio(O, r, 180);
  const A = sulCerchio(O, r, 90);
  const M = { x: O.x + r / 2, y: O.y };
  const N = { x: M.x - dist(M, A), y: O.y };
  return {
    titolo: 'Pentagono regolare inscritto in una circonferenza',
    punti: {
      O, A, Q, P: Pp, M, N,
      G: sulCerchio(O, r, 60), H: sulCerchio(O, r, -60),
      B: sulCerchio(O, r, 18), C: sulCerchio(O, r, -54), D: sulCerchio(O, r, -126), E: sulCerchio(O, r, 162),
    },
    dati: ['O', 'A', 'P', 'Q'],
    segmentiDati: [['P', 'Q'], ['O', 'A']],
    passi: [
      { testo: 'PQ è un diametro e OA un raggio perpendicolare. Punta il compasso in O con apertura OA e traccia la circonferenza.', azioni: [{ tipo: 'compasso', centro: 'O', per: 'A' }] },
      { testo: 'Trova il punto medio del raggio OQ: punta in Q con apertura QO e traccia un arco, che taglia la circonferenza in G (sopra) e in un secondo punto (sotto). Unisci i due punti: l\'asse taglia OQ nel punto medio M.', azioni: [{ tipo: 'compasso', centro: 'Q', per: 'O' }, { tipo: 'punti', nomi: ['G'] }, { tipo: 'riga', da: 'G', a: 'H' }, { tipo: 'punti', nomi: ['M'] }] },
      { testo: 'Punta in M con apertura MA: l\'arco taglia il diametro in N.', azioni: [{ tipo: 'compasso', centro: 'M', per: 'A' }, { tipo: 'punti', nomi: ['N'] }] },
      { testo: 'Unisci A con N: il segmento AN è lungo quanto il lato del pentagono.', azioni: [{ tipo: 'riga', da: 'A', a: 'N' }] },
      { testo: 'Punta in A con apertura AN: l\'arco taglia la circonferenza in B e in E.', azioni: [{ tipo: 'compasso', centro: 'A', per: 'N' }, { tipo: 'punti', nomi: ['B', 'E'] }] },
      { testo: 'Con la stessa apertura punta in B: trovi C. Punta in E: trovi D.', azioni: [{ tipo: 'compasso', centro: 'B', per: 'A' }, { tipo: 'punti', nomi: ['C'] }, { tipo: 'compasso', centro: 'E', per: 'A' }, { tipo: 'punti', nomi: ['D'] }] },
      {
        testo: 'Unisci i cinque punti in ordine: ecco il pentagono regolare, con cinque lati uguali e cinque angoli di 108°.',
        azioni: [
          { tipo: 'riga', da: 'A', a: 'B', evidenzia: true },
          { tipo: 'riga', da: 'B', a: 'C', evidenzia: true },
          { tipo: 'riga', da: 'C', a: 'D', evidenzia: true },
          { tipo: 'riga', da: 'D', a: 'E', evidenzia: true },
          { tipo: 'riga', da: 'E', a: 'A', evidenzia: true },
        ],
      },
    ],
    obiettivo: { testo: 'disegna il pentagono regolare con un vertice in A, inscritto nella circonferenza di centro O', segmenti: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A']] },
  };
}

function ottagono(): Costruzione {
  const O = { x: 300, y: 225 }, r = 170;
  const v = (g: number) => sulCerchio(O, r, g);
  return {
    titolo: 'Ottagono regolare inscritto in una circonferenza',
    punti: {
      O, A: v(90), Q: v(0), S: v(270), P: v(180),
      B: v(45), C: v(315), D: v(225), E: v(135),
      K: { x: O.x + r, y: O.y - r }, L: { x: O.x - r, y: O.y - r }, M: { x: O.x - r, y: O.y + r }, N: { x: O.x + r, y: O.y + r },
    },
    dati: ['O', 'A', 'Q', 'S', 'P'],
    segmentiDati: [['P', 'Q'], ['A', 'S']],
    passi: [
      { testo: 'PQ e AS sono due diametri perpendicolari. Punta il compasso in O con apertura OA e traccia la circonferenza: i diametri la dividono in quattro parti uguali.', azioni: [{ tipo: 'compasso', centro: 'O', per: 'A' }] },
      { testo: 'Ora dividi a metà ogni angolo retto. Con la stessa apertura punta in A, in Q, in S e in P e traccia quattro archi: si incontrano a due a due in K, L, M e N.', azioni: [{ tipo: 'compasso', centro: 'A', per: 'O' }, { tipo: 'compasso', centro: 'Q', per: 'O' }, { tipo: 'compasso', centro: 'S', per: 'O' }, { tipo: 'compasso', centro: 'P', per: 'O' }, { tipo: 'punti', nomi: ['K', 'L', 'M', 'N'] }] },
      { testo: 'Unisci O con K, L, M e N: sono le bisettrici degli angoli retti e tagliano la circonferenza in B, E, D e C.', azioni: [{ tipo: 'riga', da: 'O', a: 'K' }, { tipo: 'riga', da: 'O', a: 'L' }, { tipo: 'riga', da: 'O', a: 'M' }, { tipo: 'riga', da: 'O', a: 'N' }, { tipo: 'punti', nomi: ['B', 'C', 'D', 'E'] }] },
      {
        testo: 'Unisci gli otto punti in ordine: ecco l\'ottagono regolare, con otto lati uguali e otto angoli di 135°.',
        azioni: [
          { tipo: 'riga', da: 'A', a: 'B', evidenzia: true },
          { tipo: 'riga', da: 'B', a: 'Q', evidenzia: true },
          { tipo: 'riga', da: 'Q', a: 'C', evidenzia: true },
          { tipo: 'riga', da: 'C', a: 'S', evidenzia: true },
          { tipo: 'riga', da: 'S', a: 'D', evidenzia: true },
          { tipo: 'riga', da: 'D', a: 'P', evidenzia: true },
          { tipo: 'riga', da: 'P', a: 'E', evidenzia: true },
          { tipo: 'riga', da: 'E', a: 'A', evidenzia: true },
        ],
      },
    ],
    obiettivo: {
      testo: 'disegna l\'ottagono regolare inscritto nella circonferenza di centro O, con i vertici anche in A, Q, S e P',
      segmenti: [['A', 'B'], ['B', 'Q'], ['Q', 'C'], ['C', 'S'], ['S', 'D'], ['D', 'P'], ['P', 'E'], ['E', 'A']],
    },
  };
}

export const COSTRUZIONI_DISPONIBILI: Record<IdCostruzione, () => Costruzione> = {
  'quadrato-lato': quadrato,
  'pentagono-regolare': pentagono,
  'ottagono-regolare': ottagono,
  'esagono-regolare': esagono,
  'triangolo-equilatero': triangolo,
  'asse-segmento': asse,
  'bisettrice-angolo': bisettrice,
};
