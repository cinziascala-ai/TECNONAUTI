// Mescolanza dei colori: additiva con le luci (rosso, verde, blu) e sottrattiva con gli inchiostri (ciano, magenta, giallo).
export type Livello = 0 | 0.5 | 1;
export type Terna = [Livello, Livello, Livello];
export type Modo = 'luci' | 'inchiostri';
export type Rgb = [number, number, number];

export const LIVELLI: Livello[] = [0, 0.5, 1];

/** Colore che si vede: con le luci si sommano rosso, verde e blu; con gli inchiostri ognuno toglie un colore al bianco della carta. */
export function mescola(modo: Modo, [a, b, c]: Terna): Rgb {
  const v = (x: number) => Math.round(x * 255);
  return modo === 'luci' ? [v(a), v(b), v(c)] : [v(1 - a), v(1 - b), v(1 - c)];
}

/** Colore di un solo componente al suo livello (per i cerchi del disegno). */
export function componente(modo: Modo, i: 0 | 1 | 2, livello: Livello): Rgb {
  const t: Terna = [0, 0, 0];
  t[i] = livello;
  return mescola(modo, t);
}

export const esadecimale = (c: Rgb) => '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('');
export const uguali = (a: Terna, b: Terna) => a.every((x, i) => x === b[i]);

export interface Sfida { id: string; modo: Modo; terna: Terna }
export const SFIDE: Sfida[] = [
  { id: 'giallo', modo: 'luci', terna: [1, 1, 0] },
  { id: 'magenta', modo: 'luci', terna: [1, 0, 1] },
  { id: 'bianco', modo: 'luci', terna: [1, 1, 1] },
  { id: 'viola', modo: 'luci', terna: [0.5, 0, 1] },
  { id: 'rosso', modo: 'inchiostri', terna: [0, 1, 1] },
  { id: 'verde', modo: 'inchiostri', terna: [1, 0, 1] },
  { id: 'blu', modo: 'inchiostri', terna: [1, 1, 0] },
  { id: 'arancione', modo: 'inchiostri', terna: [0, 0.5, 1] },
];
