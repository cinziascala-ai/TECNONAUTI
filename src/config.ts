// Configurazione e testi dell'interfaccia (si modificano nei due file JSON nella cartella principale).
import configurazione from '../configurazione.json';
import testi from '../testi-interfaccia.json';

export const config = configurazione as typeof configurazione & { urlScriptRisultati: string };
export const T = testi;

/** Sostituisce {nome} con i valori: fmt("Ciao {nome}", { nome: "Ada" }) */
export function fmt(testo: string, valori: Record<string, string | number> = {}): string {
  return testo.replace(/\{(\w+)\}/g, (_, k: string) => (k in valori ? String(valori[k]) : `{${k}}`));
}

/** Testo con il nome dell'app al posto di {app} */
export function conApp(testo: string): string {
  return fmt(testo, { app: config.nomeApp });
}
