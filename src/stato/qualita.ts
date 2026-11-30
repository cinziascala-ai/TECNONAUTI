// Qualità grafica adattiva: se l'app va a scatti, riduce particelle, ombre e qualità del 3D.
import { useSyncExternalStore } from 'react';
import { useImpostazioni } from './impostazioni';

export type LivelloQualita = 'alta' | 'media' | 'bassa';

let automatico: LivelloQualita = 'alta';
const ascoltatori = new Set<() => void>();
let durate: number[] = [];

function primaStima(): LivelloQualita {
  try {
    const n = navigator as Navigator & { deviceMemory?: number };
    if ((n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2)) return 'bassa';
    if ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4)) return 'media';
  } catch {
    /* niente */
  }
  return 'alta';
}
automatico = typeof navigator !== 'undefined' ? primaStima() : 'alta';

/** Le animazioni chiamano questa funzione a ogni fotogramma con il tempo trascorso (ms). */
export function segnalaFotogramma(ms: number) {
  if (ms <= 0 || ms > 500) return;
  durate.push(ms);
  if (durate.length < 120) return;
  const media = durate.reduce((a, b) => a + b, 0) / durate.length;
  durate = [];
  // più di ~28 ms a fotogramma (meno di 35 fotogrammi al secondo): si scende di un livello
  if (media > 28 && automatico !== 'bassa') {
    automatico = automatico === 'alta' ? 'media' : 'bassa';
    ascoltatori.forEach((f) => f());
  }
}

export function livelloQualita(): LivelloQualita {
  const scelta = useImpostazioni.getState().qualita;
  return scelta === 'auto' ? automatico : scelta;
}

export function useQualita(): LivelloQualita {
  const scelta = useImpostazioni((s) => s.qualita);
  const auto = useSyncExternalStore(
    (f) => {
      ascoltatori.add(f);
      return () => ascoltatori.delete(f);
    },
    () => automatico,
  );
  return scelta === 'auto' ? auto : scelta;
}

export const INTENSITA: Record<LivelloQualita, number> = { alta: 1, media: 0.6, bassa: 0.3 };

/** true se l'utente ha chiesto meno movimento (impostazione dell'app o del dispositivo). */
export function movimentoRidotto(): boolean {
  return useImpostazioni.getState().animazioniRidotte || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
