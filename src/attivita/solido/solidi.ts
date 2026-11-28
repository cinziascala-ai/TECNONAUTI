// Solidi descritti come vertici e facce (poligoni), e calcolo delle loro proiezioni ortogonali.
import type { IdSolido } from '../../contenuti/elenchi';

export type V3 = [number, number, number];
export interface Solido {
  nome: string;
  vertici: V3[];
  facce: number[][];
}

function prisma(n: number, r: number, h: number, rot = 0, nome = ''): Solido {
  const vertici: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    vertici.push([r * Math.cos(a), 0, r * Math.sin(a)]);
  }
  for (let i = 0; i < n; i++) {
    const [x, , z] = vertici[i];
    vertici.push([x, h, z]);
  }
  const facce = [Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => n + i)];
  for (let i = 0; i < n; i++) facce.push([i, (i + 1) % n, n + ((i + 1) % n), n + i]);
  return { nome, vertici, facce };
}

function piramide(n: number, r: number, h: number, rot = 0, nome = ''): Solido {
  const vertici: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    vertici.push([r * Math.cos(a), 0, r * Math.sin(a)]);
  }
  vertici.push([0, h, 0]);
  const facce = [Array.from({ length: n }, (_, i) => i)];
  for (let i = 0; i < n; i++) facce.push([i, (i + 1) % n, n]);
  return { nome, vertici, facce };
}

function parallelepipedo(w: number, h: number, d: number, nome: string): Solido {
  const x = w / 2, z = d / 2;
  const vertici: V3[] = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z]];
  return { nome, vertici, facce: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] };
}

function casetta(): Solido {
  const x = 1.1, z = 0.75, h = 1.2, t = 2;
  const vertici: V3[] = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z], [-x, t, 0], [x, t, 0]];
  return {
    nome: 'Casetta (prisma con tetto a due falde)',
    vertici,
    facce: [[0, 1, 2, 3], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 8, 4], [1, 2, 6, 9, 5], [4, 5, 9, 8], [7, 6, 9, 8]],
  };
}

export const SOLIDI_DISPONIBILI: Record<IdSolido, () => Solido> = {
  cubo: () => parallelepipedo(1.8, 1.8, 1.8, 'Cubo'),
  parallelepipedo: () => parallelepipedo(2.4, 1.2, 1.4, 'Parallelepipedo'),
  'prisma-triangolare': () => prisma(3, 1.15, 1.9, Math.PI / 2, 'Prisma a base triangolare'),
  'prisma-esagonale': () => prisma(6, 1.1, 1.8, 0, 'Prisma a base esagonale'),
  'piramide-quadrata': () => piramide(4, 1.25, 2, Math.PI / 4, 'Piramide a base quadrata'),
  cilindro: () => prisma(36, 0.95, 2, 0, 'Cilindro'),
  cono: () => piramide(36, 1.05, 2.1, 0, 'Cono'),
  casetta,
};

// ---------- Operazioni ----------

export function ruota(v: V3, angoloY: number, angoloX = 0): V3 {
  const [x, y, z] = v;
  const c = Math.cos(angoloY), s = Math.sin(angoloY);
  const x1 = x * c + z * s, z1 = -x * s + z * c;
  if (!angoloX) return [x1, y, z1];
  // inclinazione attorno all'asse x passante per il centro del solido (y = 1)
  const cx = Math.cos(angoloX), sx = Math.sin(angoloX);
  const yy = y - 1;
  return [x1, 1 + yy * cx - z1 * sx, yy * sx + z1 * cx];
}

function sottrai(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function punto(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Normale di una faccia (metodo di Newell), orientata verso l'esterno. */
export function normali(vertici: V3[], facce: number[][]): V3[] {
  const centro = vertici.reduce<V3>((s, v) => [s[0] + v[0] / vertici.length, s[1] + v[1] / vertici.length, s[2] + v[2] / vertici.length], [0, 0, 0]);
  return facce.map((f) => {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < f.length; i++) {
      const a = vertici[f[i]], b = vertici[f[(i + 1) % f.length]];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    let n: V3 = [nx / l, ny / l, nz / l];
    const cf = f.reduce<V3>((s, i) => [s[0] + vertici[i][0] / f.length, s[1] + vertici[i][1] / f.length, s[2] + vertici[i][2] / f.length], [0, 0, 0]);
    if (punto(n, sottrai(cf, centro)) < 0) n = [-n[0], -n[1], -n[2]];
    return n;
  });
}

export interface Spigolo {
  a: number;
  b: number;
  facce: number[];
}

export function spigoli(facce: number[][]): Spigolo[] {
  const mappa = new Map<string, Spigolo>();
  facce.forEach((f, fi) => {
    for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length];
      const k = a < b ? `${a}-${b}` : `${b}-${a}`;
      const s = mappa.get(k) ?? { a: Math.min(a, b), b: Math.max(a, b), facce: [] };
      s.facce.push(fi);
      mappa.set(k, s);
    }
  });
  return [...mappa.values()];
}

/** Spigoli "veri" (non le suddivisioni delle superfici curve). */
export function spigoliVivi(vertici: V3[], facce: number[][]): Spigolo[] {
  const n = normali(vertici, facce);
  return spigoli(facce).filter((s) => s.facce.length < 2 || punto(n[s.facce[0]], n[s.facce[1]]) < 0.94);
}

export interface LineaVista {
  a: V3;
  b: V3;
  nascosta: boolean;
}

/** Linee della vista guardando dalla direzione "verso" (vettore che punta verso chi guarda). */
export function lineeVista(vertici: V3[], facce: number[][], verso: V3): LineaVista[] {
  const n = normali(vertici, facce);
  const linee: LineaVista[] = [];
  for (const s of spigoli(facce)) {
    const d = s.facce.map((f) => punto(n[f], verso));
    const viva = s.facce.length < 2 || punto(n[s.facce[0]], n[s.facce[1]]) < 0.94;
    const contorno = d.length === 2 && (d[0] > 1e-6) !== (d[1] > 1e-6) && !(Math.abs(d[0]) < 1e-6 && Math.abs(d[1]) < 1e-6);
    if (!viva && !contorno) continue;
    const visibile = d.some((x) => x > 1e-6);
    linee.push({ a: vertici[s.a], b: vertici[s.b], nascosta: !visibile });
  }
  return linee;
}
