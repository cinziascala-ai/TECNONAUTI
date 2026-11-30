// Scale di rappresentazione: 1:20 vuol dire che 1 mm sul disegno corrisponde a 20 mm nella realtà.

export interface Scala {
  disegno: number;
  reale: number;
}

export function leggiScala(testo: string): Scala {
  const [a, b] = testo.split(':').map((x) => Number(x.trim()));
  return { disegno: a, reale: b };
}

/** Misura sul disegno, in millimetri, di una misura reale in centimetri. */
export function suDisegnoMm(realeCm: number, s: Scala): number {
  return (realeCm * 10 * s.disegno) / s.reale;
}

/** Misura reale, in centimetri, di una misura sul disegno in millimetri. */
export function realeCm(disegnoMm: number, s: Scala): number {
  return (disegnoMm * s.reale) / s.disegno / 10;
}

/** Tipo di scala: di riduzione, al vero o di ingrandimento. */
export function tipoScala(s: Scala): 'riduzione' | 'vero' | 'ingrandimento' {
  return s.disegno === s.reale ? 'vero' : s.disegno < s.reale ? 'riduzione' : 'ingrandimento';
}

/** Legge un numero scritto all'italiana (virgola o punto). */
export function leggiNumero(testo: string): number | null {
  const n = Number(testo.replace(/\s/g, '').replace(',', '.'));
  return testo.trim() && Number.isFinite(n) ? n : null;
}

/** Arrotonda e scrive un numero all'italiana, con al massimo due decimali. */
export function scriviNumero(n: number): string {
  return (Math.round(n * 100) / 100).toLocaleString('it-IT');
}

/** La risposta è giusta? Tolleranza di mezzo millimetro sul disegno. */
export function rispostaGiusta(chiesto: 'disegno' | 'reale', risposta: number, atteso: number, s: Scala): boolean {
  const tolleranzaMm = 0.5;
  return chiesto === 'disegno' ? Math.abs(risposta - atteso) <= tolleranzaMm : Math.abs(suDisegnoMm(risposta, s) - suDisegnoMm(atteso, s)) <= tolleranzaMm + 1e-9;
}
