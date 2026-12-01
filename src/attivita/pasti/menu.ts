// La giornata alimentare: piatti con nutrienti indicativi e i criteri di una giornata equilibrata per un ragazzo di 12-13 anni.
export interface Piatto { id: string; carboidrati: number; proteine: number; grassi: number; fruttaVerdura: number; industriale?: boolean }

export const PASTI = ['colazione', 'spuntino', 'pranzo', 'merenda', 'cena'] as const;
export type Pasto = (typeof PASTI)[number];

const NIENTE: Piatto = { id: 'niente', carboidrati: 0, proteine: 0, grassi: 0, fruttaVerdura: 0 };
const SPUNTINI: Piatto[] = [
  { id: 'frutto', carboidrati: 20, proteine: 0.5, grassi: 0.2, fruttaVerdura: 1 },
  { id: 'yogurt', carboidrati: 7, proteine: 5, grassi: 4.5, fruttaVerdura: 0 },
  { id: 'panino', carboidrati: 30, proteine: 12, grassi: 6, fruttaVerdura: 0 },
  { id: 'merendina', carboidrati: 25, proteine: 2.5, grassi: 8, fruttaVerdura: 0, industriale: true },
  { id: 'patatine', carboidrati: 15, proteine: 2, grassi: 10, fruttaVerdura: 0, industriale: true },
  NIENTE,
];

export const MENU: Record<Pasto, Piatto[]> = {
  colazione: [
    { id: 'latteCereali', carboidrati: 46, proteine: 11, grassi: 4, fruttaVerdura: 0 },
    { id: 'lattePane', carboidrati: 54, proteine: 12, grassi: 4, fruttaVerdura: 0 },
    { id: 'yogurtFrutta', carboidrati: 30, proteine: 8, grassi: 14, fruttaVerdura: 1 },
    { id: 'brioche', carboidrati: 50, proteine: 5, grassi: 12, fruttaVerdura: 0, industriale: true },
    NIENTE,
  ],
  spuntino: SPUNTINI,
  pranzo: [
    { id: 'pastaPomodoro', carboidrati: 115, proteine: 16, grassi: 17, fruttaVerdura: 2 },
    { id: 'pastaFagioli', carboidrati: 100, proteine: 27, grassi: 17, fruttaVerdura: 2 },
    { id: 'insalatona', carboidrati: 70, proteine: 31, grassi: 21, fruttaVerdura: 3 },
    { id: 'cotoletta', carboidrati: 65, proteine: 28, grassi: 42, fruttaVerdura: 0 },
    { id: 'pizza', carboidrati: 140, proteine: 32, grassi: 28, fruttaVerdura: 0, industriale: true },
  ],
  merenda: SPUNTINI,
  cena: [
    { id: 'minestrone', carboidrati: 65, proteine: 22, grassi: 21, fruttaVerdura: 2 },
    { id: 'pesce', carboidrati: 70, proteine: 32, grassi: 20, fruttaVerdura: 2 },
    { id: 'frittata', carboidrati: 48, proteine: 20, grassi: 27, fruttaVerdura: 1 },
    { id: 'hamburger', carboidrati: 125, proteine: 32, grassi: 48, fruttaVerdura: 0, industriale: true },
  ],
};

/** Calorie dai nutrienti: 4 kcal per grammo di carboidrati e proteine, 9 per i grassi. */
export const calorie = (p: Pick<Piatto, 'carboidrati' | 'proteine' | 'grassi'>) => 4 * p.carboidrati + 4 * p.proteine + 9 * p.grassi;

export type Giornata = Record<Pasto, string>;
export const GIORNATA_INIZIALE: Giornata = { colazione: 'niente', spuntino: 'patatine', pranzo: 'cotoletta', merenda: 'merendina', cena: 'hamburger' };

export const KCAL_MIN = 1800, KCAL_MAX = 2400;
export const CARBOIDRATI = [45, 60], GRASSI = [20, 35];
export const FRUTTA_VERDURA_MIN = 5, INDUSTRIALI_MAX = 1, COLAZIONE_MIN = 10;

export function valuta(g: Giornata) {
  const piatti = PASTI.map((p) => MENU[p].find((x) => x.id === g[p])!);
  const somma = (k: 'carboidrati' | 'proteine' | 'grassi' | 'fruttaVerdura') => piatti.reduce((s, p) => s + p[k], 0);
  const c = somma('carboidrati'), pr = somma('proteine'), gr = somma('grassi');
  const kcal = calorie({ carboidrati: c, proteine: pr, grassi: gr });
  const perc = (x: number) => (kcal ? (x / kcal) * 100 : 0);
  const quote = { carboidrati: perc(4 * c), proteine: perc(4 * pr), grassi: perc(9 * gr) };
  const colazione = perc(calorie(piatti[0]));
  const fruttaVerdura = somma('fruttaVerdura');
  const industriali = piatti.filter((p) => p.industriale).length;
  const criteri = {
    energia: kcal >= KCAL_MIN && kcal <= KCAL_MAX,
    carboidrati: quote.carboidrati >= CARBOIDRATI[0] && quote.carboidrati <= CARBOIDRATI[1],
    grassi: quote.grassi >= GRASSI[0] && quote.grassi <= GRASSI[1],
    fruttaVerdura: fruttaVerdura >= FRUTTA_VERDURA_MIN,
    industriali: industriali <= INDUSTRIALI_MAX,
    colazione: colazione >= COLAZIONE_MIN,
  };
  return { kcal, quote, colazione, fruttaVerdura, industriali, criteri, ok: Object.values(criteri).every(Boolean) };
}
