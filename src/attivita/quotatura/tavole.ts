// Caccia all'errore nella quotatura: tre pezzi disegnati in proiezione, con quote giuste e quote sbagliate.
// Coordinate in millimetri, con l'asse y verso il basso (come sul foglio).
import type { TAVOLE_QUOTATURA } from '../../contenuti/elenchi';

export type IdTavola = (typeof TAVOLE_QUOTATURA)[number];
type Pt = [number, number];

export type CodiceErrore = 'unita' | 'simbolo-diametro' | 'ripetuta' | 'sul-contorno' | 'freccia' | 'nascosta' | 'cifra-sotto' | 'sovrabbondante' | 'orientamento';

/** La regola che ogni errore viola (norme UNI EN ISO sulla quotatura, in forma semplice). */
export const REGOLE: Record<CodiceErrore, string> = {
  unita: "Nel disegno tecnico le misure si scrivono in millimetri e l'unità di misura non si scrive: basta il numero.",
  'simbolo-diametro': 'Davanti alla misura di un diametro si scrive sempre il simbolo Ø.',
  ripetuta: 'Ogni misura si scrive una volta sola: una quota ripetuta è un errore, anche se il numero è giusto.',
  'sul-contorno': 'La linea di misura non deve mai coincidere con una linea del contorno o con un asse: si traccia staccata dal pezzo, tra due linee di riferimento.',
  freccia: 'La linea di misura termina con due frecce, che toccano le linee di riferimento.',
  nascosta: 'Non si quota sugli spigoli nascosti (le linee tratteggiate): quella misura si mette nella vista in cui lo spigolo si vede, oppure in una sezione.',
  'cifra-sotto': 'La cifra si scrive sopra la linea di misura, al centro, senza toccarla.',
  sovrabbondante: "Se ci sono la lunghezza totale e tutte le parti, una quota è di troppo: si dice sovrabbondante. Si toglie, oppure si scrive tra parentesi come quota «ausiliaria», solo per informazione.",
  orientamento: 'Le cifre si devono leggere guardando il foglio dal basso oppure da destra: sulle quote verticali la cifra va a sinistra della linea, scritta dal basso verso l\'alto.',
};

export interface QuotaLineare {
  id: string;
  tipo: 'lineare';
  /** o = misura orizzontale, v = misura verticale */
  verso: 'o' | 'v';
  da: Pt;
  a: Pt;
  /** coordinata della linea di misura: y per le orizzontali, x per le verticali */
  linea: number;
  testo: string;
  cifra?: 'sopra' | 'sotto';
  frecce?: 1 | 2;
  /** cifra capovolta (si legge da sinistra) */
  capovolta?: boolean;
  /** la linea di misura è tracciata sul contorno, senza linee di riferimento */
  senzaRiferimenti?: boolean;
  dove: string;
  errore?: CodiceErrore;
  correzione?: Partial<Omit<QuotaLineare, 'id' | 'tipo'>> | 'togli' | 'ausiliaria';
  nota?: string;
}
export interface QuotaDiametro {
  id: string;
  tipo: 'diametro';
  c: Pt;
  r: number;
  /** inclinazione della linea di misura, in gradi */
  angolo: number;
  testo: string;
  dove: string;
  errore?: CodiceErrore;
  correzione?: { testo: string };
  nota?: string;
}
export type Quota = QuotaLineare | QuotaDiametro;

export interface Tavola {
  /** contorni in vista: percorsi SVG in mm */
  contorni: string[];
  nascoste: [Pt, Pt][];
  assi: [Pt, Pt][];
  cerchi: { c: Pt; r: number }[];
  quote: Quota[];
}

