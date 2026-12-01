// Leggere l'etichetta: quattro prodotti inventati con la loro etichetta e le domande per confrontarli.

export interface Valori {
  energia: number; // kcal per 100 g
  grassi: number;
  saturi: number;
  carboidrati: number;
  zuccheri: number;
  fibre: number;
  proteine: number;
  sale: number;
}

export interface Prodotto {
  id: string;
  icona: string;
  peso: number; // g
  porzione: number; // g
  ingredienti: { nome: string; allergene?: boolean }[];
  valori: Valori;
  data: { tipo: 'entro' | 'preferibilmente'; quando: string };
}

export const PRODOTTI: Prodotto[] = [
  {
    id: 'biscotti', icona: '🍪', peso: 350, porzione: 30,
    ingredienti: [
      { nome: 'farina di frumento', allergene: true }, { nome: 'zucchero' }, { nome: 'olio di girasole' }, { nome: 'cacao magro (8%)' },
      { nome: 'uova', allergene: true }, { nome: 'latte scremato in polvere', allergene: true }, { nome: 'agenti lievitanti' }, { nome: 'sale' },
    ],
    valori: { energia: 480, grassi: 20, saturi: 9, carboidrati: 68, zuccheri: 26, fibre: 4, proteine: 7, sale: 0.6 },
    data: { tipo: 'preferibilmente', quando: '12/2026' },
  },
  {
    id: 'barretta', icona: '🥜', peso: 25, porzione: 25,
    ingredienti: [
      { nome: "fiocchi d'avena", allergene: true }, { nome: 'miele' }, { nome: 'nocciole (10%)', allergene: true }, { nome: 'uvetta' }, { nome: 'olio di girasole' },
    ],
    valori: { energia: 410, grassi: 12, saturi: 3, carboidrati: 66, zuccheri: 18, fibre: 7, proteine: 8, sale: 0.3 },
    data: { tipo: 'preferibilmente', quando: '03/2027' },
  },
  {
    id: 'yogurt', icona: '🥛', peso: 125, porzione: 125,
    ingredienti: [{ nome: 'latte intero', allergene: true }, { nome: 'fermenti lattici vivi' }],
    valori: { energia: 65, grassi: 3.5, saturi: 2.3, carboidrati: 4.5, zuccheri: 4.5, fibre: 0, proteine: 3.8, sale: 0.1 },
    data: { tipo: 'entro', quando: '20/12/2026' },
  },
  {
    id: 'crema', icona: '🍫', peso: 400, porzione: 15,
    ingredienti: [
      { nome: 'zucchero' }, { nome: 'olio vegetale' }, { nome: 'nocciole (13%)', allergene: true }, { nome: 'cacao magro' },
      { nome: 'latte scremato in polvere', allergene: true }, { nome: 'emulsionante: lecitina di soia', allergene: true },
    ],
    valori: { energia: 540, grassi: 31, saturi: 10, carboidrati: 57, zuccheri: 56, fibre: 3, proteine: 6, sale: 0.1 },
    data: { tipo: 'preferibilmente', quando: '06/2027' },
  },
];

/** Valore riferito a una porzione, arrotondato. */
export const perPorzione = (p: Prodotto, v: number) => Math.round(((v * p.porzione) / 100) * 10) / 10;

export type Domanda =
  | { id: string; tipo: 'prodotto'; giusto: string }
  | { id: string; tipo: 'prodotti'; giusti: string[] }
  | { id: string; tipo: 'opzioni'; opzioni: string[]; giusta: number };

const minimo = (k: keyof Valori) => [...PRODOTTI].sort((a, b) => a.valori[k] - b.valori[k])[0].id;
const massimo = (k: keyof Valori) => [...PRODOTTI].sort((a, b) => b.valori[k] - a.valori[k])[0].id;
const conNocciole = PRODOTTI.filter((p) => p.ingredienti.some((i) => i.nome.startsWith('nocciole'))).map((p) => p.id);
const biscotti = PRODOTTI[0];
const kcal = Math.round(perPorzione(biscotti, biscotti.valori.energia));

export const DOMANDE: Domanda[] = [
  { id: 'menoZuccheri', tipo: 'prodotto', giusto: minimo('zuccheri') },
  { id: 'primoZucchero', tipo: 'prodotto', giusto: 'crema' },
  { id: 'porzione', tipo: 'opzioni', opzioni: ['48 kcal', `${kcal} kcal`, '480 kcal', '30 kcal'], giusta: 1 },
  { id: 'nocciole', tipo: 'prodotti', giusti: conNocciole },
  { id: 'scadenza', tipo: 'prodotto', giusto: PRODOTTI.find((p) => p.data.tipo === 'entro')!.id },
  { id: 'fibre', tipo: 'prodotto', giusto: massimo('fibre') },
];

export function corretta(d: Domanda, risposta: string | string[] | number) {
  if (d.tipo === 'prodotto') return risposta === d.giusto;
  if (d.tipo === 'opzioni') return risposta === d.giusta;
  const r = new Set(risposta as string[]);
  return r.size === d.giusti.length && d.giusti.every((g) => r.has(g));
}
