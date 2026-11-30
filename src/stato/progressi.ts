// Progressi dello studente nelle tappe (salvati solo su questo dispositivo).
import { z } from 'zod';
import { creaNegozio } from './archivio';

const schemaTappa = z.object({
  arrivato: z.boolean().catch(false),
  esplorati: z.array(z.string()).catch([]),
  teoriaLetta: z.boolean().catch(false),
  attivita: z.array(z.number().int()).catch([]),
  migliorePercentuale: z.number().min(0).max(100).nullable().catch(null),
  prove: z.number().int().min(0).catch(0),
  timbro: z.string().nullable().catch(null),
});
export type ProgressoTappa = z.infer<typeof schemaTappa>;

const schemaInvio = z.object({ id: z.string(), dati: z.record(z.string(), z.unknown()), tentativi: z.number().catch(0) });
export type InvioInCoda = z.infer<typeof schemaInvio>;

const schema = z.object({
  tappe: z.record(z.string(), schemaTappa).catch({}),
  premiVisti: z.array(z.string()).catch([]),
  coda: z.array(schemaInvio).catch([]),
});
export type Progressi = z.infer<typeof schema>;

export const PROGRESSO_VUOTO: ProgressoTappa = {
  arrivato: false,
  esplorati: [],
  teoriaLetta: false,
  attivita: [],
  migliorePercentuale: null,
  prove: 0,
  timbro: null,
};

export const useProgressi = creaNegozio<Progressi>('progressi', schema, { tappe: {}, premiVisti: [], coda: [] });

export function progressoDi(stato: Progressi, chiave: string): ProgressoTappa {
  return stato.tappe[chiave] ?? PROGRESSO_VUOTO;
}

function aggiorna(chiave: string, modifica: (p: ProgressoTappa) => Partial<ProgressoTappa>) {
  useProgressi.setState((s) => {
    const attuale = s.tappe[chiave] ?? PROGRESSO_VUOTO;
    return { tappe: { ...s.tappe, [chiave]: { ...attuale, ...modifica(attuale) } } };
  });
}

export const segnaArrivo = (chiave: string) => aggiorna(chiave, () => ({ arrivato: true }));
export const segnaTeoria = (chiave: string) => aggiorna(chiave, () => ({ teoriaLetta: true }));
export const segnaEsplorato = (chiave: string, id: string) =>
  aggiorna(chiave, (p) => ({ esplorati: p.esplorati.includes(id) ? p.esplorati : [...p.esplorati, id] }));
export const segnaAttivita = (chiave: string, indice: number) =>
  aggiorna(chiave, (p) => ({ attivita: p.attivita.includes(indice) ? p.attivita : [...p.attivita, indice] }));

export function registraProva(chiave: string, percentuale: number, superata: boolean) {
  if (superata && !useProgressi.getState().tappe[chiave]?.timbro) window.setTimeout(() => import('../suoni/suoni').then((m) => m.suona('timbro')), 400);
  aggiorna(chiave, (p) => ({
    prove: p.prove + 1,
    migliorePercentuale: Math.max(p.migliorePercentuale ?? 0, percentuale),
    timbro: p.timbro ?? (superata ? new Date().toISOString() : null),
  }));
}

export function segnaPremiVisti(ids: string[]) {
  useProgressi.setState((s) => ({ premiVisti: [...new Set([...s.premiVisti, ...ids])] }));
}

export function azzeraProgressi() {
  useProgressi.setState({ tappe: {}, premiVisti: [], coda: [] });
}

export function aggiungiInCoda(invio: InvioInCoda) {
  useProgressi.setState((s) => ({ coda: [...s.coda.filter((i) => i.id !== invio.id), invio] }));
}

export function togliDaCoda(id: string) {
  useProgressi.setState((s) => ({ coda: s.coda.filter((i) => i.id !== id) }));
}
