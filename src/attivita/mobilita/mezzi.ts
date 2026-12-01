// Mobilità sostenibile: i mezzi di trasporto a confronto e la settimana di spostamenti di una famiglia.

export const MEZZI = ['piedi', 'bici', 'autobus', 'treno', 'autoBenzina', 'autoElettrica'] as const;
export type Mezzo = (typeof MEZZI)[number];

/** Grammi di CO₂ per kWh di elettricità prodotta in Italia (valore medio indicativo). */
export const CO2_KWH = 250;

interface Dati {
  /** velocità media in km/h */
  velocita: number;
  /** minuti fissi: attesa, parcheggio, strada fino alla stazione */
  attesa: number;
  /** grammi di CO₂ per km: per ogni persona (mezzi pubblici) o per tutto il veicolo (auto) */
  co2: number;
  /** euro per km: per persona (biglietto) o per veicolo (carburante o elettricità) */
  costo: number;
  /** kWh per km, per persona o per veicolo come sopra */
  energia: number;
  /** true se i valori valgono per il veicolo intero, da dividere tra chi viaggia */
  veicolo: boolean;
  /** true se ci si muove con le proprie gambe */
  attivo: boolean;
}

export const DATI: Record<Mezzo, Dati> = {
  piedi: { velocita: 5, attesa: 0, co2: 0, costo: 0, energia: 0, veicolo: false, attivo: true },
  bici: { velocita: 15, attesa: 2, co2: 0, costo: 0, energia: 0, veicolo: false, attivo: true },
  autobus: { velocita: 15, attesa: 8, co2: 70, costo: 0.1, energia: 0.26, veicolo: false, attivo: false },
  treno: { velocita: 60, attesa: 15, co2: 30, costo: 0.08, energia: 0.1, veicolo: false, attivo: false },
  autoBenzina: { velocita: 0, attesa: 5, co2: 170, costo: 0.12, energia: 0.6, veicolo: true, attivo: false },
  autoElettrica: { velocita: 0, attesa: 5, co2: 0.17 * CO2_KWH, costo: 0.17 * 0.3, energia: 0.17, veicolo: true, attivo: false },
};

/** In città l'auto va piano; fuori città va più veloce. */
const velocitaAuto = (km: number) => (km <= 10 ? 25 : 45);

export interface Tragitto {
  id: string;
  km: number;
  /** quante volte alla settimana (andata e ritorno contano come due) */
  volte: number;
  persone: number;
  /** tempo massimo accettabile, in minuti */
  maxMinuti: number;
  mezzi: Mezzo[];
}

export const TRAGITTI: Tragitto[] = [
  { id: 'scuola', km: 2, volte: 10, persone: 1, maxMinuti: 30, mezzi: ['piedi', 'bici', 'autobus', 'autoBenzina', 'autoElettrica'] },
  { id: 'lavoroMamma', km: 15, volte: 10, persone: 1, maxMinuti: 45, mezzi: ['bici', 'autobus', 'treno', 'autoBenzina', 'autoElettrica'] },
  { id: 'lavoroPapa', km: 6, volte: 10, persone: 1, maxMinuti: 45, mezzi: ['piedi', 'bici', 'autobus', 'autoBenzina', 'autoElettrica'] },
  { id: 'spesa', km: 3, volte: 2, persone: 2, maxMinuti: 45, mezzi: ['piedi', 'bici', 'autobus', 'autoBenzina', 'autoElettrica'] },
  { id: 'gita', km: 40, volte: 2, persone: 4, maxMinuti: 90, mezzi: ['treno', 'autoBenzina', 'autoElettrica'] },
];

/** Tempo, CO₂ (g), costo (€), energia (kWh) e minuti di movimento di UN viaggio di un tragitto con un mezzo. */
export function viaggio(t: Tragitto, m: Mezzo) {
  const d = DATI[m];
  const v = d.veicolo ? velocitaAuto(t.km) : d.velocita;
  const minuti = Math.round((t.km / v) * 60 + d.attesa);
  const quanti = d.veicolo ? 1 : t.persone; // l'auto si divide tra chi viaggia, i biglietti si pagano a testa
  return {
    minuti,
    co2: d.co2 * t.km * quanti,
    costo: d.costo * t.km * quanti,
    energia: d.energia * t.km * quanti,
    movimento: d.attivo ? minuti * t.persone : 0,
  };
}

export type Scelte = Record<string, Mezzo>;

/** I totali della settimana. */
export function settimana(scelte: Scelte) {
  let co2 = 0, costo = 0, energia = 0, movimento = 0;
  const troppoLenti: string[] = [];
  for (const t of TRAGITTI) {
    const r = viaggio(t, scelte[t.id]);
    co2 += r.co2 * t.volte;
    costo += r.costo * t.volte;
    energia += r.energia * t.volte;
    movimento += r.movimento * t.volte;
    if (r.minuti > t.maxMinuti) troppoLenti.push(t.id);
  }
  return { co2, costo, energia, movimento, troppoLenti };
}

export const TUTTA_AUTO: Scelte = Object.fromEntries(TRAGITTI.map((t) => [t.id, 'autoBenzina']));
export const RIFERIMENTO = settimana(TUTTA_AUTO);

/** Sfida: CO₂ al massimo il 30% della settimana tutta in auto a benzina, tutti i tempi rispettati, almeno 150 minuti di movimento. */
export const QUOTA_CO2 = 0.3, MOVIMENTO_MIN = 150;
export function riuscita(scelte: Scelte) {
  const s = settimana(scelte);
  return { ...s, ok: s.co2 <= RIFERIMENTO.co2 * QUOTA_CO2 && s.troppoLenti.length === 0 && s.movimento >= MOVIMENTO_MIN };
}
