// I consumi elettrici di una casa in un anno: per ogni apparecchio si sceglie un'opzione (valori indicativi).
export interface Opzione { id: string; kwh: number; spesa: number } // kWh all'anno, euro da spendere per cambiare
export interface Apparecchio { id: string; opzioni: Opzione[]; iniziale: string }

export const APPARECCHI: Apparecchio[] = [
  { id: 'frigorifero', iniziale: 'vecchio', opzioni: [{ id: 'vecchio', kwh: 450, spesa: 0 }, { id: 'classeE', kwh: 220, spesa: 450 }, { id: 'classeA', kwh: 110, spesa: 750 }] },
  { id: 'luci', iniziale: 'incandescenza', opzioni: [{ id: 'incandescenza', kwh: 657, spesa: 0 }, { id: 'alogene', kwh: 460, spesa: 30 }, { id: 'led', kwh: 88, spesa: 50 }] },
  { id: 'lavatrice', iniziale: 'l60', opzioni: [{ id: 'l90', kwh: 416, spesa: 0 }, { id: 'l60', kwh: 208, spesa: 0 }, { id: 'l40', kwh: 125, spesa: 0 }, { id: 'l30', kwh: 83, spesa: 0 }] },
  { id: 'lavastoviglie', iniziale: 'intensivo', opzioni: [{ id: 'intensivo', kwh: 390, spesa: 0 }, { id: 'eco', kwh: 234, spesa: 0 }] },
  { id: 'standby', iniziale: 'acceso', opzioni: [{ id: 'acceso', kwh: 88, spesa: 0 }, { id: 'ciabatta', kwh: 0, spesa: 15 }] },
  { id: 'acquaCalda', iniziale: 'boiler', opzioni: [{ id: 'boiler', kwh: 1700, spesa: 0 }, { id: 'pompaCalore', kwh: 570, spesa: 1500 }] },
];

export const EURO_KWH = 0.3, CO2_KWH = 0.25; // €/kWh e kg di CO₂ per kWh
export type Scelte = Record<string, string>;
export const INIZIALI: Scelte = Object.fromEntries(APPARECCHI.map((a) => [a.id, a.iniziale]));

const opzione = (a: Apparecchio, s: Scelte) => a.opzioni.find((o) => o.id === s[a.id])!;
const totale = (s: Scelte) => APPARECCHI.reduce((t, a) => t + opzione(a, s).kwh, 0);
export const KWH_INIZIALI = totale(INIZIALI);

export function bolletta(s: Scelte) {
  const kwh = totale(s);
  const spesa = APPARECCHI.reduce((t, a) => t + opzione(a, s).spesa, 0);
  const risparmio = KWH_INIZIALI - kwh;
  const risparmioEuro = risparmio * EURO_KWH;
  return { kwh, euro: kwh * EURO_KWH, co2: kwh * CO2_KWH, spesa, risparmio, risparmioEuro, anni: risparmioEuro > 0 ? spesa / risparmioEuro : 0, quota: kwh / KWH_INIZIALI };
}

export const kwhDi = (a: Apparecchio, id: string) => a.opzioni.find((o) => o.id === id)!.kwh;

export const QUOTA_META = 0.5, RISPARMIO_MIN = 800, SPESA_POCA = 100;
/** Sfida 1: dimezzare i consumi della casa. */
export const sfidaMeta = (b: ReturnType<typeof bolletta>) => b.quota <= QUOTA_META;
/** Sfida 2: risparmiare almeno 800 kWh all'anno spendendo al massimo 100 €. */
export const sfidaEconomica = (b: ReturnType<typeof bolletta>) => b.risparmio >= RISPARMIO_MIN && b.spesa <= SPESA_POCA;
