// Il foglio da disegno: formati UNI, squadratura e angoli ottenuti con le due squadrette.

/** Formati della serie A (mm, lato corto × lato lungo): ognuno è la metà del precedente. */
export const FORMATI = [
  { id: 'A0', l: 841, h: 1189 },
  { id: 'A1', l: 594, h: 841 },
  { id: 'A2', l: 420, h: 594 },
  { id: 'A3', l: 297, h: 420 },
  { id: 'A4', l: 210, h: 297 },
  { id: 'A5', l: 148, h: 210 },
] as const;

/** Foglio A4 orizzontale e squadratura a 10 mm dai bordi. */
export const FOGLIO = { l: 297, h: 210 };
export const MARGINE = 10;
export const TOLLERANZA = 1.5;
export type Bordo = 'sinistro' | 'destro' | 'alto' | 'basso';
export const BORDI: Bordo[] = ['sinistro', 'alto', 'destro', 'basso'];

/** Posizione (mm, misurata sul righello dal bordo sinistro o dall'alto) della linea di squadratura. */
export function posizioneGiusta(b: Bordo) {
  if (b === 'sinistro') return MARGINE;
  if (b === 'destro') return FOGLIO.l - MARGINE;
  if (b === 'alto') return MARGINE;
  return FOGLIO.h - MARGINE;
}

export const verificaLinea = (b: Bordo, mm: number) => Math.abs(mm - posizioneGiusta(b)) <= TOLLERANZA;

// ---------- Angoli con le squadrette ----------

/** Angoli che si possono tracciare con ciascuna squadra. */
export const SQUADRA_45 = [45, 90];
export const SQUADRA_30_60 = [30, 60, 90];

export function angoloOttenuto(a45: number, a3060: number, somma: boolean) {
  return somma ? a45 + a3060 : Math.abs(a45 - a3060);
}

/** Sfide: angoli che si ottengono accostando o sovrapponendo le due squadre. */
export const ANGOLI_SFIDA = [75, 15, 105, 150];

export function soluzioni(target: number) {
  const out: { a45: number; a3060: number; somma: boolean }[] = [];
  for (const a of SQUADRA_45) for (const b of SQUADRA_30_60) for (const s of [true, false]) if (angoloOttenuto(a, b, s) === target) out.push({ a45: a, a3060: b, somma: s });
  return out;
}
