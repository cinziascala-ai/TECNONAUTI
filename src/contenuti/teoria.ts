// Analisi di teoria.md: capitoli ("## Titolo") e blocchi speciali (":::chiave" … ":::").
import { BLOCCHI_TEORIA, MATERIE, type Materia, type TipoBlocco } from './elenchi';

export interface NodoMappa {
  testo: string;
  figli: NodoMappa[];
}

export interface Segmento {
  tipo: 'md' | TipoBlocco;
  testo: string;
  riga: number;
  /** titolo del box, termine della definizione o materia del ponte */
  argomento?: string;
  materia?: Materia;
  mappa?: NodoMappa;
}

export interface Sezione {
  id: string;
  titolo: string;
  segmenti: Segmento[];
}

export interface Teoria {
  titolo?: string;
  sezioni: Sezione[];
}

export interface ErroreTeoria {
  riga?: number;
  messaggio: string;
  gravita: 'errore' | 'avviso';
}

/** "Il vetro soffiato!" → "il-vetro-soffiato" */
export function creaId(testo: string): string {
  return testo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ALIAS_MATERIE: Record<string, Materia> = {
  'educazione-civica': 'educazione-civica',
  'ed-civica': 'educazione-civica',
  civica: 'educazione-civica',
  'agenda-2030': 'educazione-civica',
  'educazione-fisica': 'educazione-fisica',
  'ed-fisica': 'educazione-fisica',
  'scienze-motorie': 'educazione-fisica',
  'arte-e-immagine': 'arte',
  arte: 'arte',
  clil: 'inglese',
};

export function riconosciMateria(testo: string): Materia | undefined {
  const id = creaId(testo);
  if ((MATERIE as readonly string[]).includes(id)) return id as Materia;
  return ALIAS_MATERIE[id];
}

/** Trasforma un elenco puntato rientrato in un albero. */
export function analizzaMappa(testo: string): { radice?: NodoMappa; errore?: string } {
  const righe = testo.split('\n').filter((r) => r.trim());
  const pila: { livello: number; nodo: NodoMappa }[] = [];
  const radici: NodoMappa[] = [];
  for (const r of righe) {
    const m = /^(\s*)[-*+]\s+(.+)$/.exec(r.replace(/\t/g, '  '));
    if (!m) return { errore: `nella mappa ogni riga deve iniziare con "- " (riga: "${r.trim()}")` };
    const livello = m[1].length;
    const nodo: NodoMappa = { testo: m[2].trim(), figli: [] };
    while (pila.length && pila[pila.length - 1].livello >= livello) pila.pop();
    if (pila.length) pila[pila.length - 1].nodo.figli.push(nodo);
    else radici.push(nodo);
    pila.push({ livello, nodo });
  }
  if (radici.length === 0) return { errore: 'la mappa è vuota' };
  if (radici.length > 1)
    return { errore: `la mappa deve avere un solo argomento principale in cima (ne ho trovati ${radici.length}: rientra gli altri con due spazi)` };
  return { radice: radici[0] };
}

export function analizzaTeoria(sorgente: string): { teoria: Teoria; errori: ErroreTeoria[] } {
  // toglie i commenti <!-- … --> mantenendo i numeri di riga
  const testo = sorgente.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ''));
  const righe = testo.split('\n');
  const errori: ErroreTeoria[] = [];
  const teoria: Teoria = { sezioni: [] };
  let sezione: Sezione = { id: 'introduzione', titolo: 'Introduzione', segmenti: [] };
  let md: string[] = [];
  let rigaMd = 1;
  let blocco: { tipo: string; argomento?: string; riga: number; righe: string[] } | null = null;

  const chiudiMd = () => {
    const t = md.join('\n').trim();
    if (t) sezione.segmenti.push({ tipo: 'md', testo: t, riga: rigaMd });
    md = [];
  };
  const chiudiSezione = () => {
    chiudiMd();
    if (sezione.segmenti.length || sezione.id !== 'introduzione') teoria.sezioni.push(sezione);
  };

  righe.forEach((riga, i) => {
    const n = i + 1;
    const apertura = /^:::\s*([A-Za-zÀ-ÿ-]+)\s*(.*?)\s*$/.exec(riga);
    const chiusura = /^:::\s*$/.test(riga);
    if (blocco) {
      if (chiusura) {
        const corpo = blocco.righe.join('\n').trim();
        const seg: Segmento = { tipo: blocco.tipo as TipoBlocco, testo: corpo, riga: blocco.riga, argomento: blocco.argomento || undefined };
        if (blocco.tipo === 'ponte') {
          seg.materia = riconosciMateria(blocco.argomento ?? '');
          if (!seg.materia)
            errori.push({
              riga: blocco.riga,
              gravita: 'avviso',
              messaggio: `materia "${blocco.argomento ?? ''}" non riconosciuta. Scrivi per esempio ":::ponte storia". Materie: ${MATERIE.join(', ')}`,
            });
        }
        if (blocco.tipo === 'mappa') {
          const { radice, errore } = analizzaMappa(corpo);
          if (errore) errori.push({ riga: blocco.riga, gravita: 'errore', messaggio: errore });
          else seg.mappa = radice;
        }
        if (!corpo && blocco.tipo !== 'mappa') errori.push({ riga: blocco.riga, gravita: 'avviso', messaggio: `il blocco ":::${blocco.tipo}" è vuoto` });
        if (blocco.tipo !== 'mappa' || seg.mappa) sezione.segmenti.push(seg);
        blocco = null;
        rigaMd = n + 1;
      } else if (apertura) {
        errori.push({
          riga: n,
          gravita: 'errore',
          messaggio: `si apre ":::${apertura[1]}" ma il blocco ":::${blocco.tipo}" aperto alla riga ${blocco.riga} non è ancora chiuso. Aggiungi una riga con solo ":::"`,
        });
      } else blocco.righe.push(riga);
      return;
    }
    if (apertura) {
      const tipo = apertura[1].toLowerCase();
      if (!(BLOCCHI_TEORIA as readonly string[]).includes(tipo)) {
        errori.push({ riga: n, gravita: 'errore', messaggio: `blocco ":::${apertura[1]}" sconosciuto. Blocchi possibili: ${BLOCCHI_TEORIA.join(', ')}` });
        md.push(riga);
        return;
      }
      chiudiMd();
      blocco = { tipo, argomento: apertura[2], riga: n, righe: [] };
      return;
    }
    if (chiusura) {
      errori.push({ riga: n, gravita: 'avviso', messaggio: 'c\'è un ":::" di chiusura senza un blocco aperto' });
      return;
    }
    const h1 = /^#\s+(.+)$/.exec(riga);
    if (h1 && !teoria.titolo && !teoria.sezioni.length && !sezione.segmenti.length && !md.join('').trim()) {
      teoria.titolo = h1[1].trim();
      rigaMd = n + 1;
      return;
    }
    const h2 = /^##\s+(.+?)\s*#*\s*$/.exec(riga);
    if (h2) {
      chiudiSezione();
      let id = creaId(h2[1]) || `capitolo-${teoria.sezioni.length + 1}`;
      while (teoria.sezioni.some((s) => s.id === id)) id += '-2';
      sezione = { id, titolo: h2[1].trim(), segmenti: [] };
      rigaMd = n + 1;
      return;
    }
    if (!md.length) rigaMd = n;
    md.push(riga);
  });
  if (blocco) {
    const b = blocco as { tipo: string; riga: number };
    errori.push({ riga: b.riga, gravita: 'errore', messaggio: `il blocco ":::${b.tipo}" non è chiuso: aggiungi una riga con solo ":::" alla fine del blocco` });
  }
  chiudiSezione();
  if (!teoria.sezioni.length) errori.push({ gravita: 'avviso', messaggio: 'la teoria è vuota' });
  // immagini senza testo alternativo
  righe.forEach((r, i) => {
    if (/!\[\s*\]\(/.test(r)) errori.push({ riga: i + 1, gravita: 'avviso', messaggio: 'immagine senza descrizione: scrivi una breve descrizione tra [ ] per chi non vede' });
  });
  return { teoria, errori };
}

export interface VersioneStudio {
  capitoli: string[];
  chiavi: Segmento[];
  definizioni: Segmento[];
  mappe: NodoMappa[];
}

/** Estrae dalla scheda completa la sintesi da studiare. */
export function estraiStudio(teoria: Teoria): VersioneStudio {
  const tutti = teoria.sezioni.flatMap((s) => s.segmenti);
  return {
    capitoli: teoria.sezioni.filter((s) => s.id !== 'introduzione').map((s) => s.titolo),
    chiavi: tutti.filter((s) => s.tipo === 'chiave'),
    definizioni: tutti.filter((s) => s.tipo === 'definizione'),
    mappe: tutti.filter((s) => s.tipo === 'mappa' && s.mappa).map((s) => s.mappa!),
  };
}
