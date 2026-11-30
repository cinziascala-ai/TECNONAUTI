// Pianta di un appartamento d'esempio, con misure reali in centimetri (asse dei muri).
// x verso destra, y verso il basso, come sul foglio.
import type { STANZE } from '../../contenuti/elenchi';

export type IdStanza = (typeof STANZE)[number];
export interface Rett {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Stanza extends Rett {
  id: IdStanza;
  nome: string;
}
export interface Apertura {
  tipo: 'porta' | 'finestra';
  /** muro orizzontale (y costante) o verticale (x costante) */
  verso: 'o' | 'v';
  /** posizione del muro */
  a: number;
  /** da – a lungo il muro */
  da: number;
  fino: number;
  /** per le porte: da che parte si apre l'anta (+1 / -1) */
  lato?: 1 | -1;
}
export interface Arredo extends Rett {
  tipo: 'letto' | 'divano' | 'tavolo' | 'cucina' | 'frigorifero' | 'wc' | 'lavabo' | 'doccia' | 'scrivania' | 'armadio';
  nome: string;
}

export const LARGHEZZA = 1000;
export const ALTEZZA = 800;

export const STANZE_APPARTAMENTO: Stanza[] = [
  { id: 'soggiorno', nome: 'Soggiorno', x: 0, y: 0, w: 550, h: 450 },
  { id: 'cucina', nome: 'Cucina', x: 550, y: 0, w: 450, h: 300 },
  { id: 'corridoio', nome: 'Corridoio', x: 550, y: 300, w: 450, h: 150 },
  { id: 'camera', nome: 'Camera', x: 0, y: 450, w: 450, h: 350 },
  { id: 'cameretta', nome: 'Cameretta', x: 450, y: 450, w: 300, h: 350 },
  { id: 'bagno', nome: 'Bagno', x: 750, y: 450, w: 250, h: 350 },
];

export const APERTURE: Apertura[] = [
  { tipo: 'porta', verso: 'v', a: 0, da: 100, fino: 190, lato: 1 }, // ingresso
  { tipo: 'porta', verso: 'v', a: 550, da: 340, fino: 420, lato: 1 },
  { tipo: 'porta', verso: 'o', a: 300, da: 600, fino: 680, lato: -1 },
  { tipo: 'porta', verso: 'o', a: 450, da: 300, fino: 380, lato: 1 },
  { tipo: 'porta', verso: 'o', a: 450, da: 600, fino: 680, lato: 1 },
  { tipo: 'porta', verso: 'o', a: 450, da: 860, fino: 940, lato: 1 },
  { tipo: 'finestra', verso: 'o', a: 0, da: 150, fino: 330 },
  { tipo: 'finestra', verso: 'o', a: 0, da: 700, fino: 850 },
  { tipo: 'finestra', verso: 'v', a: 0, da: 560, fino: 700 },
  { tipo: 'finestra', verso: 'o', a: 800, da: 540, fino: 660 },
  { tipo: 'finestra', verso: 'v', a: 1000, da: 600, fino: 680 },
];

export const ARREDI: Arredo[] = [
  { tipo: 'divano', nome: 'Divano', x: 60, y: 330, w: 220, h: 90 },
  { tipo: 'tavolo', nome: 'Tavolo', x: 300, y: 80, w: 160, h: 90 },
  { tipo: 'cucina', nome: 'Mobile della cucina con lavello e fornelli', x: 600, y: 15, w: 300, h: 60 },
  { tipo: 'frigorifero', nome: 'Frigorifero', x: 920, y: 15, w: 65, h: 65 },
  { tipo: 'letto', nome: 'Letto matrimoniale', x: 120, y: 560, w: 160, h: 200 },
  { tipo: 'armadio', nome: 'Armadio', x: 330, y: 560, w: 60, h: 180 },
  { tipo: 'letto', nome: 'Letto singolo', x: 470, y: 580, w: 90, h: 190 },
  { tipo: 'scrivania', nome: 'Scrivania', x: 620, y: 700, w: 120, h: 60 },
  { tipo: 'wc', nome: 'WC', x: 930, y: 690, w: 40, h: 60 },
  { tipo: 'lavabo', nome: 'Lavabo', x: 920, y: 520, w: 60, h: 45 },
  { tipo: 'doccia', nome: 'Doccia', x: 770, y: 700, w: 85, h: 85 },
];

export const SCALE_PIANTA = ['1:50', '1:100', '1:200'] as const;

export function stanza(id: IdStanza): Stanza {
  return STANZE_APPARTAMENTO.find((s) => s.id === id)!;
}

/** Misura chiesta di una stanza: lato orizzontale e verticale in metri, area in m². */
export function misuraStanza(id: IdStanza, misura: 'orizzontale' | 'verticale' | 'area'): number {
  const s = stanza(id);
  if (misura === 'orizzontale') return s.w / 100;
  if (misura === 'verticale') return s.h / 100;
  return (s.w * s.h) / 10000;
}

/** Distanza tra due punti della pianta (cm reali) misurata sul disegno, in mm, alla scala 1:n. */
export function suFoglioMm(distanzaCm: number, n: number): number {
  return (distanzaCm * 10) / n;
}
