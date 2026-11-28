// Salvataggio sicuro sul dispositivo (localStorage / sessionStorage).
// Se il salvataggio non è disponibile (navigazione privata, memoria piena, dati rovinati)
// l'app continua a funzionare con i valori predefiniti.
import { create, type StoreApi, type UseBoundStore } from 'zustand';
import type { z } from 'zod';

const PREFISSO = 'tecnonauti:';

function contenitore(tipo: 'local' | 'session'): Storage | null {
  try {
    const s = tipo === 'local' ? window.localStorage : window.sessionStorage;
    const prova = `${PREFISSO}prova`;
    s.setItem(prova, '1');
    s.removeItem(prova);
    return s;
  } catch {
    return null;
  }
}

export function leggi<T>(chiave: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>, predefinito: T, tipo: 'local' | 'session' = 'local'): T {
  try {
    const grezzo = contenitore(tipo)?.getItem(PREFISSO + chiave);
    if (!grezzo) return predefinito;
    const r = schema.safeParse(JSON.parse(grezzo));
    return r.success ? r.data : predefinito;
  } catch {
    return predefinito;
  }
}

let avvisoMostrato = false;
export function scrivi(chiave: string, valore: unknown, tipo: 'local' | 'session' = 'local'): boolean {
  try {
    const s = contenitore(tipo);
    if (!s) throw new Error('non disponibile');
    s.setItem(PREFISSO + chiave, JSON.stringify(valore));
    return true;
  } catch {
    if (!avvisoMostrato) {
      avvisoMostrato = true;
      console.warn('Non riesco a salvare i progressi su questo dispositivo.');
    }
    return false;
  }
}

export function cancella(chiave: string, tipo: 'local' | 'session' = 'local') {
  try {
    contenitore(tipo)?.removeItem(PREFISSO + chiave);
  } catch {
    /* niente da fare */
  }
}

export function salvataggioDisponibile(): boolean {
  return contenitore('local') !== null;
}

/** Crea un "negozio" di dati che si salva da solo a ogni modifica. */
export function creaNegozio<T extends object>(
  chiave: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  predefinito: T,
  tipo: 'local' | 'session' = 'local',
): UseBoundStore<StoreApi<T>> {
  const negozio = create<T>()(() => leggi(chiave, schema, predefinito, tipo));
  negozio.subscribe((stato) => scrivi(chiave, stato, tipo));
  return negozio;
}
