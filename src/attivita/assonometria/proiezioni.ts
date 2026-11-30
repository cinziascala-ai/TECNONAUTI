// Assonometrie: isometrica (ortogonale), cavaliera e monometrica (oblique).
// Coordinate dei solidi: X = larghezza (verso destra), Y = altezza (verso l'alto), Z = profondità (verso chi guarda).
// Ogni assonometria trasforma un punto 3D in un punto del foglio (u verso destra, v verso l'alto).
import { lineeVista, type LineaVista, type V3 } from '../solido/solidi';
import type { VISTE_ASSONOMETRIA } from '../../contenuti/elenchi';

export type IdVista = (typeof VISTE_ASSONOMETRIA)[number];

const g = (gradi: number) => (gradi * Math.PI) / 180;
const dir = (gradi: number): [number, number] => [Math.cos(g(gradi)), Math.sin(g(gradi))];

export interface Assonometria {
  /** righe della matrice 2×3: u = r1·p, v = r2·p */
  r1: V3;
  r2: V3;
  /** asse del foglio, nome e direzione 3D: serve a disegnare gli assi */
  assi: { nome: 'x' | 'y' | 'z'; verso: V3 }[];
  /** angoli da segnare rispetto all'orizzontale, sul foglio, in gradi (0 = destra, antiorario) */
  angoli: { da: number; a: number; testo: string }[];
  /** quale spigolo del parallelepipedo d'ingombro è l'origine degli assi */
  origine: 'dietro' | 'davanti';
}

/** Costruisce la matrice a partire dalle direzioni (sul foglio) e dalle riduzioni dei tre assi 3D. */
function daAssi(dx: number, kx: number, dz: number, kz: number): Pick<Assonometria, 'r1' | 'r2'> {
  const [xu, xv] = dir(dx), [zu, zv] = dir(dz);
  return { r1: [xu * kx, 0, zu * kz], r2: [xv * kx, 1, zv * kz] };
}

export const ASSONOMETRIE: Record<IdVista, Assonometria> = {
  // assi a 120°: x a sinistra e y a destra, inclinati di 30° sotto l'orizzontale; misure in vera grandezza
  isometrica: {
    ...daAssi(-30, 1, 210, 1),
    assi: [
      { nome: 'x', verso: [0, 0, 1] },
      { nome: 'y', verso: [1, 0, 0] },
      { nome: 'z', verso: [0, 1, 0] },
    ],
    angoli: [
      { da: 180, a: 210, testo: '30°' },
      { da: -30, a: 0, testo: '30°' },
    ],
    origine: 'dietro',
  },
  // faccia frontale in vera forma; la profondità va indietro a 45°, ridotta a metà
  cavaliera: {
    ...daAssi(0, 1, 225, 0.5),
    assi: [
      { nome: 'x', verso: [1, 0, 0] },
      { nome: 'y', verso: [0, 0, -1] },
      { nome: 'z', verso: [0, 1, 0] },
    ],
    angoli: [{ da: 0, a: 45, testo: '45°' }],
    origine: 'davanti',
  },
  // pianta in vera forma ruotata di 30° e 60°; altezze verticali in vera grandezza
  monometrica: {
    ...daAssi(-30, 1, 240, 1),
    assi: [
      { nome: 'x', verso: [0, 0, 1] },
      { nome: 'y', verso: [1, 0, 0] },
      { nome: 'z', verso: [0, 1, 0] },
    ],
    angoli: [
      { da: 180, a: 240, testo: '60°' },
      { da: -30, a: 0, testo: '30°' },
    ],
    origine: 'dietro',
  },
};

const prod = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vett = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Punto del foglio (u, v) di un punto 3D. */
export function proietta(a: Assonometria, p: V3): [number, number] {
  return [prod(a.r1, p), prod(a.r2, p)];
}

/** Direzione di proiezione, rivolta verso chi guarda: serve a capire quali facce si vedono. */
export function direzioneVista(a: Assonometria): V3 {
  const d = vett(a.r1, a.r2);
  return d[1] < 0 ? [-d[0], -d[1], -d[2]] : d;
}

/** Spigoli in vista e nascosti del solido in questa assonometria. */
export function lineeAssonometria(a: Assonometria, vertici: V3[], facce: number[][]): LineaVista[] {
  return lineeVista(vertici, facce, direzioneVista(a));
}

/** Parallelepipedo d'ingombro: i 12 spigoli della scatola che contiene il solido. */
export function ingombro(vertici: V3[]): { min: V3; max: V3; spigoli: [V3, V3][] } {
  const min: V3 = [Infinity, Infinity, Infinity], max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const v of vertici)
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i], v[i]);
      max[i] = Math.max(max[i], v[i]);
    }
  const c = (x: number, y: number, z: number): V3 => [x ? max[0] : min[0], y ? max[1] : min[1], z ? max[2] : min[2]];
  const spigoli: [V3, V3][] = [];
  for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]] as const) {
    const [ax, az] = [a & 1, a >> 1], [bx, bz] = [b & 1, b >> 1];
    spigoli.push([c(ax, 0, az), c(bx, 0, bz)], [c(ax, 1, az), c(bx, 1, bz)], [c(ax, 0, az), c(ax, 1, az)]);
  }
  return { min, max, spigoli };
}
