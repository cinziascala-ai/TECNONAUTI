// Progetta un oggetto: una lampada da scrivania, scelta parte per parte, valutata secondo i requisiti di un incarico.

export type Criterio = 'sicurezza' | 'ergonomia' | 'sostenibilita';
export const CRITERI: Criterio[] = ['sicurezza', 'ergonomia', 'sostenibilita'];

export interface Opzione {
  id: string;
  costo: number; // euro
  effetti: Partial<Record<Criterio, number>>;
}
export interface Scelta {
  id: string;
  opzioni: Opzione[];
}

export const SCELTE: Scelta[] = [
  {
    id: 'materiale',
    opzioni: [
      { id: 'legno', costo: 12, effetti: { sostenibilita: 1 } },
      { id: 'alluminio', costo: 15, effetti: {} },
      { id: 'plasticaRiciclata', costo: 6, effetti: { sostenibilita: 1 } },
      { id: 'acciaioCromato', costo: 18, effetti: { sostenibilita: -1 } },
    ],
  },
  {
    id: 'base',
    opzioni: [
      { id: 'leggera', costo: 3, effetti: { sicurezza: -1, ergonomia: -1 } },
      { id: 'pesante', costo: 7, effetti: { sicurezza: 1 } },
      { id: 'morsetto', costo: 6, effetti: { sicurezza: 1, ergonomia: 1 } },
    ],
  },
  {
    id: 'luce',
    opzioni: [
      { id: 'incandescenza', costo: 1, effetti: { sicurezza: -2, sostenibilita: -2 } },
      { id: 'alogena', costo: 3, effetti: { sicurezza: -1, sostenibilita: -1 } },
      { id: 'led', costo: 5, effetti: { sicurezza: 1, sostenibilita: 1 } },
    ],
  },
  {
    id: 'braccio',
    opzioni: [
      { id: 'fisso', costo: 2, effetti: { ergonomia: -1 } },
      { id: 'snodato', costo: 8, effetti: { ergonomia: 2 } },
    ],
  },
  {
    id: 'paralume',
    opzioni: [
      { id: 'metallo', costo: 4, effetti: { sicurezza: -1 } },
      { id: 'tessuto', costo: 5, effetti: {} },
      { id: 'plasticaOpaca', costo: 3, effetti: { sicurezza: 1, sostenibilita: -1 } },
    ],
  },
  {
    id: 'interruttore',
    opzioni: [
      { id: 'cavo', costo: 1, effetti: {} },
      { id: 'dimmer', costo: 6, effetti: { ergonomia: 1, sostenibilita: 1 } },
    ],
  },
  {
    id: 'forma',
    opzioni: [
      { id: 'spigoli', costo: 0, effetti: { sicurezza: -1 } },
      { id: 'arrotondata', costo: 2, effetti: { sicurezza: 1 } },
    ],
  },
];

export type Progetto = Record<string, string>;

export const PROGETTO_INIZIALE: Progetto = Object.fromEntries(SCELTE.map((s) => [s.id, s.opzioni[0].id]));

export function valuta(p: Progetto) {
  const punti: Record<Criterio, number> = { sicurezza: 3, ergonomia: 3, sostenibilita: 3 };
  let costo = 0;
  for (const s of SCELTE) {
    const o = s.opzioni.find((x) => x.id === p[s.id]) ?? s.opzioni[0];
    costo += o.costo;
    for (const c of CRITERI) punti[c] += o.effetti[c] ?? 0;
  }
  for (const c of CRITERI) punti[c] = Math.max(1, Math.min(5, punti[c]));
  return { punti, costo };
}

export interface Incarico {
  id: string;
  minimi: Partial<Record<Criterio, number>>;
  costoMassimo: number;
}

export const INCARICHI: Incarico[] = [
  { id: 'bambino', minimi: { sicurezza: 5, sostenibilita: 3 }, costoMassimo: 40 },
  { id: 'architetto', minimi: { ergonomia: 5, sicurezza: 3 }, costoMassimo: 70 },
  { id: 'riuso', minimi: { sostenibilita: 5, sicurezza: 3 }, costoMassimo: 30 },
];

export function verifica(p: Progetto, inc: Incarico) {
  const { punti, costo } = valuta(p);
  const mancano = CRITERI.filter((c) => punti[c] < (inc.minimi[c] ?? 0));
  return { ok: mancano.length === 0 && costo <= inc.costoMassimo, mancano, troppoCaro: costo > inc.costoMassimo, punti, costo };
}
