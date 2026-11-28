// Correzione delle risposte e codice di controllo del riepilogo.
import type { Domanda } from '../contenuti/schemi';

export type Risposta =
  | { tipo: 'scelta-multipla'; scelta: number | null }
  | { tipo: 'vero-falso'; valore: boolean | null }
  | { tipo: 'abbinamento'; abbinamenti: (number | null)[] }
  | { tipo: 'ordinamento'; ordine: number[] }
  | { tipo: 'completamento'; parole: string[] }
  | { tipo: 'trascina-immagine'; posizioni: (number | null)[] };

export interface Correzione {
  punti: number;
  max: number;
  data: string;
  corretta: string;
}

const NESSUNA = '(nessuna risposta)';

export function normalizza(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Le parole da completare: "Il [[vetro|cristallo]] è…" → [["vetro","cristallo"]] */
export function buchi(testo: string): string[][] {
  return [...testo.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].split('|').map((s) => s.trim()));
}

export function rispostaVuota(d: Domanda, ordineIniziale?: number[]): Risposta {
  switch (d.tipo) {
    case 'scelta-multipla':
      return { tipo: d.tipo, scelta: null };
    case 'vero-falso':
      return { tipo: d.tipo, valore: null };
    case 'abbinamento':
      return { tipo: d.tipo, abbinamenti: d.coppie.map(() => null) };
    case 'ordinamento':
      return { tipo: d.tipo, ordine: ordineIniziale ?? d.elementi.map((_, i) => i) };
    case 'completamento':
      return { tipo: d.tipo, parole: buchi(d.testo).map(() => '') };
    case 'trascina-immagine':
      return { tipo: d.tipo, posizioni: d.etichette.map(() => null) };
  }
}

export function completa(r: Risposta): boolean {
  switch (r.tipo) {
    case 'scelta-multipla':
      return r.scelta !== null;
    case 'vero-falso':
      return r.valore !== null;
    case 'abbinamento':
      return r.abbinamenti.every((x) => x !== null);
    case 'ordinamento':
      return true;
    case 'completamento':
      return r.parole.every((p) => p.trim());
    case 'trascina-immagine':
      return r.posizioni.every((x) => x !== null);
  }
}

const arrotonda = (n: number) => Math.round(n * 100) / 100;

export function correggi(d: Domanda, r: Risposta): Correzione {
  const max = d.punti;
  switch (d.tipo) {
    case 'scelta-multipla': {
      const s = r.tipo === d.tipo ? r.scelta : null;
      return { max, punti: s === d.corretta ? max : 0, data: s === null ? NESSUNA : d.opzioni[s], corretta: d.opzioni[d.corretta] };
    }
    case 'vero-falso': {
      const v = r.tipo === d.tipo ? r.valore : null;
      return { max, punti: v === d.corretta ? max : 0, data: v === null ? NESSUNA : v ? 'Vero' : 'Falso', corretta: d.corretta ? 'Vero' : 'Falso' };
    }
    case 'abbinamento': {
      const a = r.tipo === d.tipo ? r.abbinamenti : [];
      const giusti = d.coppie.filter((_, i) => a[i] === i).length;
      return {
        max,
        punti: arrotonda((giusti / d.coppie.length) * max),
        data: d.coppie.map((c, i) => `${c.sinistra} → ${a[i] != null ? d.coppie[a[i]!].destra : '?'}`).join('; '),
        corretta: d.coppie.map((c) => `${c.sinistra} → ${c.destra}`).join('; '),
      };
    }
    case 'ordinamento': {
      const o = r.tipo === d.tipo ? r.ordine : d.elementi.map((_, i) => i);
      const giusti = o.filter((v, i) => v === i).length;
      return {
        max,
        punti: giusti === d.elementi.length ? max : arrotonda((giusti / d.elementi.length) * max * 0.5),
        data: o.map((i) => d.elementi[i]).join(' → '),
        corretta: d.elementi.join(' → '),
      };
    }
    case 'completamento': {
      const p = r.tipo === d.tipo ? r.parole : [];
      const attese = buchi(d.testo);
      const giusti = attese.filter((alt, i) => alt.some((a) => normalizza(a) === normalizza(p[i] ?? ''))).length;
      return { max, punti: arrotonda((giusti / attese.length) * max), data: p.map((x) => x || '…').join(', '), corretta: attese.map((a) => a[0]).join(', ') };
    }
    case 'trascina-immagine': {
      const pos = r.tipo === d.tipo ? r.posizioni : [];
      const giusti = d.etichette.filter((_, i) => pos[i] === i).length;
      return {
        max,
        punti: arrotonda((giusti / d.etichette.length) * max),
        data: d.etichette.map((e, i) => `${e.testo}: punto ${pos[i] != null ? pos[i]! + 1 : '?'}`).join('; '),
        corretta: d.etichette.map((e, i) => `${e.testo}: punto ${i + 1}`).join('; '),
      };
    }
  }
}

// ---------- Codice di controllo ----------

/** Funzione di hash "cyrb53" (la stessa è nello script Google Apps Script). */
export function cyrb53(str: string, seme = 0): number {
  let h1 = 0xdeadbeef ^ seme, h2 = 0x41c6ce57 ^ seme;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export interface DatiRiepilogo {
  chiaveTappa: string;
  titoloTappa: string;
  data: string;
  nome: string;
  cognome: string;
  classe: string;
  punteggio: number;
  totale: number;
  percentuale: number;
  superata: boolean;
  soglia: number;
  risposte: { domanda: string; data: string; corretta: string; punti: number; max: number }[];
}

export function testoDaFirmare(r: DatiRiepilogo): string {
  return [r.chiaveTappa, r.data, r.nome.trim(), r.cognome.trim(), r.classe.trim(), r.punteggio, r.totale, r.percentuale, r.risposte.map((x) => `${x.punti}/${x.max}`).join(',')].join('|');
}

export function codiceControllo(r: DatiRiepilogo, chiave: string): string {
  const h = cyrb53(testoDaFirmare(r) + '|' + chiave).toString(16).toUpperCase().padStart(14, '0');
  return `TN-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
}
