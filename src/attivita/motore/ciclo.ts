// Motori a combustione interna: geometria di pistone, biella e manovella, e fasi del ciclo a due e a quattro tempi.
import type { MOTORI_TERMICI } from '../../contenuti/elenchi';

export type IdMotore = (typeof MOTORI_TERMICI)[number];

/** Centro dell'albero motore, raggio della manovella e lunghezza della biella (pixel del disegno). */
export const ALBERO = { x: 220, y: 330 }, R = 55, L = 150;
/** Altezza del pistone, dal suo cielo allo spinotto. */
export const SPINOTTO = 40;
export const TESTA = 72; // fondo della testata, dove finisce la camera di scoppio

const rad = (g: number) => (g * Math.PI) / 180;

/** Posizioni a un certo angolo dell'albero (0° = punto morto superiore). */
export function geometria(angolo: number) {
  const a = rad(angolo);
  const perno = { x: ALBERO.x + R * Math.sin(a), y: ALBERO.y - R * Math.cos(a) };
  const spinottoY = ALBERO.y - (R * Math.cos(a) + Math.sqrt(L * L - R * R * Math.sin(a) ** 2));
  return { perno, spinotto: { x: ALBERO.x, y: spinottoY }, cieloPistone: spinottoY - SPINOTTO };
}

export const PMS = geometria(0).cieloPistone; // punto morto superiore
export const PMI = geometria(180).cieloPistone; // punto morto inferiore

export type Gas = 'miscela' | 'miscelaCompressa' | 'aria' | 'ariaCalda' | 'combustione' | 'gasCombusti' | 'vuoto';

export interface Fase {
  id: string;
  da: number;
  a: number;
  /** il pistone, in questa fase, viene spinto dai gas: è il tempo attivo */
  attiva?: boolean;
}

/** Durata del ciclo in gradi di rotazione dell'albero: 720° (due giri) per il quattro tempi, 360° (un giro) per il due tempi. */
export const DURATA: Record<IdMotore, number> = { 'due-tempi': 360, 'quattro-tempi-benzina': 720, 'quattro-tempi-diesel': 720 };

export const FASI: Record<IdMotore, Fase[]> = {
  'quattro-tempi-benzina': [
    { id: 'aspirazione', da: 0, a: 180 },
    { id: 'compressione', da: 180, a: 360 },
    { id: 'scoppio', da: 360, a: 540, attiva: true },
    { id: 'scarico', da: 540, a: 720 },
  ],
  'quattro-tempi-diesel': [
    { id: 'aspirazioneAria', da: 0, a: 180 },
    { id: 'compressioneAria', da: 180, a: 360 },
    { id: 'iniezione', da: 360, a: 540, attiva: true },
    { id: 'scarico', da: 540, a: 720 },
  ],
  'due-tempi': [
    { id: 'espansione2', da: 0, a: 110, attiva: true },
    { id: 'scarico2', da: 110, a: 135 },
    { id: 'travaso', da: 135, a: 225 },
    { id: 'fineScarico', da: 225, a: 250 },
    { id: 'compressione2', da: 250, a: 360 },
  ],
};

/** Angoli di apertura delle luci del due tempi (le aperture nella parete del cilindro, scoperte dal pistone). */
export const LUCE_SCARICO = { apre: 110, chiude: 250 };
export const LUCE_TRAVASO = { apre: 135, chiude: 225 };
export const quotaLuce = (apre: number) => geometria(apre).cieloPistone;

export const normalizza = (motore: IdMotore, angolo: number) => ((angolo % DURATA[motore]) + DURATA[motore]) % DURATA[motore];

export function faseA(motore: IdMotore, angolo: number): Fase {
  const a = normalizza(motore, angolo);
  return FASI[motore].find((f) => a >= f.da && a < f.a) ?? FASI[motore][0];
}

/** Alzata delle valvole del quattro tempi (0 = chiusa, 1 = tutta aperta): si aprono e si chiudono dolcemente. */
export function valvole(motore: IdMotore, angolo: number) {
  if (motore === 'due-tempi') return { aspirazione: 0, scarico: 0 };
  const a = normalizza(motore, angolo);
  const alzata = (da: number, aa: number) => (a >= da && a < aa ? Math.sin((Math.PI * (a - da)) / (aa - da)) : 0);
  return { aspirazione: alzata(0, 180), scarico: alzata(540, 720) };
}

/** Che cosa c'è nel cilindro, sopra il pistone. */
export function gasCilindro(motore: IdMotore, angolo: number): Gas {
  const f = faseA(motore, angolo).id;
  const mappa: Record<string, Gas> = {
    aspirazione: 'miscela',
    compressione: 'miscelaCompressa',
    scoppio: 'combustione',
    scarico: 'gasCombusti',
    aspirazioneAria: 'aria',
    compressioneAria: 'ariaCalda',
    iniezione: 'combustione',
    espansione2: 'combustione',
    scarico2: 'gasCombusti',
    travaso: 'miscela',
    fineScarico: 'miscela',
    compressione2: 'miscelaCompressa',
  };
  return mappa[f] ?? 'vuoto';
}

/** Nel due tempi la miscela entra nel carter (sotto il pistone) quando il pistone sale. */
export function aspirazioneCarter(angolo: number) {
  const a = normalizza('due-tempi', angolo);
  return a > 250 || a < 20;
}

/** Scintilla della candela (benzina) o spruzzo dell'iniettore (Diesel), poco prima e poco dopo il punto morto superiore. */
export function accensione(motore: IdMotore, angolo: number) {
  const a = normalizza(motore, angolo);
  const pms = motore === 'due-tempi' ? 0 : 360;
  const d = (((a - pms + 180) % 360) + 360) % 360 - 180;
  if (motore === 'quattro-tempi-diesel') return { scintilla: false, spruzzo: d > -12 && d < 25 };
  return { scintilla: d > -8 && d < 12, spruzzo: false };
}
