// Pesca sostenibile: una popolazione di pesci che cresce in modo logistico e una flotta che pesca ogni anno.

export const CAPACITA = 100; // migliaia di tonnellate: il massimo di pesce che il mare può ospitare
export const INIZIO = 60;
export const ANNI = 20;
export const CRESCITA = 0.5; // quanto si riproduce la popolazione ogni anno, quando c'è spazio
export const COLLASSO = 10; // sotto questa soglia la popolazione non si riprende più
export const QUOTA_MAX = 25;

export type Maglia = 'larga' | 'stretta';
/** Con la maglia stretta si catturano anche i pesci giovani, che vengono scartati: si toglie dal mare il 30% in più. */
export const SCARTI: Record<Maglia, number> = { larga: 0, stretta: 0.3 };

export interface Anno { anno: number; pesce: number; pescato: number; scarti: number }

/** Un anno: il pesce si riproduce, poi la flotta pesca la quota (se c'è abbastanza pesce). */
export function annoDopo(pesce: number, quota: number, maglia: Maglia): { pesce: number; pescato: number; scarti: number } {
  if (pesce < COLLASSO) return { pesce: Math.max(0, pesce * 0.7), pescato: 0, scarti: 0 };
  const nati = CRESCITA * pesce * (1 - pesce / CAPACITA);
  const disponibile = pesce + nati;
  const pescato = Math.min(quota, disponibile * 0.6);
  const scarti = pescato * SCARTI[maglia];
  return { pesce: Math.max(0, disponibile - pescato - scarti), pescato, scarti };
}

/** Il massimo che si può pescare ogni anno senza far calare la popolazione (rendimento massimo sostenibile). */
export const MASSIMO_SOSTENIBILE = (CRESCITA * CAPACITA) / 4;

export const PESCATO_SFIDA = 200, PESCE_SFIDA = 40;

export function riuscita(storia: Anno[]) {
  const ultimo = storia[storia.length - 1];
  const totale = storia.reduce((s, a) => s + a.pescato, 0);
  const crollato = storia.some((a) => a.pesce < COLLASSO);
  return { totale, crollato, finito: ultimo.anno >= ANNI, ok: ultimo.anno >= ANNI && !crollato && ultimo.pesce >= PESCE_SFIDA && totale >= PESCATO_SFIDA };
}
