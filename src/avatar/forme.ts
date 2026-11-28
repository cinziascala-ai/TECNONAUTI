// Strumenti per disegnare l'avatar (sistema di coordinate 200 × 320, centro x = 100).

export const INCHIOSTRO = '#3b2f2a';
export const TRATTO = 2.2;

/** Specchia un percorso SVG rispetto all'asse verticale centrale (solo coordinate assolute "x y"). */
export function specchia(d: string): string {
  return d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${+(200 - Number(x)).toFixed(2)} ${y}`);
}

/** Schiarisce (+) o scurisce (-) un colore esadecimale. */
export function tono(hex: string, quanto: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const canale = (c: number) => Math.max(0, Math.min(255, Math.round(quanto >= 0 ? c + (255 - c) * quanto : c * (1 + quanto))));
  const r = canale((n >> 16) & 255), g = canale((n >> 8) & 255), b = canale(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Forme del corpo condivise dagli outfit
export const BUSTO = 'M70 132 Q100 124 130 132 L133 206 Q100 213 67 206 Z';
export const MANICA_SX = 'M71 133 C62 137 58 150 57 170 L56 205 Q63 210 70 206 L72 168 Z';
export const MANICA_DX = specchia(MANICA_SX);
export const GAMBA_SX = 'M74 203 L79 289 Q88 293 97 289 L99.5 210 Z';
export const GAMBA_DX = specchia(GAMBA_SX);
export const GAMBA_CORTA_SX = 'M74 203 L77 240 Q87 245 98 240 L99.5 210 Z';
export const GAMBA_CORTA_DX = specchia(GAMBA_CORTA_SX);
export const VESTE_LUNGA = 'M70 178 Q100 172 130 178 L146 291 Q100 301 54 291 Z';
export const SCARPA_SX = 'M76 291 Q76 286 88 286 Q99 286 99 292 Q99 299 88 299 Q74 299 76 291 Z';
export const SCARPA_DX = specchia(SCARPA_SX);