export const TAVOLE: Record<IdTavola, Tavola> = {
  piastra: {
    contorni: ['M0 0 H120 V60 H0 Z'],
    nascoste: [],
    assi: [[[42, 30], [78, 30]], [[60, 12], [60, 48]]],
    cerchi: [{ c: [60, 30], r: 15 }],
    quote: [
      { id: 'p1', tipo: 'lineare', verso: 'o', da: [0, 60], a: [120, 60], linea: 74, testo: '120', dove: 'larghezza, in basso', nota: 'Larghezza totale: linea di misura staccata dal pezzo, frecce che toccano le linee di riferimento, cifra al centro sopra la linea.' },
      { id: 'p2', tipo: 'lineare', verso: 'v', da: [120, 0], a: [120, 60], linea: 134, testo: '60 mm', dove: 'altezza, a destra', errore: 'unita', correzione: { testo: '60' } },
      { id: 'p3', tipo: 'lineare', verso: 'o', da: [0, 0], a: [60, 0], linea: -12, testo: '60', dove: 'posizione del foro, in alto', nota: "Posizione del centro del foro, misurata dal bordo sinistro fino all'asse verticale del foro." },
      { id: 'p4', tipo: 'lineare', verso: 'o', da: [0, 0], a: [120, 0], linea: -26, testo: '120', dove: 'larghezza, in alto', errore: 'ripetuta', correzione: 'togli' },
      { id: 'p5', tipo: 'diametro', c: [60, 30], r: 15, angolo: 45, testo: '30', dove: 'foro', errore: 'simbolo-diametro', correzione: { testo: 'Ø30' } },
      { id: 'p6', tipo: 'lineare', verso: 'v', da: [0, 60], a: [0, 30], linea: -14, testo: '30', dove: 'altezza del foro, a sinistra', nota: 'Cifra a sinistra della linea, leggibile guardando il foglio da destra.' },
    ],
  },
  squadra: {
    contorni: ['M0 0 H40 V40 H100 V70 H0 Z'],
    nascoste: [[[60, 40], [60, 70]], [[80, 40], [80, 70]]],
    assi: [[[70, 34], [70, 76]]],
    cerchi: [],
    quote: [
      { id: 's1', tipo: 'lineare', verso: 'o', da: [0, 70], a: [100, 70], linea: 94, testo: '100', dove: 'larghezza, in basso', nota: 'Quota più grande, più lontana dal pezzo.' },
      { id: 's2', tipo: 'lineare', verso: 'v', da: [0, 0], a: [0, 70], linea: -14, testo: '70', dove: 'altezza, a sinistra' },
      { id: 's3', tipo: 'lineare', verso: 'v', da: [100, 40], a: [100, 70], linea: 100, testo: '30', dove: 'base, a destra', senzaRiferimenti: true, errore: 'sul-contorno', correzione: { linea: 114, senzaRiferimenti: false } },
      { id: 's4', tipo: 'lineare', verso: 'o', da: [0, 0], a: [40, 0], linea: -12, testo: '40', dove: 'montante, in alto', frecce: 1, errore: 'freccia', correzione: { frecce: 2 } },
      { id: 's5', tipo: 'lineare', verso: 'o', da: [60, 40], a: [80, 40], linea: 28, testo: '20', dove: 'foro nascosto', errore: 'nascosta', correzione: 'togli' },
      { id: 's6', tipo: 'lineare', verso: 'o', da: [0, 70], a: [70, 76], linea: 82, testo: '70', dove: 'posizione del foro, in basso', nota: 'Quota più piccola, più vicina al pezzo: le linee non si incrociano. Qui si usa l\'asse del foro come linea di riferimento.' },
    ],
  },
  perno: {
    contorni: ['M0 10 H80 V20 H120 V40 H80 V50 H0 Z', 'M80 20 V40'],
    nascoste: [],
    assi: [[[-8, 30], [128, 30]]],
    cerchi: [],
    quote: [
      { id: 'n1', tipo: 'lineare', verso: 'o', da: [0, 50], a: [120, 40], linea: 74, testo: '120', dove: 'lunghezza totale, in basso' },
      { id: 'n2', tipo: 'lineare', verso: 'o', da: [0, 50], a: [80, 50], linea: 60, testo: '80', cifra: 'sotto', dove: 'parte grossa, in basso', errore: 'cifra-sotto', correzione: { cifra: 'sopra' } },
      { id: 'n3', tipo: 'lineare', verso: 'o', da: [80, 10], a: [120, 20], linea: 2, testo: '40', dove: 'parte sottile, in alto', errore: 'sovrabbondante', correzione: 'ausiliaria' },
      { id: 'n4', tipo: 'lineare', verso: 'v', da: [0, 10], a: [0, 50], linea: -12, testo: 'Ø40', dove: 'diametro grande, a sinistra', nota: 'Nella vista di un cilindro il diametro si quota con una quota lineare, con il simbolo Ø.' },
      { id: 'n5', tipo: 'lineare', verso: 'v', da: [120, 20], a: [120, 40], linea: 134, testo: 'Ø20', capovolta: true, dove: 'diametro piccolo, a destra', errore: 'orientamento', correzione: { capovolta: false } },
    ],
  },
};

/** La quota come va disegnata: originale, oppure corretta se l'errore è già stato trovato. */
export function quotaDaDisegnare(q: Quota, corretta: boolean): Quota | null {
  if (!corretta || !q.errore || !q.correzione) return q;
  if (q.correzione === 'togli') return null;
  if (q.correzione === 'ausiliaria') return { ...q, testo: `(${q.testo})` };
  return { ...q, ...q.correzione } as Quota;
}

export function erroriDi(t: Tavola) {
  return t.quote.filter((q) => q.errore).length;
}
