// Dalla pelle al cuoio: le fasi della lavorazione e la scelta della concia per ogni prodotto.
export const FASI = ['rinverdimento', 'calcinazione', 'scarnatura', 'concia', 'tintura', 'rifinitura'] as const;
export type Fase = (typeof FASI)[number];

/** Le fasi mescolate in un ordine fisso, diverso da quello giusto. */
export const FASI_MESCOLATE: Fase[] = ['concia', 'rinverdimento', 'rifinitura', 'scarnatura', 'tintura', 'calcinazione'];

export type Concia = 'vegetale' | 'cromo';
export const PRODOTTI: { id: string; concia: Concia }[] = [
  { id: 'suola', concia: 'vegetale' },
  { id: 'giacca', concia: 'cromo' },
  { id: 'cintura', concia: 'vegetale' },
  { id: 'guanti', concia: 'cromo' },
  { id: 'sella', concia: 'vegetale' },
  { id: 'divano', concia: 'cromo' },
];

/** Aggiunge una fase alla sequenza solo se è quella giusta; altrimenti la sequenza resta com'è. */
export function aggiungi(sequenza: Fase[], fase: Fase): { sequenza: Fase[]; giusta: boolean } {
  const giusta = FASI[sequenza.length] === fase;
  return { sequenza: giusta ? [...sequenza, fase] : sequenza, giusta };
}
