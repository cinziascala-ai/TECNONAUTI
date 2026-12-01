// Teoria delle ombre in vista di fronte: dove cade la fine dell'ombra portata, con il sole (raggi paralleli) o con una lampada (raggi divergenti).
export type Luce = { tipo: 'sole'; pendenza: number } | { tipo: 'lampada'; x: number; y: number };
export type Oggetto = { tipo: 'palo'; x: number; h: number } | { tipo: 'cubo'; x: number; l: number; h: number };
export interface Prova { luce: Luce; oggetto: Oggetto }

/** Il punto in cima all'oggetto che proietta la fine dell'ombra (per il cubo è lo spigolo lontano dalla luce). */
export const cima = (o: Oggetto): [number, number] => (o.tipo === 'palo' ? [o.x, o.h] : [o.x + o.l, o.h]);
/** Dove comincia l'ombra portata sul terreno. */
export const piede = (o: Oggetto) => (o.tipo === 'palo' ? o.x : o.x + o.l);

/** Ascissa sul terreno della fine dell'ombra: si traccia il raggio di luce che passa per la cima. */
export function fineOmbra({ luce, oggetto }: Prova): number {
  const [x, h] = cima(oggetto);
  if (luce.tipo === 'sole') return x + h / luce.pendenza;
  return luce.x + ((x - luce.x) * luce.y) / (luce.y - h);
}

export const TOLLERANZA = 0.3;
export const giusta = (p: Prova, x: number) => Math.abs(x - fineOmbra(p)) <= TOLLERANZA;

/** Angolo del sole sull'orizzonte, in gradi. */
export const angoloSole = (pendenza: number) => (Math.atan(pendenza) * 180) / Math.PI;

export const PROVE: Prova[] = [
  { luce: { tipo: 'sole', pendenza: 1 }, oggetto: { tipo: 'palo', x: 2, h: 2 } },
  { luce: { tipo: 'sole', pendenza: 0.5 }, oggetto: { tipo: 'palo', x: 2, h: 2 } },
  { luce: { tipo: 'lampada', x: 1, y: 4 }, oggetto: { tipo: 'palo', x: 3, h: 2 } },
  { luce: { tipo: 'lampada', x: 2, y: 3 }, oggetto: { tipo: 'palo', x: 4, h: 2 } },
  { luce: { tipo: 'sole', pendenza: 2 }, oggetto: { tipo: 'cubo', x: 2, l: 2, h: 2 } },
];
