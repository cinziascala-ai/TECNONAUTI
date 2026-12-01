// Lettering: lo stampatello maiuscolo tecnico su una griglia di 4 × 6 quadretti.
// Ogni lettera è fatta di tratti dritti tra i punti della griglia; le curve sono smussate a 45°.

export type Punto = [number, number];
export type Tratto = [Punto, Punto];

export const LARGHEZZA = 4, ALTEZZA = 6;

/** Le lettere come spezzate: ogni spezzata è un elenco di punti (x da 0 a 4, y da 0 in alto a 6 in basso). */
const SPEZZATE: Record<string, Punto[][]> = {
  A: [[[0, 6], [0, 2], [2, 0], [4, 2], [4, 6]], [[0, 3], [4, 3]]],
  B: [[[0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6], [0, 0]]],
  C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [3, 0], [4, 1], [4, 5], [3, 6], [0, 6], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[1, 0], [3, 0]], [[1, 6], [3, 6]]],
  J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [1, 3], [4, 6]], [[0, 3], [1, 3]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 2], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[2, 4], [4, 6]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};

export const LETTERE = Object.keys(SPEZZATE);

/** Le lettere delle sfide, dalla più facile alla più difficile. */
export const SFIDE = ['E', 'N', 'A', 'S'];

/** I tratti di una lettera, uno per ogni lato delle spezzate. */
export function tratti(lettera: string): Tratto[] {
  const s = SPEZZATE[lettera];
  if (!s) return [];
  const r: Tratto[] = [];
  for (const sp of s) for (let i = 1; i < sp.length; i++) r.push([sp[i - 1], sp[i]]);
  return r;
}

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));
const chiave = (a: Punto, b: Punto) => {
  const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a];
  return `${p[0]},${p[1]}|${q[0]},${q[1]}`;
};

/**
 * Scompone i tratti nei pezzi più piccoli tra due punti della griglia: così un tratto lungo
 * e due tratti corti allineati, che disegnano la stessa linea, danno lo stesso risultato.
 */
export function pezzi(lista: Tratto[]): Set<string> {
  const r = new Set<string>();
  for (const [a, b] of lista) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const g = mcd(dx, dy);
    if (!g) continue;
    const sx = dx / g, sy = dy / g;
    for (let i = 0; i < g; i++) r.add(chiave([a[0] + sx * i, a[1] + sy * i], [a[0] + sx * (i + 1), a[1] + sy * (i + 1)]));
  }
  return r;
}

/** Confronta il disegno con il modello: quanti pezzi mancano e quanti sono in più. */
export function confronta(lettera: string, disegno: Tratto[]) {
  const giusti = pezzi(tratti(lettera)), fatti = pezzi(disegno);
  const mancanti = [...giusti].filter((k) => !fatti.has(k)).length;
  const inPiu = [...fatti].filter((k) => !giusti.has(k)).length;
  return { mancanti, inPiu, giusta: mancanti === 0 && inPiu === 0 };
}

/** Prepara una scritta per lo stampatello: maiuscole senza accenti; i caratteri sconosciuti diventano spazi. */
export function normalizza(testo: string): string {
  return testo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z ]/g, ' ')
    .slice(0, 14);
}
