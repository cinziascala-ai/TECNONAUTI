// Stile grafico "da gioco" (Fase 2). Per ora è in prova: si attiva con ?stile=A oppure ?stile=B
// nell'indirizzo (lo usa la pagina "Anteprima stili"). Senza parametro l'app resta com'è.

export type IdStile = 'A' | 'B';

function leggiDallIndirizzo(): IdStile | null {
  try {
    const v = new URLSearchParams(window.location.search).get('stile');
    return v === 'A' || v === 'B' ? v : null;
  } catch {
    return null;
  }
}

export const stileAttivo: IdStile | null = typeof window !== 'undefined' ? leggiDallIndirizzo() : null;

if (stileAttivo && typeof document !== 'undefined') document.documentElement.dataset.stile = stileAttivo;

export function useStile(): IdStile | null {
  return stileAttivo;
}

/** Parametri di luce per i disegni: A = caldo e morbido, B = cinematografico e contrastato. */
export interface Luce {
  chiaro: number;
  scuro: number;
  ombra: number;
  riflesso: number;
  contorno: string;
  spessore: number;
  /** luce di contorno fredda (solo stile B) */
  bordo: string | null;
}

export const LUCI: Record<IdStile, Luce> = {
  A: { chiaro: 0.16, scuro: -0.17, ombra: 0.16, riflesso: 0.28, contorno: '#5a463c', spessore: 1.05, bordo: null },
  B: { chiaro: 0.24, scuro: -0.34, ombra: 0.3, riflesso: 0.42, contorno: '#2a1f1b', spessore: 1.2, bordo: '#a9c8ff' },
};
