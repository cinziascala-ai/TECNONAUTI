// La centrale elettrica: modelli semplificati di cinque tipi di centrale, con le grandezze principali.
import type { TIPI_CENTRALE } from '../../contenuti/elenchi';

export type TipoCentrale = (typeof TIPI_CENTRALE)[number];

/** Consumo medio di elettricità di una famiglia in un anno (kWh) e di calore per riscaldarne la casa (kWh). */
export const CONSUMO_CASA = 2700;
export const CALORE_CASA = 10000;

// ---------- Idroelettrica ----------
/** Potenza (MW) di una centrale idroelettrica: P = ρ · g · Q · H · η. */
export function idro(portata: number, salto: number, rendimento = 0.9) {
  return (1000 * 9.81 * portata * salto * rendimento) / 1e6;
}
/** Nel pompaggio si recupera circa il 75% dell'energia usata per riportare l'acqua in alto. */
export const RENDIMENTO_POMPAGGIO = 0.75;

// ---------- Eolica ----------
export const ROTORI = [
  { diametro: 40, nominale: 0.5 },
  { diametro: 80, nominale: 2 },
  { diametro: 120, nominale: 4.5 },
];
export const VENTO_MIN = 3, VENTO_MAX = 25;
/** Potenza (MW) di un aerogeneratore: P = ½ ρ A v³ Cp, fino alla potenza nominale; sotto i 3 m/s e sopra i 25 m/s è fermo. */
export function eolica(vento: number, diametro: number) {
  const r = ROTORI.find((x) => x.diametro === diametro) ?? ROTORI[1];
  if (vento < VENTO_MIN || vento > VENTO_MAX) return 0;
  const A = Math.PI * (diametro / 2) ** 2;
  return Math.min(r.nominale, (0.5 * 1.225 * A * vento ** 3 * 0.4) / 1e6);
}

// ---------- Solare fotovoltaico ----------
export type Stagione = 'estate' | 'inverno';
export type Orientamento = 'sud' | 'est' | 'ovest' | 'nord';
export const PANNELLO_W = 400; // potenza di un pannello sotto il sole pieno
const ORIENTA: Record<Orientamento, number> = { sud: 1, est: 0.8, ovest: 0.8, nord: 0.45 };
const SOLE: Record<Stagione, { alba: number; tramonto: number; massimo: number }> = {
  estate: { alba: 5.5, tramonto: 20.5, massimo: 0.75 },
  inverno: { alba: 7.5, tramonto: 16.5, massimo: 0.4 },
};
/** Frazione del sole pieno che arriva sui pannelli a una certa ora. */
export function irraggiamento(ora: number, stagione: Stagione) {
  const s = SOLE[stagione];
  if (ora <= s.alba || ora >= s.tramonto) return 0;
  return s.massimo * Math.sin((Math.PI * (ora - s.alba)) / (s.tramonto - s.alba));
}
/** Potenza (kW) di un impianto con n pannelli, a una certa ora. */
export const fotovoltaico = (n: number, ora: number, stagione: Stagione, orientamento: Orientamento) => (n * PANNELLO_W * irraggiamento(ora, stagione) * ORIENTA[orientamento]) / 1000;
/** Energia prodotta in un giorno (kWh), sommando ora per ora. */
export function energiaGiorno(n: number, stagione: Stagione, orientamento: Orientamento) {
  let e = 0;
  for (let h = 0; h < 24; h += 0.25) e += fotovoltaico(n, h, stagione, orientamento) * 0.25;
  return e;
}

// ---------- Termoelettrica ----------
export const COMBUSTIBILI = {
  carbone: { rendimento: 0.38, co2: 0.9, potereCalorifico: 7 }, // co2 in kg per kWh elettrico, potere calorifico in kWh per kg
  olio: { rendimento: 0.38, co2: 0.75, potereCalorifico: 11.6 },
  gas: { rendimento: 0.4, co2: 0.5, potereCalorifico: 13.9 },
  cicloCombinato: { rendimento: 0.58, co2: 0.35, potereCalorifico: 13.9 },
} as const;
export type Combustibile = keyof typeof COMBUSTIBILI;
/** Combustibile bruciato in un'ora (tonnellate) e CO₂ emessa in un'ora (tonnellate) per produrre P MW. */
export function termo(P: number, c: Combustibile) {
  const k = COMBUSTIBILI[c];
  const calore = P / k.rendimento; // MW di calore dal combustibile
  return { combustibile: (calore * 1000) / k.potereCalorifico / 1000, co2: (P * 1000 * k.co2) / 1000, calore, perso: calore - P };
}

// ---------- Termovalorizzatore ----------
export const ABITANTI = 200000;
export const RIFIUTI_PRO_CAPITE = 500; // kg all'anno
const POTERE_RIFIUTI = 3; // kWh per kg
/** Energia di un anno dai rifiuti non differenziati di una città: elettricità e, se c'è il teleriscaldamento, calore (MWh). */
export function rifiuti(differenziata: number, teleriscaldamento: boolean) {
  const tonnellate = (ABITANTI * RIFIUTI_PRO_CAPITE * (1 - differenziata)) / 1000;
  const energia = tonnellate * 1000 * POTERE_RIFIUTI / 1000; // MWh contenuti nei rifiuti
  const elettrica = energia * (teleriscaldamento ? 0.2 : 0.25);
  const calore = teleriscaldamento ? energia * 0.5 : 0;
  return {
    tonnellate,
    elettrica,
    calore,
    caseElettricita: Math.round((elettrica * 1000) / CONSUMO_CASA),
    caseRiscaldate: Math.round((calore * 1000) / CALORE_CASA),
    ceneri: tonnellate * 0.2,
  };
}

/** Case alimentate per un anno da una centrale di P MW che lavora un certo numero di ore equivalenti. */
export const caseAlimentate = (P: number, ore: number) => Math.round((P * ore * 1000) / CONSUMO_CASA);
export const ORE: Record<TipoCentrale, number> = { termoelettrica: 6000, idroelettrica: 3500, eolica: 2000, solare: 1300, rifiuti: 7500 };
