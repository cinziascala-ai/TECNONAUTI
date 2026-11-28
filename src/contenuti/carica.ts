// Caricamento dei contenuti dalla cartella /content (al momento della costruzione del sito).
import { controllaCoerenza, validaPremi, validaQuiz, validaTappa, validaTeoria, type ErroreContenuto } from './valida';
import type { Premi, Quiz, Tappa } from './schemi';
import type { Teoria } from './teoria';

const fileTappe = import.meta.glob('/content/classe-*/*/tappa.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const fileTeoria = import.meta.glob('/content/classe-*/*/teoria.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const fileQuiz = import.meta.glob('/content/classe-*/*/quiz.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const filePremi = import.meta.glob('/content/premi.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export interface VoceTappa {
  /** es. "classe-1/vetro-murano" */
  chiave: string;
  cartella: string;
  tappa?: Tappa;
  errori: ErroreContenuto[];
}

function nomeFile(percorso: string) {
  return percorso.replace(/^\//, '');
}

export const catalogo: VoceTappa[] = Object.entries(fileTappe)
  .map(([percorso, testo]) => {
    const chiave = percorso.replace(/^\/content\//, '').replace(/\/tappa\.json$/, '');
    const { dati, errori } = validaTappa(testo, nomeFile(percorso), chiave);
    return { chiave, cartella: `/content/${chiave}`, tappa: dati, errori };
  })
  .sort((a, b) => {
    const ta = a.tappa, tb = b.tappa;
    if (!ta || !tb) return a.chiave.localeCompare(b.chiave);
    return ta.classe - tb.classe || ta.ordine - tb.ordine || ta.titolo.localeCompare(tb.titolo);
  });

export function trovaTappa(chiave: string): VoceTappa | undefined {
  return catalogo.find((v) => v.chiave === chiave);
}

const PREMI_PREDEFINITI: Premi = {
  punti: { arrivo: 10, esplorazione: 5, teoria: 20, attivita: 30, provaMassimo: 100 },
  livelli: [{ livello: 1, nome: 'Apprendista', xp: 0 }],
  medaglie: [],
  accessori: [],
};

const premiLetti = (() => {
  const testo = filePremi['/content/premi.json'];
  if (testo === undefined) return { dati: PREMI_PREDEFINITI, errori: [] as ErroreContenuto[] };
  const r = validaPremi(testo, 'content/premi.json');
  return { dati: r.dati ?? PREMI_PREDEFINITI, errori: r.errori };
})();

export const premi: Premi = premiLetti.dati;
export const erroriPremi: ErroreContenuto[] = premiLetti.errori;

export async function caricaTeoria(voce: VoceTappa): Promise<{ teoria?: Teoria; errori: ErroreContenuto[] }> {
  const percorso = `${voce.cartella}/teoria.md`;
  const carica = fileTeoria[percorso];
  if (!carica) return { errori: [{ file: nomeFile(percorso), messaggio: 'il file teoria.md non c\'è', gravita: 'avviso' }] };
  try {
    const { dati, errori } = validaTeoria(await carica(), nomeFile(percorso));
    const coerenza = dati && voce.tappa ? controllaCoerenza(voce.tappa, dati, nomeFile(`${voce.cartella}/tappa.json`)) : [];
    return { teoria: dati, errori: [...errori, ...coerenza] };
  } catch {
    return { errori: [{ file: nomeFile(percorso), messaggio: 'non riesco a leggere il file', gravita: 'errore' }] };
  }
}

export async function caricaQuiz(voce: VoceTappa): Promise<{ quiz?: Quiz; errori: ErroreContenuto[] }> {
  const percorso = `${voce.cartella}/quiz.json`;
  const carica = fileQuiz[percorso];
  if (!carica) return { errori: [{ file: nomeFile(percorso), messaggio: 'il file quiz.json non c\'è', gravita: 'avviso' }] };
  try {
    const { dati, errori } = validaQuiz(await carica(), nomeFile(percorso));
    return { quiz: dati, errori };
  } catch {
    return { errori: [{ file: nomeFile(percorso), messaggio: 'non riesco a leggere il file', gravita: 'errore' }] };
  }
}

/** Controlla tutti i file (usato nell'area docente). */
export async function controllaTutto(): Promise<ErroreContenuto[]> {
  const errori: ErroreContenuto[] = [...erroriPremi];
  for (const voce of catalogo) {
    errori.push(...voce.errori);
    if (!voce.tappa) continue;
    errori.push(...(await caricaTeoria(voce)).errori, ...(await caricaQuiz(voce)).errori);
  }
  return errori;
}

/** Regola di visibilità per gli studenti. */
export function visibilePerStudenti(t: Tappa, oggi = new Date()): boolean {
  if (t.visibileStudenti) return true;
  if (t.dataSblocco) {
    const [a, m, g] = t.dataSblocco.split('-').map(Number);
    return oggi >= new Date(a, m - 1, g);
  }
  return false;
}
