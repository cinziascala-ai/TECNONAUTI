// Configurazione e testi dell'interfaccia (si modificano nei due file JSON nella cartella principale).
import configurazione from '../configurazione.json';
import testi from '../testi-interfaccia.json';

// PIN docente e chiave di controllo: sul sito pubblicato arrivano dai «segreti» di GitHub
// (PIN_DOCENTE e CHIAVE_CONTROLLO, vedi DEPLOY.md), così non si leggono nel repository.
// Sul proprio computer, senza segreti, valgono quelli di configurazione.json.
const pinSegreto = import.meta.env.VITE_PIN_DOCENTE?.trim();
const chiaveSegreta = import.meta.env.VITE_CHIAVE_CONTROLLO?.trim();

export const config = {
  ...configurazione,
  pinDocente: pinSegreto || configurazione.pinDocente,
  chiaveControllo: chiaveSegreta || configurazione.chiaveControllo,
} as typeof configurazione & { urlScriptRisultati: string };
export const T = testi;

/** Sostituisce {nome} con i valori: fmt("Ciao {nome}", { nome: "Ada" }) */
export function fmt(testo: string, valori: Record<string, string | number> = {}): string {
  return testo.replace(/\{(\w+)\}/g, (_, k: string) => (k in valori ? String(valori[k]) : `{${k}}`));
}

/** Testo con il nome dell'app al posto di {app} */
export function conApp(testo: string): string {
  return fmt(testo, { app: config.nomeApp });
}
