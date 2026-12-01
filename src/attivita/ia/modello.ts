// Una piccola intelligenza artificiale: riconosce i frutti dal colore e dalla grandezza, imparando dagli esempi (vicino più vicino).

export type Classe = 'mela' | 'limone' | 'arancia';
export const CLASSI: Classe[] = ['mela', 'limone', 'arancia'];

/** colore: 0 = verde, 0,4 = giallo, 0,65 = arancione, 0,9 = rosso; grandezza: diametro in cm. */
export interface Esempio { id: string; nome: string; classe: Classe; colore: number; grandezza: number }

export const ALLENAMENTO: Esempio[] = [
  { id: 'm1', nome: 'mela rossa', classe: 'mela', colore: 0.9, grandezza: 7.5 },
  { id: 'm2', nome: 'mela rossa', classe: 'mela', colore: 0.86, grandezza: 8 },
  { id: 'm3', nome: 'mela rossa', classe: 'mela', colore: 0.93, grandezza: 7 },
  { id: 'm4', nome: 'mela rossa', classe: 'mela', colore: 0.88, grandezza: 8.4 },
  { id: 'v1', nome: 'mela verde', classe: 'mela', colore: 0.08, grandezza: 7.4 },
  { id: 'v2', nome: 'mela verde', classe: 'mela', colore: 0.12, grandezza: 8 },
  { id: 'l1', nome: 'limone', classe: 'limone', colore: 0.4, grandezza: 6.5 },
  { id: 'l2', nome: 'limone', classe: 'limone', colore: 0.37, grandezza: 7.2 },
  { id: 'l3', nome: 'limone', classe: 'limone', colore: 0.43, grandezza: 6 },
  { id: 'a1', nome: 'arancia', classe: 'arancia', colore: 0.66, grandezza: 8.5 },
  { id: 'a2', nome: 'arancia', classe: 'arancia', colore: 0.62, grandezza: 9.2 },
  { id: 'a3', nome: 'arancia', classe: 'arancia', colore: 0.68, grandezza: 7.8 },
];

/** I frutti nuovi su cui si mette alla prova l'IA: non li ha mai visti. */
export const PROVA: Esempio[] = [
  { id: 't1', nome: 'mela rossa', classe: 'mela', colore: 0.89, grandezza: 7.8 },
  { id: 't2', nome: 'mela rossa piccola', classe: 'mela', colore: 0.84, grandezza: 6.6 },
  { id: 't3', nome: 'mela verde', classe: 'mela', colore: 0.1, grandezza: 7.6 },
  { id: 't4', nome: 'mela verde', classe: 'mela', colore: 0.15, grandezza: 7 },
  { id: 't5', nome: 'limone', classe: 'limone', colore: 0.41, grandezza: 6.8 },
  { id: 't6', nome: 'limone grande', classe: 'limone', colore: 0.38, grandezza: 7.6 },
  { id: 't7', nome: 'arancia', classe: 'arancia', colore: 0.64, grandezza: 8.8 },
  { id: 't8', nome: 'arancia piccola', classe: 'arancia', colore: 0.67, grandezza: 7.4 },
];

/** Distanza tra due frutti: colore e grandezza pesano allo stesso modo (la grandezza va da 5 a 10 cm). */
const distanza = (a: { colore: number; grandezza: number }, b: { colore: number; grandezza: number }) => Math.hypot(a.colore - b.colore, (a.grandezza - b.grandezza) / 5);

/** L'IA guarda l'esempio più simile tra quelli che ha imparato e ne copia la risposta. */
export function riconosci(allenamento: Esempio[], f: { colore: number; grandezza: number }): Classe | null {
  let migliore: Esempio | null = null, d = Infinity;
  for (const e of allenamento) {
    const q = distanza(e, f);
    if (q < d) { d = q; migliore = e; }
  }
  return migliore?.classe ?? null;
}

export function prova(allenamento: Esempio[]) {
  const risposte = PROVA.map((f) => ({ frutto: f, risposta: riconosci(allenamento, f) }));
  const giuste = risposte.filter((r) => r.risposta === r.frutto.classe).length;
  return { risposte, giuste, percentuale: Math.round((giuste / PROVA.length) * 100) };
}

/** Allenamento iniziale, «con un pregiudizio»: nessuna mela verde tra gli esempi. */
export const INIZIALE = ALLENAMENTO.filter((e) => e.nome !== 'mela verde').map((e) => e.id);
export const SOGLIA = 85;
