// Il frantoio: modello semplificato di resa e qualità dell'olio (valori indicativi, per 100 kg di olive).
export const RACCOLTE = ['ottobre', 'novembre', 'dicembre'] as const;
export type Raccolta = (typeof RACCOLTE)[number];
export const ATTESE = [6, 24, 72] as const; // ore tra la raccolta e la frangitura
export type Attesa = (typeof ATTESE)[number];
export const T_MIN = 18, T_MAX = 35, T_FREDDO = 27;

const MATURAZIONE: Record<Raccolta, number> = { ottobre: 0, novembre: 1, dicembre: 2 };
const ACIDITA_ATTESA: Record<Attesa, number> = { 6: 0, 24: 0.25, 72: 1.2 };
const POLIFENOLI_ATTESA: Record<Attesa, number> = { 6: 0, 24: 60, 72: 200 };
const DENSITA_OLIO = 0.916; // kg/L

export type Categoria = 'extravergine' | 'vergine' | 'lampante';

export function frangi(raccolta: Raccolta, attesa: Attesa, temperatura: number) {
  const m = MATURAZIONE[raccolta];
  const resa = 12 + 2.5 * m + 0.25 * (temperatura - 20); // % di olio sul peso delle olive
  const litri = resa / DENSITA_OLIO;
  const acidita = 0.2 + 0.15 * m + ACIDITA_ATTESA[attesa] + 0.02 * Math.max(0, temperatura - T_FREDDO);
  const polifenoli = Math.max(50, 600 - 150 * m - POLIFENOLI_ATTESA[attesa] - 12 * (temperatura - 20));
  const categoria: Categoria = acidita <= 0.8 ? 'extravergine' : acidita <= 2 ? 'vergine' : 'lampante';
  return { resa, litri, acidita, polifenoli, categoria, freddo: temperatura <= T_FREDDO };
}

export const LITRI_TANTI = 20, POLIFENOLI_ALTI = 450;
/** Sfida 1: tanto olio, ma sempre extravergine. */
export const sfidaQuantita = (r: ReturnType<typeof frangi>) => r.categoria === 'extravergine' && r.litri >= LITRI_TANTI;
/** Sfida 2: olio di alta qualità, estratto a freddo e ricco di polifenoli. */
export const sfidaQualita = (r: ReturnType<typeof frangi>) => r.categoria === 'extravergine' && r.freddo && r.polifenoli >= POLIFENOLI_ALTI;
