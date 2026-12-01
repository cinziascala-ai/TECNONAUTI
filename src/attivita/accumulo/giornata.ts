// Una giornata di sole in una casa con pannelli fotovoltaici e batteria: modello orario semplificato (valori indicativi).
export const PANNELLI = [1.5, 3, 4.5, 6] as const; // kW di picco
export const BATTERIE = [0, 5, 10, 15] as const; // kWh
export type Lavatrice = 'sera' | 'mezzogiorno';
export const EURO_KWP = 1500, EURO_KWH_BATTERIA = 600;
const RENDIMENTO = 0.95; // in carica e in scarica: circa il 90% andata e ritorno

/** Produzione in kWh nell'ora h (da h a h+1) per ogni kW di pannelli, in una bella giornata di primavera. */
export const solePerKw = (h: number) => 0.55 * Math.max(0, Math.sin((Math.PI * (h + 0.5 - 6)) / 13));

/** Consumo della casa in kWh nell'ora h. */
export function consumo(h: number, lavatrice: Lavatrice) {
  let c = 0.15; // frigorifero, router, standby
  if (h === 7 || h === 8) c += 0.6; // colazione, docce
  if (h === 12 || h === 13) c += 0.4; // pranzo
  if (h >= 18 && h <= 21) c += 0.8; // cena, luci, televisione
  if ((lavatrice === 'sera' && (h === 20 || h === 21)) || (lavatrice === 'mezzogiorno' && (h === 11 || h === 12))) c += 0.5;
  return c;
}

export interface Ora { h: number; sole: number; consumo: number; carica: number; prelievo: number; immissione: number }

export function simula(kwp: number, capacita: number, lavatrice: Lavatrice) {
  let soc = 0;
  let ore: Ora[] = [];
  // due giorni: il primo serve solo a «riempire» la batteria come in una giornata qualsiasi
  for (let giorno = 0; giorno < 2; giorno++) {
    ore = [];
    for (let h = 0; h < 24; h++) {
      const sole = solePerKw(h) * kwp, c = consumo(h, lavatrice);
      let prelievo = 0, immissione = 0;
      const netto = sole - c;
      if (netto >= 0) {
        const entra = Math.min(netto, (capacita - soc) / RENDIMENTO);
        soc += entra * RENDIMENTO;
        immissione = netto - entra;
      } else {
        const esce = Math.min(-netto, soc * RENDIMENTO);
        soc -= esce / RENDIMENTO;
        prelievo = -netto - esce;
      }
      ore.push({ h, sole, consumo: c, carica: soc, prelievo, immissione });
    }
  }
  const somma = (k: keyof Ora) => ore.reduce((s, o) => s + o[k], 0);
  const consumato = somma('consumo'), prodotto = somma('sole'), prelevato = somma('prelievo'), immesso = somma('immissione');
  return {
    ore,
    consumato,
    prodotto,
    prelevato,
    immesso,
    autosufficienza: 1 - prelevato / consumato, // quota dei consumi coperta dal sole
    autoconsumo: prodotto ? 1 - immesso / prodotto : 0, // quota del sole usata in casa
    costo: kwp * EURO_KWP + capacita * EURO_KWH_BATTERIA,
  };
}

export const AUTOSUFFICIENZA_ALTA = 0.8, SPESA_MAX = 9000, AUTOSUFFICIENZA_SENZA = 0.5;
/** Sfida 1: la casa usa l'energia del sole per almeno l'80% dei consumi, spendendo al massimo 9000 €. */
export const sfidaAutonomia = (r: ReturnType<typeof simula>) => r.autosufficienza >= AUTOSUFFICIENZA_ALTA && r.costo <= SPESA_MAX;
/** Sfida 2: senza batteria, coprire con il sole almeno metà dei consumi. */
export const sfidaSenzaBatteria = (r: ReturnType<typeof simula>, capacita: number) => capacita === 0 && r.autosufficienza >= AUTOSUFFICIENZA_SENZA;
