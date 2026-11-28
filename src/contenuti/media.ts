// Trova immagini e audio preparati dallo script "prepara-immagini".
// Se un file non c'è, le funzioni restituiscono undefined e l'app mostra un segnaposto.

export type VoceMedia =
  | { tipo: 'immagine'; base: string; larghezze: number[]; w: number; h: number; trasparente: boolean }
  | { tipo: 'svg' | 'audio' | 'file'; url: string };

const moduli = import.meta.glob('/src/generato/media.json', { eager: true, import: 'default' }) as Record<string, Record<string, VoceMedia>>;
const manifest: Record<string, VoceMedia> = moduli['/src/generato/media.json'] ?? {};

const BASE = import.meta.env.BASE_URL;

export interface SorgenteImmagine {
  src: string;
  srcSet?: string;
  larghezza?: number;
  altezza?: number;
  trasparente?: boolean;
}

function sorgente(voce: VoceMedia | undefined): SorgenteImmagine | undefined {
  if (!voce) return undefined;
  if (voce.tipo === 'immagine') {
    const media = voce.larghezze.includes(960) ? 960 : voce.larghezze[voce.larghezze.length - 1];
    return {
      src: `${BASE}${voce.base}-${media}.webp`,
      srcSet: voce.larghezze.map((l) => `${BASE}${voce.base}-${l}.webp ${l}w`).join(', '),
      larghezza: voce.w,
      altezza: voce.h,
      trasparente: voce.trasparente,
    };
  }
  if (voce.tipo === 'audio') return undefined;
  return { src: `${BASE}${voce.url}` };
}

/** Immagine comune, es. immagineComune("copertina.png") */
export function immagineComune(nome: string): SorgenteImmagine | undefined {
  return sorgente(manifest[`comuni/${nome}`]);
}

/** Immagine di una tappa, es. immagineTappa("classe-1/vetro-murano", "sfondo.png") */
export function immagineTappa(chiaveTappa: string, nome: string): SorgenteImmagine | undefined {
  const pulito = nome.replace(/^\.?\/?(immagini\/)?/, '');
  return sorgente(manifest[`${chiaveTappa}/immagini/${pulito}`]);
}

/** Audio registrato di una tappa, es. audioTappa("classe-1/vetro-murano", "dialogo.mp3") */
export function audioTappa(chiaveTappa: string, nome: string): string | undefined {
  const pulito = nome.replace(/^\.?\/?(audio\/)?/, '');
  const voce = manifest[`${chiaveTappa}/audio/${pulito}`];
  return voce && voce.tipo === 'audio' ? `${BASE}${voce.url}` : undefined;
}

/** Cerca un audio provando più nomi (il primo che esiste). */
export function primoAudio(chiaveTappa: string, nomi: string[]): string | undefined {
  for (const n of nomi) {
    for (const est of ['', '.mp3', '.m4a', '.ogg', '.wav']) {
      const u = audioTappa(chiaveTappa, n + est);
      if (u) return u;
    }
  }
  return undefined;
}
