// Geometria per riga e compasso: punti, segmenti, circonferenze e loro intersezioni.

export interface P {
  x: number;
  y: number;
}
export type Oggetto = { tipo: 'cerchio'; c: P; r: number } | { tipo: 'segmento'; a: P; b: P };

export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

function cerchioCerchio(c1: P, r1: number, c2: P, r2: number): P[] {
  const d = dist(c1, c2);
  if (d < 1e-6 || d > r1 + r2 + 1e-6 || d < Math.abs(r1 - r2) - 1e-6) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = c1.x + (a * (c2.x - c1.x)) / d, my = c1.y + (a * (c2.y - c1.y)) / d;
  const ox = (h * (c2.y - c1.y)) / d, oy = (h * (c2.x - c1.x)) / d;
  return h < 1e-6 ? [{ x: mx, y: my }] : [{ x: mx + ox, y: my - oy }, { x: mx - ox, y: my + oy }];
}

function segmentoCerchio(a: P, b: P, c: P, r: number): P[] {
  const dx = b.x - a.x, dy = b.y - a.y;
  const fx = a.x - c.x, fy = a.y - c.y;
  const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - r * r;
  const disc = B * B - 4 * A * C;
  if (disc < 0 || A < 1e-9) return [];
  const s = Math.sqrt(disc);
  return [(-B - s) / (2 * A), (-B + s) / (2 * A)].filter((t) => t >= -1e-6 && t <= 1 + 1e-6).map((t) => ({ x: a.x + t * dx, y: a.y + t * dy }));
}

function segmentoSegmento(a: P, b: P, c: P, d: P): P[] {
  const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (Math.abs(den) < 1e-9) return [];
  const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
  const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
  if (t < -1e-6 || t > 1 + 1e-6 || u < -1e-6 || u > 1 + 1e-6) return [];
  return [{ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }];
}

export function intersezioni(o1: Oggetto, o2: Oggetto): P[] {
  if (o1.tipo === 'cerchio' && o2.tipo === 'cerchio') return cerchioCerchio(o1.c, o1.r, o2.c, o2.r);
  if (o1.tipo === 'segmento' && o2.tipo === 'cerchio') return segmentoCerchio(o1.a, o1.b, o2.c, o2.r);
  if (o1.tipo === 'cerchio' && o2.tipo === 'segmento') return segmentoCerchio(o2.a, o2.b, o1.c, o1.r);
  if (o1.tipo === 'segmento' && o2.tipo === 'segmento') return segmentoSegmento(o1.a, o1.b, o2.a, o2.b);
  return [];
}

/** Tutti i punti disponibili: quelli dati più le intersezioni (senza doppioni). */
export function puntiDisponibili(dati: P[], oggetti: Oggetto[]): P[] {
  const punti = [...dati];
  const aggiungi = (p: P) => {
    if (p.x < -20 || p.y < -20 || p.x > 620 || p.y > 470) return;
    if (!punti.some((q) => dist(p, q) < 2)) punti.push(p);
  };
  for (let i = 0; i < oggetti.length; i++) for (let j = i + 1; j < oggetti.length; j++) intersezioni(oggetti[i], oggetti[j]).forEach(aggiungi);
  return punti;
}
