// Bilancio energetico semplificato di una casa di 100 m²: dispersioni, impianto, rinnovabili e classe energetica.
// I numeri sono indicativi (casa in una zona fredda del Nord Italia) e servono a confrontare gli interventi.

export const SUPERFICIE = 100; // m²

/** Fabbisogno di calore della casa com'è (kWh/m² all'anno), diviso per dove si disperde. */
export const DISPERSIONI = { pareti: 72, tetto: 40, finestre: 32, altro: 16 } as const;
export type Parte = keyof typeof DISPERSIONI;
export const ACQUA_CALDA = 20; // kWh/m² all'anno
export const ELETTRICITA = 20; // luci ed elettrodomestici, kWh/m² all'anno
export const FATTORE_ELETTRICO = 2; // energia primaria per ogni kWh elettrico preso dalla rete

export type Impianto = 'caldaia' | 'condensazione' | 'pompa';
export type Intervento = 'cappotto' | 'tetto' | 'finestre' | 'valvole' | 'solareTermico' | 'fotovoltaico' | 'led';

export interface Casa {
  interventi: Set<Intervento>;
  impianto: Impianto;
}

/** Costo indicativo di ogni scelta, in euro. */
export const COSTI: Record<Intervento | Impianto, number> = {
  cappotto: 25000, tetto: 12000, finestre: 10000, valvole: 600, solareTermico: 5000, fotovoltaico: 8000, led: 300,
  caldaia: 0, condensazione: 3000, pompa: 12000,
};

/** Quanto calore arriva all'acqua dei termosifoni per ogni kWh di combustibile (o, per la pompa di calore, di elettricità). */
const RENDIMENTO: Record<Impianto, number> = { caldaia: 0.7, condensazione: 0.95, pompa: 3.5 };

export function dispersioni(c: Casa): Record<Parte, number> {
  const i = c.interventi;
  const d = {
    pareti: DISPERSIONI.pareti * (i.has('cappotto') ? 0.3 : 1),
    tetto: DISPERSIONI.tetto * (i.has('tetto') ? 0.25 : 1),
    finestre: DISPERSIONI.finestre * (i.has('finestre') ? 0.5 : 1),
    altro: DISPERSIONI.altro,
  };
  // le valvole termostatiche evitano di scaldare troppo le stanze
  if (i.has('valvole')) for (const k of Object.keys(d) as Parte[]) d[k] *= 0.92;
  return d;
}

export interface Bilancio {
  calore: number; // fabbisogno di riscaldamento, kWh/m²
  primaria: number; // energia primaria non rinnovabile per riscaldamento e acqua calda, kWh/m²
  classe: Classe;
  bolletta: number; // euro all'anno, per riscaldamento, acqua calda ed elettricità
  co2: number; // kg all'anno
  costo: number; // euro spesi per gli interventi
}

export const CLASSI = ['A4', 'A3', 'A2', 'A1', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export type Classe = (typeof CLASSI)[number];
/** Limiti superiori (kWh/m² all'anno) di ogni classe, in una scala semplificata. */
export const LIMITI: Record<Classe, number> = { A4: 15, A3: 25, A2: 35, A1: 45, B: 60, C: 80, D: 100, E: 130, F: 170, G: Infinity };
export const classeDi = (ep: number): Classe => CLASSI.find((c) => ep < LIMITI[c])!;

export function bilancio(c: Casa): Bilancio {
  const calore = Object.values(dispersioni(c)).reduce((a, b) => a + b, 0);
  const acqua = ACQUA_CALDA * (c.interventi.has('solareTermico') ? 0.4 : 1);
  const elettricitaCasa = ELETTRICITA * (c.interventi.has('led') ? 0.6 : 1);
  let primaria: number, combustibile = 0, elettricitaImpianto = 0;
  if (c.impianto === 'pompa') {
    elettricitaImpianto = (calore + acqua) / RENDIMENTO.pompa;
    primaria = elettricitaImpianto * FATTORE_ELETTRICO;
  } else {
    combustibile = (calore + acqua) / RENDIMENTO[c.impianto];
    primaria = combustibile;
  }
  // il fotovoltaico produce elettricità: prima copre l'impianto, poi luci ed elettrodomestici
  const pv = c.interventi.has('fotovoltaico') ? 25 : 0;
  const coperto = Math.min(pv, elettricitaImpianto);
  primaria -= coperto * FATTORE_ELETTRICO;
  const daRete = Math.max(0, elettricitaImpianto + elettricitaCasa - pv);
  const bolletta = SUPERFICIE * (combustibile * 0.11 + daRete * 0.25);
  const co2 = SUPERFICIE * (combustibile * 0.2 + daRete * 0.27);
  const costo = [...c.interventi].reduce((s, x) => s + COSTI[x], COSTI[c.impianto]);
  return { calore, primaria: Math.max(0, primaria), classe: classeDi(Math.max(0, primaria)), bolletta, co2, costo };
}
