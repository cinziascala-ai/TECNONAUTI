// Simmetrie su una griglia a quadretti: dalle celle date si ottiene la figura completa.
import type { TRASFORMAZIONI } from '../../contenuti/elenchi';

export type Trasformazione = (typeof TRASFORMAZIONI)[number];
export type Cella = [number, number]; // [colonna, riga], da 0

export interface Griglia {
  trasformazione: Trasformazione;
  colonne: number;
  righe: number;
  /** solo per la traslazione: di quante colonne si sposta il modulo */
  passo?: number;
}

const chiave = ([c, r]: Cella) => `${c},${r}`;

/** Le immagini di una cella secondo la trasformazione (esclusa la cella stessa). */
export function immagini(g: Griglia, [c, r]: Cella): Cella[] {
  const { colonne: C, righe: R } = g;
  switch (g.trasformazione) {
    case 'assiale-verticale':
      return [[C - 1 - c, r]];
    case 'assiale-orizzontale':
      return [[c, R - 1 - r]];
    case 'centrale':
      return [[C - 1 - c, R - 1 - r]];
    case 'rotazione':
      // quattro rotazioni di 90° intorno al centro della griglia (che deve essere quadrata)
      return [
        [R - 1 - r, c],
        [C - 1 - c, R - 1 - r],
        [r, C - 1 - c],
      ];
    case 'traslazione': {
      const p = g.passo ?? Math.max(1, Math.floor(C / 3));
      const out: Cella[] = [];
      for (let x = c + p; x < C; x += p) out.push([x, r]);
      return out;
    }
  }
}

/** La figura completa: le celle date e tutte le loro immagini, senza doppioni. */
export function figuraCompleta(g: Griglia, date: Cella[]): Set<string> {
  const s = new Set<string>();
  for (const d of date) {
    s.add(chiave(d));
    for (const i of immagini(g, d)) if (i[0] >= 0 && i[1] >= 0 && i[0] < g.colonne && i[1] < g.righe) s.add(chiave(i));
  }
  return s;
}

/** Confronto tra la figura dello studente e quella giusta. */
export function confronta(obiettivo: Set<string>, figura: Set<string>): { mancano: number; troppi: number } {
  let mancano = 0, troppi = 0;
  for (const k of obiettivo) if (!figura.has(k)) mancano++;
  for (const k of figura) if (!obiettivo.has(k)) troppi++;
  return { mancano, troppi };
}

export { chiave as chiaveCella };
