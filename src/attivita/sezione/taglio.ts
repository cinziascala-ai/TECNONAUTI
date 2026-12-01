// Sezione di un solido convesso con un piano: il poligono di intersezione e il suo nome.
import type { IdSolido } from '../../contenuti/elenchi';
import { spigoli, type Solido, type V3 } from '../solido/solidi';

const prod = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Piano inclinato di "inclinazione" gradi rispetto all'orizzontale (0 = orizzontale, 90 = verticale frontale). */
export function normalePiano(inclinazione: number): V3 {
  const a = (inclinazione * Math.PI) / 180;
  return [0, Math.cos(a), Math.sin(a)];
}

/** Base del piano: e1 orizzontale, e2 perpendicolare (servono a disegnare la sezione in vera forma). */
export function basePiano(n: V3): [V3, V3] {
  return [[1, 0, 0], [0, n[2], -n[1]]];
}

/** Intervallo delle posizioni del piano che tagliano il solido. */
export function intervallo(s: Solido, n: V3): [number, number] {
  const d = s.vertici.map((v) => prod(v, n));
  return [Math.min(...d), Math.max(...d)];
}

/** Poligono di sezione (vertici in ordine), vuoto se il piano non taglia il solido. */
export function sezione(s: Solido, n: V3, d: number): V3[] {
  const punti: V3[] = [];
  const aggiungi = (p: V3) => {
    if (!punti.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6)) punti.push(p);
  };
  for (const sp of spigoli(s.facce)) {
    const a = s.vertici[sp.a], b = s.vertici[sp.b];
    const da = prod(a, n) - d, db = prod(b, n) - d;
    if (Math.abs(da) < 1e-9) aggiungi(a);
    if (Math.abs(db) < 1e-9) aggiungi(b);
    if (da * db < 0) {
      const t = da / (da - db);
      aggiungi([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
  }
  if (punti.length < 3) return [];
  const [e1, e2] = basePiano(n);
  const c = punti.reduce<V3>((m, p) => [m[0] + p[0] / punti.length, m[1] + p[1] / punti.length, m[2] + p[2] / punti.length], [0, 0, 0]);
  const ang = (p: V3) => {
    const v: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    return Math.atan2(prod(v, e2), prod(v, e1));
  };
  return punti.sort((p, q) => ang(p) - ang(q));
}

/** Coordinate in vera forma (sul piano) dei vertici della sezione. */
export function veraForma(poligono: V3[], n: V3): [number, number][] {
  const [e1, e2] = basePiano(n);
  return poligono.map((p) => [prod(p, e1), prod(p, e2)]);
}

/** Toglie i vertici allineati (nei poligoni che hanno punti sugli spigoli). */
export function semplifica(p: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length];
    const croce = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (l > 1e-12 && Math.abs(croce) / l > 1e-6) out.push(b);
  }
  return out;
}

export type NomeSezione =
  | 'nessuna'
  | 'triangolo'
  | 'quadrato'
  | 'rettangolo'
  | 'quadrilatero'
  | 'pentagono'
  | 'esagono'
  | 'poligono'
  | 'cerchio'
  | 'ellisse'
  | 'parabola'
  | 'iperbole'
  | 'ellisse-tagliata';

/** Nome della figura di sezione. Per cilindro e cono si riconoscono cerchio, ellisse e, nel cono, parabola e iperbole. */
export function nomeSezione(id: IdSolido, s: Solido, inclinazione: number, poligono: V3[]): NomeSezione {
  if (poligono.length < 3) return 'nessuna';
  const tocca = (y: number) => poligono.some((p) => Math.abs(p[1] - y) < 1e-6);
  const alto = Math.max(...s.vertici.map((v) => v[1]));
  if (id === 'cono') {
    const r = Math.max(...s.vertici.map((v) => Math.hypot(v[0], v[2])));
    const fianco = (Math.atan2(alto, r) * 180) / Math.PI; // inclinazione della superficie laterale
    if (inclinazione < 0.5) return 'cerchio';
    if (Math.abs(inclinazione - fianco) <= 1.5) return 'parabola';
    if (inclinazione > fianco) return 'iperbole';
    return tocca(0) ? 'ellisse-tagliata' : 'ellisse';
  }
  if (id === 'cilindro') {
    if (inclinazione < 0.5) return 'cerchio';
    if (inclinazione > 89.5) return 'rettangolo';
    return tocca(0) || tocca(alto) ? 'ellisse-tagliata' : 'ellisse';
  }
  const v = semplifica(veraForma(poligono, normalePiano(inclinazione)));
  if (v.length === 3) return 'triangolo';
  if (v.length === 4) {
    const lati = v.map((p, i) => Math.hypot(v[(i + 1) % 4][0] - p[0], v[(i + 1) % 4][1] - p[1]));
    const d1 = Math.hypot(v[2][0] - v[0][0], v[2][1] - v[0][1]), d2 = Math.hypot(v[3][0] - v[1][0], v[3][1] - v[1][1]);
    const retto = Math.abs(d1 - d2) < 1e-6 && Math.abs(lati[0] - lati[2]) < 1e-6;
    if (retto) return Math.abs(lati[0] - lati[1]) < 1e-6 ? 'quadrato' : 'rettangolo';
    return 'quadrilatero';
  }
  if (v.length === 5) return 'pentagono';
  if (v.length === 6) return 'esagono';
  return 'poligono';
}

/**
 * La parte del solido che resta da un lato del piano: "sotto" tiene i punti con n·p ≤ d
 * (sotto il piano, o dietro se il piano è verticale), "sopra" quelli con n·p ≥ d.
 * Ogni faccia viene ritagliata e la sezione diventa la nuova faccia che chiude il solido.
 */
export function parteTagliata(s: Solido, n: V3, d: number, lato: 'sotto' | 'sopra'): Solido {
  const segno = lato === 'sotto' ? 1 : -1;
  const dist = (p: V3) => segno * (prod(p, n) - d); // ≤ 0: la parte che resta
  const vertici: V3[] = [];
  const indice = (p: V3) => {
    const i = vertici.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6);
    if (i >= 0) return i;
    vertici.push(p);
    return vertici.length - 1;
  };
  const chiudi = (f: number[]) => {
    const out = f.filter((x, i) => x !== f[(i + 1) % f.length]);
    return new Set(out).size >= 3 ? out : null;
  };
  const facce: number[][] = [];
  for (const f of s.facce) {
    const nuova: number[] = [];
    for (let i = 0; i < f.length; i++) {
      const a = s.vertici[f[i]], b = s.vertici[f[(i + 1) % f.length]];
      const da = dist(a), db = dist(b);
      if (da <= 1e-9) nuova.push(indice(a));
      if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) {
        const t = da / (da - db);
        nuova.push(indice([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]));
      }
    }
    const c = chiudi(nuova);
    // una faccia tutta appoggiata al piano verrebbe sostituita dalla sezione
    if (c && !c.every((k) => Math.abs(dist(vertici[k])) < 1e-9)) facce.push(c);
  }
  const taglio = chiudi(sezione(s, n, d).map(indice));
  if (taglio) facce.push(taglio);
  return { nome: s.nome, vertici, facce };
}
