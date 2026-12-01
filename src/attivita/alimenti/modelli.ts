// Modelli semplificati per gli esperimenti sugli alimenti: la lievitazione del pane e il trattamento termico del latte.

// ---------- Lievitazione ----------
/** Attività del lievito (da 0 a 1) secondo la temperatura dell'impasto. Sopra i 45 °C il lievito muore. */
export function attivitaLievito(t: number): number {
  if (t <= 4) return 0;
  if (t <= 32) return ((t - 4) / 28) ** 1.5;
  if (t <= 40) return 1 - ((t - 32) / 8) * 0.5;
  if (t < 45) return 0.5 * (1 - (t - 40) / 5);
  return 0;
}

export const LIEVITO_MAX = 30, TEMPO_MAX = 12;
export type StatoImpasto = 'fermo' | 'poco' | 'raddoppiato' | 'troppo' | 'morto';

/**
 * Volume dell'impasto (1 = volume iniziale) dopo «ore» di lievitazione con «lievito» grammi per kg di farina alla temperatura t.
 * Se lievita troppo, la maglia di glutine si rompe e l'impasto si sgonfia.
 */
export function lievita(lievito: number, t: number, ore: number) {
  const crescita = 0.045 * lievito * attivitaLievito(t) * ore;
  const volume = crescita <= 2.2 ? 1 + crescita : Math.max(1.6, 3.2 - (crescita - 2.2) * 0.8);
  let stato: StatoImpasto;
  if (t >= 45 && lievito > 0) stato = 'morto';
  else if (crescita < 0.05) stato = 'fermo';
  else if (crescita > 2.2) stato = 'troppo';
  else if (volume >= 1.9 && volume <= 2.6) stato = 'raddoppiato';
  else stato = 'poco';
  return { volume, crescita, stato, co2: crescita * 1.5 /* litri di gas per kg di farina, indicativi */ };
}

export const sfidaVeloce = (lievito: number, t: number, ore: number) => lievita(lievito, t, ore).stato === 'raddoppiato' && ore <= 2;
export const sfidaLenta = (lievito: number, t: number, ore: number) => lievita(lievito, t, ore).stato === 'raddoppiato' && lievito > 0 && lievito <= 5;

// ---------- Trattamento del latte ----------
/** I tempi selezionabili, in secondi. */
export const TEMPI = [1, 2, 4, 15, 30, 60, 300, 900, 1800] as const;

/** Riduzione dei batteri patogeni (in «potenze di 10»): a 72 °C ne servono 3 secondi per ogni potenza. */
const riduzione = (t: number, s: number, D_rif: number, T_rif: number, z: number) => s / (D_rif * 10 ** ((T_rif - t) / z));

export function trattaLatte(t: number, secondi: number) {
  const patogeni = riduzione(t, secondi, 3, 72, 7);
  const spore = riduzione(t, secondi, 12.6, 121, 10);
  const gusto = 100 * 10 ** -riduzione(t, secondi, 30000, 72, 20);
  const sicuro = patogeni >= 5;
  const sterile = spore >= 9;
  const durata = sterile ? 'mesi' : sicuro ? 'settimana' : 'nessuna';
  return { patogeni, spore, gusto, sicuro, sterile, durata } as const;
}

export const sfidaFresco = (t: number, s: number) => { const r = trattaLatte(t, s); return r.sicuro && !r.sterile && r.gusto >= 95; };
export const sfidaUht = (t: number, s: number) => { const r = trattaLatte(t, s); return r.sterile && r.gusto >= 60; };
