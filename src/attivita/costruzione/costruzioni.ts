// Costruzioni geometriche con riga e compasso (piano di lavoro 600 × 450).
// Ogni costruzione ha: dati iniziali, passi animati, obiettivo per la modalità "prova tu".
import type { IdCostruzione } from '../../contenuti/elenchi';
import { dist, type P } from './geometria';

export type Azione =
  | { tipo: 'compasso'; centro: string; per: string }
  | { tipo: 'riga'; da: string; a: string; evidenzia?: boolean }
  /** arco di circonferenza di centro "centro", dal punto "da" al punto "a" in senso antiorario (il raggio è centro–da) */
  | { tipo: 'arco'; centro: string; da: string; a: string; evidenzia?: boolean }
  | { tipo: 'punti'; nomi: string[] };

export interface Costruzione {
  titolo: string;
  punti: Record<string, P>;
  /** punti mostrati all'inizio */
  dati: string[];
  /** segmenti già disegnati all'inizio */
  segmentiDati: [string, string][];
  passi: { testo: string; azioni: Azione[] }[];
  /** obiettivo della modalità «prova tu» (solo per le costruzioni fatte di segmenti) */
  obiettivo?: { testo: string; segmenti: [string, string][] };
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

// ---------- Curve policentriche: archi di circonferenza raccordati ----------

/** Punto a distanza l da a, sulla semiretta che va da a verso b (serve per prolungare le rette dei centri). */
const oltre = (a: P, b: P, l: number): P => {
  const d = dist(a, b);
  return { x: a.x + ((b.x - a.x) / d) * l, y: a.y + ((b.y - a.y) / d) * l };
};

function ovaleAsseMaggiore(): Costruzione {
  const A = { x: 120, y: 225 }, B = { x: 480, y: 225 };
  const O1 = { x: 240, y: 225 }, O2 = { x: 360, y: 225 };
  const h = Math.sqrt(120 * 120 - 60 * 60);
  const O3 = { x: 300, y: 225 - h }, O4 = { x: 300, y: 225 + h };
  // punti di raccordo: dove le rette dei centri tagliano le circonferenze piccole
  const T1 = oltre(O4, O1, 240), T2 = oltre(O4, O2, 240), T3 = oltre(O3, O1, 240), T4 = oltre(O3, O2, 240);
  return {
    titolo: "Ovale dato l'asse maggiore AB",
    punti: { A, B, O1, O2, O3, O4, T1, T2, T3, T4, R1: oltre(O4, O1, 270), R2: oltre(O4, O2, 270), R3: oltre(O3, O1, 270), R4: oltre(O3, O2, 270) },
    dati: ['A', 'B', 'O1', 'O2'],
    segmentiDati: [['A', 'B']],
    passi: [
      { testo: "L'asse maggiore AB è diviso in tre parti uguali dai punti O1 e O2 (puoi farlo con il righello). Punta il compasso in O1 con apertura O1A e traccia la circonferenza; fai lo stesso in O2 con apertura O2B. Le due circonferenze si incontrano in O3 e O4.", azioni: [{ tipo: 'compasso', centro: 'O1', per: 'A' }, { tipo: 'compasso', centro: 'O2', per: 'B' }, { tipo: 'punti', nomi: ['O3', 'O4'] }] },
      { testo: "O1, O2, O3 e O4 sono i quattro centri dell'ovale. Con la riga traccia le rette che partono da O4 e passano per O1 e per O2, e quelle che partono da O3 e passano per O1 e per O2: tagliano le circonferenze nei punti di raccordo T1, T2, T3 e T4.", azioni: [{ tipo: 'riga', da: 'O4', a: 'R1' }, { tipo: 'riga', da: 'O4', a: 'R2' }, { tipo: 'riga', da: 'O3', a: 'R3' }, { tipo: 'riga', da: 'O3', a: 'R4' }, { tipo: 'punti', nomi: ['T1', 'T2', 'T3', 'T4'] }] },
      { testo: "Punta il compasso in O4 con apertura O4T1 e traccia l'arco grande in alto, da T2 a T1. Punta in O3 con la stessa apertura e traccia l'arco grande in basso, da T3 a T4.", azioni: [{ tipo: 'arco', centro: 'O4', da: 'T2', a: 'T1', evidenzia: true }, { tipo: 'arco', centro: 'O3', da: 'T3', a: 'T4', evidenzia: true }] },
      { testo: "Ripassa gli archi piccoli: con centro O1 da T1 a T3 e con centro O2 da T4 a T2. Nei punti di raccordo gli archi si toccano senza spigoli, perché i loro centri stanno sulla stessa retta: ecco l'ovale.", azioni: [{ tipo: 'arco', centro: 'O1', da: 'T1', a: 'T3', evidenzia: true }, { tipo: 'arco', centro: 'O2', da: 'T4', a: 'T2', evidenzia: true }] },
    ],
  };
}

function ovaleAsseMinore(): Costruzione {
  const O = { x: 300, y: 225 }, r = 95;
  const C = { x: 300, y: 225 - r }, D = { x: 300, y: 225 + r };
  const E = { x: 300 - r, y: 225 }, F = { x: 300 + r, y: 225 };
  const l = 2 * r;
  const T1 = oltre(D, E, l), T2 = oltre(D, F, l), T3 = oltre(C, E, l), T4 = oltre(C, F, l);
  return {
    titolo: "Ovale dato l'asse minore CD",
    punti: { O, C, D, E, F, T1, T2, T3, T4, H1: { x: 70, y: 225 }, H2: { x: 530, y: 225 }, R1: oltre(D, E, l + 30), R2: oltre(D, F, l + 30), R3: oltre(C, E, l + 30), R4: oltre(C, F, l + 30) },
    dati: ['O', 'C', 'D'],
    segmentiDati: [['C', 'D'], ['H1', 'H2']],
    passi: [
      { testo: "CD è l'asse minore e la retta orizzontale passa per il suo punto medio O. Punta il compasso in O con apertura OC e traccia la circonferenza: taglia la retta in E e in F.", azioni: [{ tipo: 'compasso', centro: 'O', per: 'C' }, { tipo: 'punti', nomi: ['E', 'F'] }] },
      { testo: 'C, D, E e F sono i quattro centri. Traccia le rette che partono da D e passano per E e per F, e quelle che partono da C e passano per E e per F. Prolungale oltre la circonferenza.', azioni: [{ tipo: 'riga', da: 'D', a: 'R1' }, { tipo: 'riga', da: 'D', a: 'R2' }, { tipo: 'riga', da: 'C', a: 'R3' }, { tipo: 'riga', da: 'C', a: 'R4' }] },
      { testo: "Punta in D con apertura DC e traccia l'arco grande in alto, da una retta all'altra: trovi T2 e T1. Punta in C con apertura CD e traccia l'arco grande in basso: trovi T3 e T4.", azioni: [{ tipo: 'arco', centro: 'D', da: 'T2', a: 'T1', evidenzia: true }, { tipo: 'arco', centro: 'C', da: 'T3', a: 'T4', evidenzia: true }, { tipo: 'punti', nomi: ['T1', 'T2', 'T3', 'T4'] }] },
      { testo: "Chiudi l'ovale con gli archi piccoli: centro E da T1 a T3 e centro F da T4 a T2. L'asse minore CD è l'altezza dell'ovale.", azioni: [{ tipo: 'arco', centro: 'E', da: 'T1', a: 'T3', evidenzia: true }, { tipo: 'arco', centro: 'F', da: 'T4', a: 'T2', evidenzia: true }] },
    ],
  };
}

function ovolo(): Costruzione {
  const O = { x: 300, y: 190 }, r = 110;
  const A = { x: O.x - r, y: O.y }, B = { x: O.x + r, y: O.y };
  const C = { x: O.x, y: O.y + r };
  const l = 2 * r;
  const E = oltre(A, C, l), F = oltre(B, C, l);
  return {
    titolo: "Ovolo dato l'asse AB",
    punti: { O, A, B, C, E, F, V1: { x: 300, y: 40 }, V2: { x: 300, y: 430 }, R1: oltre(A, C, l + 30), R2: oltre(B, C, l + 30) },
    dati: ['O', 'A', 'B'],
    segmentiDati: [['A', 'B'], ['V1', 'V2']],
    passi: [
      { testo: "AB è l'asse orizzontale e la retta verticale è perpendicolare nel punto medio O. Punta il compasso in O con apertura OA e traccia la circonferenza: taglia la retta verticale in basso nel punto C.", azioni: [{ tipo: 'compasso', centro: 'O', per: 'A' }, { tipo: 'punti', nomi: ['C'] }] },
      { testo: 'Traccia le rette che partono da A e da B e passano per C. Prolungale verso il basso.', azioni: [{ tipo: 'riga', da: 'A', a: 'R1' }, { tipo: 'riga', da: 'B', a: 'R2' }] },
      { testo: "Punta in A con apertura AB e traccia l'arco da E (sulla retta AC) fino a B. Punta in B con apertura BA e traccia l'arco da A fino a F (sulla retta BC).", azioni: [{ tipo: 'arco', centro: 'A', da: 'E', a: 'B', evidenzia: true }, { tipo: 'arco', centro: 'B', da: 'A', a: 'F', evidenzia: true }, { tipo: 'punti', nomi: ['E', 'F'] }] },
      { testo: "Punta in C con apertura CE e chiudi la punta con il piccolo arco da F a E. Infine ripassa la mezza circonferenza di centro O da B ad A: ecco l'ovolo, la forma dell'uovo.", azioni: [{ tipo: 'arco', centro: 'C', da: 'F', a: 'E', evidenzia: true }, { tipo: 'arco', centro: 'O', da: 'B', a: 'A', evidenzia: true }] },
    ],
  };
}

function spirale(): Costruzione {
  const d = 36, y = 225;
  const O1 = { x: 282, y }, O2 = { x: O1.x + d, y };
  const P1 = { x: O1.x - d, y }, P2 = { x: O2.x + 2 * d, y }, P3 = { x: O1.x - 3 * d, y }, P4 = { x: O2.x + 4 * d, y }, P5 = { x: O1.x - 5 * d, y };
  return {
    titolo: 'Spirale a due centri',
    punti: { O1, O2, P1, P2, P3, P4, P5, H1: { x: 60, y }, H2: { x: 540, y } },
    dati: ['O1', 'O2'],
    segmentiDati: [['H1', 'H2']],
    passi: [
      { testo: 'I due centri O1 e O2 stanno su una retta. Punta il compasso in O1 con apertura O1O2 e traccia la mezza circonferenza in alto, da O2 fino alla retta: trovi P1.', azioni: [{ tipo: 'arco', centro: 'O1', da: 'O2', a: 'P1', evidenzia: true }, { tipo: 'punti', nomi: ['P1'] }] },
      { testo: 'Punta in O2 con apertura O2P1 e traccia la mezza circonferenza in basso, da P1 fino alla retta: trovi P2.', azioni: [{ tipo: 'arco', centro: 'O2', da: 'P1', a: 'P2', evidenzia: true }, { tipo: 'punti', nomi: ['P2'] }] },
      { testo: 'Torna in O1 con apertura O1P2: mezza circonferenza in alto fino a P3. Poi in O2 con apertura O2P3: mezza circonferenza in basso fino a P4.', azioni: [{ tipo: 'arco', centro: 'O1', da: 'P2', a: 'P3', evidenzia: true }, { tipo: 'punti', nomi: ['P3'] }, { tipo: 'arco', centro: 'O2', da: 'P3', a: 'P4', evidenzia: true }, { tipo: 'punti', nomi: ['P4'] }] },
      { testo: 'Ancora una volta in O1, con apertura O1P4, fino a P5. A ogni mezzo giro il raggio cresce della distanza O1O2: la spirale si allarga sempre allo stesso modo.', azioni: [{ tipo: 'arco', centro: 'O1', da: 'P4', a: 'P5', evidenzia: true }, { tipo: 'punti', nomi: ['P5'] }] },
    ],
  };
}

export const COSTRUZIONI_DISPONIBILI: Record<IdCostruzione, () => Costruzione> = {
  'ovale-asse-maggiore': ovaleAsseMaggiore,
  'ovale-asse-minore': ovaleAsseMinore,
  ovolo,
  'spirale-due-centri': spirale,
  'quadrato-lato': quadrato,
  'pentagono-regolare': pentagono,
  'ottagono-regolare': ottagono,
  'esagono-regolare': esagono,
  'triangolo-equilatero': triangolo,
  'asse-segmento': asse,
  'bisettrice-angolo': bisettrice,
};
