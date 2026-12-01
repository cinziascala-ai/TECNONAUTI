// I materiali del futuro: proprietà semplificate (da 1 a 5) e i requisiti di quattro progetti.
export interface Materiale {
  id: string;
  densita: number; // g/cm³, valore indicativo
  resistenza: number; // 1-5
  rigidita: number; // 1-5
  costo: number; // 1 = economico, 5 = molto caro
  isolamento: number; // 1-5, quanto isola dal calore
  riciclabile: boolean;
  memoria: boolean; // torna da solo alla forma di partenza quando si scalda
}

export const MATERIALI: Materiale[] = [
  { id: 'acciaio', densita: 7.9, resistenza: 4, rigidita: 5, costo: 1, isolamento: 1, riciclabile: true, memoria: false },
  { id: 'alluminio', densita: 2.7, resistenza: 3, rigidita: 3, costo: 2, isolamento: 1, riciclabile: true, memoria: false },
  { id: 'titanio', densita: 4.5, resistenza: 5, rigidita: 4, costo: 4, isolamento: 1, riciclabile: true, memoria: false },
  { id: 'carbonio', densita: 1.6, resistenza: 5, rigidita: 5, costo: 5, isolamento: 2, riciclabile: false, memoria: false },
  { id: 'polipropilene', densita: 0.9, resistenza: 1, rigidita: 1, costo: 1, isolamento: 3, riciclabile: true, memoria: false },
  { id: 'bambu', densita: 0.7, resistenza: 3, rigidita: 3, costo: 2, isolamento: 3, riciclabile: true, memoria: false },
  { id: 'nitinol', densita: 6.5, resistenza: 4, rigidita: 3, costo: 5, isolamento: 1, riciclabile: true, memoria: true },
  { id: 'aerogel', densita: 0.1, resistenza: 1, rigidita: 1, costo: 5, isolamento: 5, riciclabile: false, memoria: false },
];

export type Requisito = { id: string; ok: (m: Materiale) => boolean };
export const PROGETTI: { id: string; requisiti: Requisito[] }[] = [
  {
    id: 'corsa',
    requisiti: [
      { id: 'leggero2', ok: (m) => m.densita <= 2 },
      { id: 'resistente4', ok: (m) => m.resistenza >= 4 },
      { id: 'rigido4', ok: (m) => m.rigidita >= 4 },
    ],
  },
  {
    id: 'citta',
    requisiti: [
      { id: 'economico', ok: (m) => m.costo <= 2 },
      { id: 'resistente3', ok: (m) => m.resistenza >= 3 },
      { id: 'riciclabile', ok: (m) => m.riciclabile },
    ],
  },
  {
    id: 'rover',
    requisiti: [
      { id: 'isolante', ok: (m) => m.isolamento >= 5 },
      { id: 'leggerissimo', ok: (m) => m.densita <= 0.5 },
    ],
  },
  {
    id: 'stent',
    requisiti: [
      { id: 'memoria', ok: (m) => m.memoria },
      { id: 'resistente3', ok: (m) => m.resistenza >= 3 },
    ],
  },
];

export const adatto = (progetto: (typeof PROGETTI)[number], m: Materiale) => progetto.requisiti.every((r) => r.ok(m));
