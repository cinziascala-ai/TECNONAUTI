// Proiezioni ortogonali di un solido fatto di blocchetti: prospetto (P.V.), profilo (P.L.) e pianta (P.O.), con gli spigoli nascosti.
// Coordinate: i colonna (da sinistra a destra), j riga della pianta (0 = dietro, verso il P.V.), k strato (0 = in basso).

export type Altezze = number[][]; // altezze[j][i]: quanti blocchetti nella colonna (j, i)

export const LATO = 4;

export interface Segmento {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  nascosto: boolean;
}

export type Vista = 'pv' | 'pl' | 'po';

const pieno = (h: Altezze, i: number, j: number, k: number) => i >= 0 && j >= 0 && k >= 0 && j < h.length && i < h[0].length && k < h[j][i];

/** Uno spigolo esiste se i quattro blocchetti attorno a lui non formano una superficie piana. */
function spigolo(a: boolean, b: boolean, c: boolean, d: boolean) {
  // a, b: dalla parte «prima» lungo l'asse del foglio; a, c: dalla parte «dietro» lungo la profondità
  const n = +a + +b + +c + +d;
  return n === 1 || n === 3 || (n === 2 && a === d);
}

/**
 * Linee di una vista. Per ogni vista si scelgono gli assi del foglio (u verso destra, v nel verso indicato)
 * e la profondità (dalla parte dell'osservatore).
 */
export function linee(h: Altezze, vista: Vista): Segmento[] {
  const L = h[0].length, R = h.length, K = Math.max(1, ...h.flat());
  // occ(u, v, d): blocchetto alle coordinate della vista; d cresce verso l'osservatore
  const occ =
    vista === 'pv'
      ? (u: number, v: number, d: number) => pieno(h, u, d, v) // osservatore davanti (j grande)
      : vista === 'po'
        ? (u: number, v: number, d: number) => pieno(h, u, v, d) // osservatore in alto (k grande)
        : (u: number, v: number, d: number) => pieno(h, L - 1 - d, u, v); // osservatore a sinistra (i piccolo)
  const [nu, nv, nd] = vista === 'pv' ? [L, K, R] : vista === 'po' ? [L, R, K] : [R, K, L];
  const segmenti: Segmento[] = [];
  const davanti = (u: number, v: number, d: number) => {
    for (let q = d; q < nd; q++) if (occ(u, v, q)) return true;
    return false;
  };
  // linee parallele a v, alla quota u = a, nel tratto v = b
  for (let a = 0; a <= nu; a++)
    for (let b = 0; b < nv; b++) {
      let vis = false, nas = false;
      for (let d = 0; d <= nd; d++) {
        if (!spigolo(occ(a - 1, b, d - 1), occ(a, b, d - 1), occ(a - 1, b, d), occ(a, b, d))) continue;
        if (davanti(a - 1, b, d) && davanti(a, b, d)) nas = true;
        else vis = true;
      }
      if (vis || nas) segmenti.push({ x1: a, y1: b, x2: a, y2: b + 1, nascosto: !vis });
    }
  // linee parallele a u, alla quota v = b, nel tratto u = a
  for (let b = 0; b <= nv; b++)
    for (let a = 0; a < nu; a++) {
      let vis = false, nas = false;
      for (let d = 0; d <= nd; d++) {
        if (!spigolo(occ(a, b - 1, d - 1), occ(a, b, d - 1), occ(a, b - 1, d), occ(a, b, d))) continue;
        if (davanti(a, b - 1, d) && davanti(a, b, d)) nas = true;
        else vis = true;
      }
      if (vis || nas) segmenti.push({ x1: a, y1: b, x2: a + 1, y2: b, nascosto: !vis });
    }
  return segmenti;
}

/** Firma di una vista, per confrontare due solidi: stesse linee, stesso tipo (in vista o nascoste). */
export function firma(h: Altezze, vista: Vista) {
  return linee(h, vista)
    .map((s) => `${s.x1},${s.y1},${s.x2},${s.y2},${s.nascosto ? 'n' : 'v'}`)
    .sort()
    .join(';');
}

export const stesseViste = (a: Altezze, b: Altezze) => (['pv', 'pl', 'po'] as Vista[]).every((v) => firma(a, v) === firma(b, v));

export const vuota = (): Altezze => Array.from({ length: LATO }, () => new Array(LATO).fill(0));

/** Sfide: il solido da ricostruire guardando solo le tre viste (righe dal fondo verso chi guarda). */
export const SFIDE: { id: string; altezze: Altezze }[] = [
  { id: 'gradini', altezze: [[3, 3, 3, 0], [2, 2, 2, 0], [1, 1, 1, 0], [0, 0, 0, 0]] },
  { id: 'elle', altezze: [[2, 0, 0, 0], [2, 0, 0, 0], [2, 2, 2, 0], [0, 0, 0, 0]] },
  { id: 'torre', altezze: [[1, 1, 1, 0], [1, 3, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0]] },
  { id: 'nascosto', altezze: [[1, 1, 1, 0], [1, 1, 1, 0], [3, 3, 3, 0], [0, 0, 0, 0]] },
];
