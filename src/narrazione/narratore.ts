// Lettura ad alta voce con la Web Speech API, frase per frase, con evidenziazione.
// Se esiste un file audio registrato, si usa quello al posto della voce sintetica.
import { useSyncExternalStore } from 'react';
import { useImpostazioni } from '../stato/impostazioni';

type Stato = { id: string | null };
let stato: Stato = { id: null };
const ascoltatori = new Set<() => void>();
function imposta(s: Stato) {
  stato = s;
  ascoltatori.forEach((f) => f());
}

export const sintesiDisponibile = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let voci: SpeechSynthesisVoice[] = [];
function aggiornaVoci() {
  if (!sintesiDisponibile) return;
  voci = window.speechSynthesis.getVoices();
  ascoltatori.forEach((f) => f());
}
if (sintesiDisponibile) {
  aggiornaVoci();
  window.speechSynthesis.addEventListener?.('voiceschanged', aggiornaVoci);
}

export function vociItaliane(): SpeechSynthesisVoice[] {
  return voci.filter((v) => v.lang.toLowerCase().startsWith('it'));
}

function scegliVoce(): SpeechSynthesisVoice | undefined {
  if (!voci.length && sintesiDisponibile) voci = window.speechSynthesis.getVoices();
  const { voce } = useImpostazioni.getState();
  const italiane = vociItaliane();
  return italiane.find((v) => v.name === voce) ?? italiane.find((v) => /google|natural|online/i.test(v.name)) ?? italiane[0];
}

// ---------- Evidenziazione ----------
const SELETTORE_BLOCCHI = 'h1,h2,h3,h4,h5,p,li,dt,dd,td,th,figcaption,blockquote,.leggibile';
type CSSConHighlights = typeof CSS & { highlights?: Map<string, unknown> };
const HighlightCostruttore = (globalThis as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
const highlights = typeof CSS !== 'undefined' ? (CSS as CSSConHighlights).highlights : undefined;

interface Frase {
  testo: string;
  range?: Range;
  blocco: HTMLElement;
}

function dividiFrasi(testo: string): { inizio: number; fine: number }[] {
  const risultato: { inizio: number; fine: number }[] = [];
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment(t: string): Iterable<{ segment: string; index: number }> } }).Segmenter;
  if (Seg) {
    for (const s of new Seg('it', { granularity: 'sentence' }).segment(testo)) {
      if (s.segment.trim()) risultato.push({ inizio: s.index, fine: s.index + s.segment.length });
    }
    return risultato;
  }
  const re = /[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(testo))) if (m[0].trim()) risultato.push({ inizio: m.index, fine: m.index + m[0].length });
  return risultato;
}

function raccogliFrasi(radice: HTMLElement): Frase[] {
  const tutti = Array.from(radice.querySelectorAll<HTMLElement>(SELETTORE_BLOCCHI)).filter(
    (el) => !el.closest('[data-non-leggere]') && !el.querySelector(SELETTORE_BLOCCHI),
  );
  const blocchi = tutti.length ? tutti : [radice];
  const frasi: Frase[] = [];
  for (const blocco of blocchi) {
    const nodi: Text[] = [];
    const walker = document.createTreeWalker(blocco, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => ((n.parentElement?.closest('[data-non-leggere]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)),
    });
    while (walker.nextNode()) nodi.push(walker.currentNode as Text);
    const testo = nodi.map((n) => n.data).join('');
    if (!testo.trim()) continue;
    const posizione = (offset: number): [Text, number] => {
      let somma = 0;
      for (const n of nodi) {
        if (offset <= somma + n.data.length) return [n, offset - somma];
        somma += n.data.length;
      }
      const ultimo = nodi[nodi.length - 1];
      return [ultimo, ultimo.data.length];
    };
    for (const { inizio, fine } of dividiFrasi(testo)) {
      let range: Range | undefined;
      try {
        range = document.createRange();
        const [na, oa] = posizione(inizio);
        const [nb, ob] = posizione(fine);
        range.setStart(na, oa);
        range.setEnd(nb, ob);
      } catch {
        range = undefined;
      }
      frasi.push({ testo: testo.slice(inizio, fine).trim(), range, blocco });
    }
  }
  return frasi;
}

let bloccoEvidenziato: HTMLElement | null = null;
function evidenzia(f: Frase | null) {
  bloccoEvidenziato?.classList.remove('in-lettura');
  bloccoEvidenziato = null;
  if (highlights && HighlightCostruttore) {
    highlights.delete('lettura');
    if (f?.range) highlights.set('lettura', new HighlightCostruttore(f.range));
  } else if (f) {
    bloccoEvidenziato = f.blocco;
    f.blocco.classList.add('in-lettura');
  }
  if (f) {
    const r = f.range?.getBoundingClientRect() ?? f.blocco.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight - 80) f.blocco.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

// ---------- Lettura ----------
let audioCorrente: HTMLAudioElement | null = null;
let generazione = 0;

export function ferma() {
  generazione++;
  if (sintesiDisponibile) window.speechSynthesis.cancel();
  if (audioCorrente) {
    audioCorrente.pause();
    audioCorrente = null;
  }
  evidenzia(null);
  imposta({ id: null });
}

/** Legge il contenuto di un elemento della pagina. */
export function leggiElemento(el: HTMLElement, id: string, audio?: string) {
  ferma();
  const mia = generazione;
  if (audio) {
    const a = new Audio(audio);
    audioCorrente = a;
    a.playbackRate = useImpostazioni.getState().velocita;
    a.onended = () => mia === generazione && ferma();
    a.onerror = () => {
      // se il file audio non funziona, si passa alla voce sintetica
      if (mia === generazione) leggiElemento(el, id);
    };
    imposta({ id });
    a.play().catch(() => mia === generazione && leggiElemento(el, id));
    return;
  }
  if (!sintesiDisponibile) return;
  const frasi = raccogliFrasi(el);
  if (!frasi.length) return;
  imposta({ id });
  const voce = scegliVoce();
  const { velocita } = useImpostazioni.getState();
  let i = 0;
  const prossima = () => {
    if (mia !== generazione) return;
    if (i >= frasi.length) {
      ferma();
      return;
    }
    const f = frasi[i++];
    evidenzia(f);
    const u = new SpeechSynthesisUtterance(f.testo);
    u.lang = voce?.lang ?? 'it-IT';
    if (voce) u.voice = voce;
    u.rate = velocita;
    u.onend = prossima;
    u.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') prossima();
    };
    window.speechSynthesis.speak(u);
  };
  prossima();
}

/** Legge un testo semplice (senza evidenziazione), es. la prova della voce. */
export function leggiTesto(testo: string, id = 'testo') {
  ferma();
  if (!sintesiDisponibile) return;
  const voce = scegliVoce();
  const u = new SpeechSynthesisUtterance(testo);
  u.lang = voce?.lang ?? 'it-IT';
  if (voce) u.voice = voce;
  u.rate = useImpostazioni.getState().velocita;
  const mia = generazione;
  u.onend = () => mia === generazione && imposta({ id: null });
  imposta({ id });
  window.speechSynthesis.speak(u);
}

function iscrivi(f: () => void) {
  ascoltatori.add(f);
  return () => ascoltatori.delete(f);
}

export function useInLettura(): string | null {
  return useSyncExternalStore(iscrivi, () => stato.id, () => null);
}

let versioneVoci = 0;
export function useVoci(): SpeechSynthesisVoice[] {
  useSyncExternalStore(iscrivi, () => (versioneVoci = voci.length), () => versioneVoci);
  return vociItaliane();
}
