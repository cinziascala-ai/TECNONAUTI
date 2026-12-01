// Proiezioni ortogonali di un solido ruotato attorno all'asse verticale e inclinato: le tre viste con gli spigoli nascosti.
import type { IdSolido } from '../../contenuti/elenchi';
import { SOLIDI_DISPONIBILI, lineeVista, ruota, type V3 } from '../solido/solidi';

export type Vista = 'pv' | 'po' | 'pl';

/** Direzione verso chi guarda e coordinate sul foglio (u verso destra, v verso l'alto) di ogni vista, nel metodo europeo. */
const VISTE: Record<Vista, { verso: V3; uv: (p: V3) => [number, number] }> = {
  pv: { verso: [0, 0, 1], uv: (p) => [p[0], p[1]] }, // di fronte
  po: { verso: [0, 1, 0], uv: (p) => [p[0], -p[2]] }, // dall'alto: il davanti va in basso
  pl: { verso: [-1, 0, 0], uv: (p) => [p[2], p[1]] }, // da sinistra: il davanti va a destra
};

export interface Segmento2D {
  a: [number, number];
  b: [number, number];
  nascosto: boolean;
}

export function solidoRuotato(id: IdSolido, rotazione: number, inclinazione: number) {
  const s = SOLIDI_DISPONIBILI[id]();
  let v = s.vertici.map((p) => ruota(p, (rotazione * Math.PI) / 180, (inclinazione * Math.PI) / 180));
  // il solido resta appoggiato al piano orizzontale
  const minY = Math.min(...v.map((p) => p[1]));
  v = v.map((p) => [p[0], p[1] - minY, p[2]] as V3);
  return { ...s, vertici: v };
}

export function vista(id: IdSolido, rotazione: number, inclinazione: number, quale: Vista): Segmento2D[] {
  const s = solidoRuotato(id, rotazione, inclinazione);
  const { verso, uv } = VISTE[quale];
  return lineeVista(s.vertici, s.facce, verso).map((l) => ({ a: uv(l.a), b: uv(l.b), nascosto: l.nascosta }));
}

/** Larghezza apparente nel prospetto di un parallelepipedo largo a e profondo b, ruotato di α: a·cos α + b·sin α. */
export const larghezzaApparente = (a: number, b: number, alfa: number) => a * Math.cos((alfa * Math.PI) / 180) + b * Math.sin((alfa * Math.PI) / 180);

export const SFIDE: { id: string; solido: IdSolido; rotazione: number; inclinazione: number }[] = [
  { id: 'ruotato30', solido: 'parallelepipedo', rotazione: 30, inclinazione: 0 },
  { id: 'casetta60', solido: 'casetta', rotazione: 60, inclinazione: 0 },
  { id: 'inclinato', solido: 'parallelepipedo', rotazione: 0, inclinazione: 30 },
];
