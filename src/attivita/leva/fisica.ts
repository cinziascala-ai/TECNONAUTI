// La leva: equilibrio dei momenti (P × bP = R × bR), genere della leva e carrucole.

/** Posizioni sull'asta da 0 a 10 (unità: decimetri «di disegno»). */
export const LUNGHEZZA = 10;

export interface StatoLeva {
  fulcro: number;
  /** posizione e peso della resistenza (kg) */
  posR: number;
  R: number;
  /** posizione e intensità della potenza (kg forza) */
  posP: number;
  P: number;
}

export type Genere = 1 | 2 | 3;

/** Genere della leva: 1° fulcro in mezzo, 2° resistenza in mezzo, 3° potenza in mezzo. */
export function genere(s: StatoLeva): Genere | null {
  const { fulcro: f, posR: r, posP: p } = s;
  if (f === r || f === p || r === p) return null;
  if ((f - r) * (f - p) < 0) return 1;
  if ((r - f) * (r - p) < 0) return 2;
  return 3;
}

export const bracci = (s: StatoLeva) => ({ bP: Math.abs(s.posP - s.fulcro), bR: Math.abs(s.posR - s.fulcro) });

/** La potenza spinge in giù se è dall'altra parte del fulcro rispetto alla resistenza, altrimenti tira in su. */
export const potenzaInGiu = (s: StatoLeva) => (s.posP - s.fulcro) * (s.posR - s.fulcro) < 0;

/** Differenza tra il momento della resistenza e quello della potenza: 0 = equilibrio. */
export function sbilancio(s: StatoLeva) {
  const { bP, bR } = bracci(s);
  return s.R * bR - s.P * bP;
}

export const inEquilibrio = (s: StatoLeva) => Math.abs(sbilancio(s)) < 1e-9;

/** vantaggiosa se il braccio della potenza è più lungo, svantaggiosa se più corto, indifferente se uguale. */
export function vantaggio(s: StatoLeva): 'vantaggiosa' | 'svantaggiosa' | 'indifferente' {
  const { bP, bR } = bracci(s);
  return Math.abs(bP - bR) < 1e-9 ? 'indifferente' : bP > bR ? 'vantaggiosa' : 'svantaggiosa';
}

/**
 * Inclinazione dell'asta in gradi (positiva = il lato destro scende).
 * In equilibrio l'asta resta orizzontale; altrimenti si inclina dalla parte del momento più grande.
 */
export function inclinazione(s: StatoLeva) {
  const d = sbilancio(s);
  if (Math.abs(d) < 1e-9) return 0;
  // la resistenza vince: scende il suo lato
  const latoR = Math.sign(s.posR - s.fulcro) || 1;
  const verso = d > 0 ? latoR : -latoR;
  return verso * Math.min(10, 3 + Math.abs(d) / 15);
}

export interface Sfida {
  id: string;
  /** che cosa sposta o cambia lo studente */
  cambia: 'P' | 'fulcro' | 'posP';
  iniziale: StatoLeva;
  /** limiti del cursore */
  min: number;
  max: number;
  passo: number;
}

export const SFIDE: Sfida[] = [
  { id: 'altalena', cambia: 'P', iniziale: { fulcro: 5, posR: 1, R: 30, posP: 8, P: 10 }, min: 5, max: 60, passo: 5 },
  { id: 'carriola', cambia: 'P', iniziale: { fulcro: 0, posR: 2, R: 60, posP: 8, P: 5 }, min: 5, max: 60, passo: 5 },
  { id: 'braccio', cambia: 'P', iniziale: { fulcro: 0, posR: 7, R: 2, posP: 1, P: 2 }, min: 1, max: 20, passo: 1 },
  { id: 'fulcro', cambia: 'fulcro', iniziale: { fulcro: 5, posR: 0, R: 40, posP: 10, P: 10 }, min: 0.5, max: 9.5, passo: 0.5 },
  { id: 'braccioP', cambia: 'posP', iniziale: { fulcro: 3, posR: 0, R: 50, posP: 4, P: 25 }, min: 3.5, max: 10, passo: 0.5 },
];

export function applica(s: StatoLeva, sfida: Sfida, v: number): StatoLeva {
  if (sfida.cambia === 'P') return { ...s, P: v };
  if (sfida.cambia === 'fulcro') return { ...s, fulcro: v };
  return { ...s, posP: v };
}

/** Il valore che risolve la sfida (serve ai test e al pulsante «soluzione» alla LIM). */
export function soluzione(sfida: Sfida): number | null {
  for (let v = sfida.min; v <= sfida.max + 1e-9; v += sfida.passo) if (inEquilibrio(applica(sfida.iniziale, sfida, v))) return Math.round(v * 100) / 100;
  return null;
}

// ---------- Carrucole ----------

export type TipoCarrucola = 'fissa' | 'mobile' | 'paranco';

/** Numero di tratti di fune che sostengono il peso: la potenza è R diviso questo numero. */
export const TRATTI: Record<TipoCarrucola, number> = { fissa: 1, mobile: 2, paranco: 4 };

export function carrucola(tipo: TipoCarrucola, R: number, funeTirata: number) {
  const n = TRATTI[tipo];
  return { P: R / n, salita: funeTirata / n };
}
