// Rilievo dal vero: un'aula rettangolare vista dall'alto, con porta e finestre. Misure in centimetri.

export type Pt = [number, number];

export const AULA = { l: 640, p: 520 };

/** Punti su cui si può appoggiare il metro: angoli, stipiti della porta, spalle delle finestre. */
export const PUNTI: Record<string, Pt> = {
  A: [0, 0], B: [640, 0], C: [640, 520], D: [0, 520],
  P1: [60, 520], P2: [150, 520],
  F1: [120, 0], F2: [280, 0], F3: [380, 0], F4: [540, 0],
};

/** Le misure da scrivere sullo schizzo: quali punti misurano e il valore vero. */
export const MISURE = [
  { id: 'lunghezza', da: 'A', a: 'B' },
  { id: 'larghezza', da: 'B', a: 'C' },
  { id: 'porta', da: 'P1', a: 'P2' },
  { id: 'distanzaPorta', da: 'D', a: 'P1' },
  { id: 'finestra', da: 'F1', a: 'F2' },
  { id: 'traFinestre', da: 'F2', a: 'F3' },
] as const;
export type IdMisura = (typeof MISURE)[number]['id'];

export const distanza = (a: string, b: string) => Math.round(Math.hypot(PUNTI[a][0] - PUNTI[b][0], PUNTI[a][1] - PUNTI[b][1]));
export const valoreVero = (id: IdMisura) => {
  const m = MISURE.find((x) => x.id === id)!;
  return distanza(m.da, m.a);
};
export const TOLLERANZA = 2;
export const giusta = (id: IdMisura, v: number) => Math.abs(v - valoreVero(id)) <= TOLLERANZA;

/** In scala 1:50 un centimetro reale diventa 0,2 mm sul foglio. */
export const SCALA = 50;
export const suFoglioMm = (cm: number) => (cm * 10) / SCALA;
