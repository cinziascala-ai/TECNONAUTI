// Il banco dei ponti: strutture fatte di aste incernierate (travature), risolte con il metodo degli spostamenti.
// Unità: metri "di disegno". L'impalcato va da x = 0 a x = 12, all'altezza y = 0 (y verso l'alto).
import type { STRUTTURE_PONTE } from '../../contenuti/elenchi';

export type IdStruttura = (typeof STRUTTURE_PONTE)[number];

export type Ruolo =
  | 'corrente-superiore'
  | 'corrente-inferiore'
  | 'montante'
  | 'diagonale'
  | 'arco'
  | 'impalcato'
  | 'cavo'
  | 'pendino'
  | 'torre'
  | 'strallo';

export interface Nodo {
  x: number;
  y: number;
  /** cerniera: bloccato in orizzontale e in verticale; carrello: bloccato solo in verticale */
  vincolo?: 'cerniera' | 'carrello';
}
export interface Asta {
  a: number;
  b: number;
  ruolo: Ruolo;
  /** rigidezza assiale, se diversa da quella del ruolo */
  rigidezza?: number;
}
export interface Struttura {
  nodi: Nodo[];
  aste: Asta[];
  /** nodi dell'impalcato su cui passa il carico, da sinistra a destra */
  impalcato: number[];
  /** blocchi di ancoraggio dei cavi (solo per il disegno) */
  ancoraggi?: number[];
  /** pile di cemento sotto l'impalcato (solo per il disegno): nodo su cui poggiano */
  pile?: number[];
  /** altri pesi fissi (per esempio il peso della torre), applicati a nodi che non sono dell'impalcato */
  pesiFissi?: [number, number][];
  /** peso proprio su ogni nodo dell'impalcato: in un ponte ad arco di pietra è molto grande */
  pesoProprio: number;
}

export const LUCE = 12;
const PASSO = 1.5;
const N = LUCE / PASSO; // 8 campate

/** Rigidezza assiale (EA) relativa: i cavi sono più cedevoli, torri e archi più rigidi. */
const RIGIDEZZA: Record<Ruolo, number> = {
  'corrente-superiore': 6,
  'corrente-inferiore': 6,
  montante: 4,
  diagonale: 4,
  arco: 10,
  impalcato: 6,
  cavo: 3,
  pendino: 2,
  torre: 12,
  strallo: 3,
};

class Costruttore {
  nodi: Nodo[] = [];
  aste: Asta[] = [];
  nodo(x: number, y: number, vincolo?: Nodo['vincolo']) {
    this.nodi.push({ x, y, vincolo });
    return this.nodi.length - 1;
  }
  asta(a: number, b: number, ruolo: Ruolo, rigidezza?: number) {
    this.aste.push({ a, b, ruolo, rigidezza });
  }
}

/** Impalcato irrigidito da una travatura bassa: corrente superiore d (y = 0) e inferiore e (y = -0,6); un appoggio fisso (nel nodo "fisso") e gli altri su carrelli. */
function impalcatoIrrigidito(c: Costruttore, k = 1, fisso = 0) {
  // travatura di irrigidimento cedevole: il carico passa soprattutto ai cavi
  const d: number[] = [], e: number[] = [];
  for (let i = 0; i <= N; i++) d.push(c.nodo(i * PASSO, 0));
  for (let i = 0; i <= N; i++) e.push(c.nodo(i * PASSO, -0.6, i === fisso ? 'cerniera' : i === 0 || i === N ? 'carrello' : undefined));
  for (let i = 0; i < N; i++) {
    c.asta(d[i], d[i + 1], 'impalcato', 2 * k);
    c.asta(e[i], e[i + 1], 'impalcato', 2 * k);
    c.asta(i % 2 === 0 ? d[i] : e[i], i % 2 === 0 ? e[i + 1] : d[i + 1], 'diagonale', k);
  }
  for (let i = 0; i <= N; i++) c.asta(d[i], e[i], 'montante', 2 * k);
  return { d, e };
}

function reticolare(): Struttura {
  const c = new Costruttore();
  const b: number[] = [], t: number[] = [];
  for (let i = 0; i <= N; i++) b.push(c.nodo(i * PASSO, 0, i === 0 ? 'cerniera' : i === N ? 'carrello' : undefined));
  for (let i = 1; i < N; i++) t[i] = c.nodo(i * PASSO, 2.2);
  for (let i = 0; i < N; i++) c.asta(b[i], b[i + 1], 'corrente-inferiore');
  for (let i = 1; i < N - 1; i++) c.asta(t[i], t[i + 1], 'corrente-superiore');
  c.asta(b[0], t[1], 'diagonale');
  c.asta(b[N], t[N - 1], 'diagonale');
  for (let i = 1; i < N; i++) c.asta(b[i], t[i], 'montante');
  // travatura Pratt: le diagonali scendono verso il centro
  for (let i = 1; i < N / 2; i++) c.asta(t[i], b[i + 1], 'diagonale');
  for (let i = N / 2 + 1; i < N; i++) c.asta(t[i], b[i - 1], 'diagonale');
  return { nodi: c.nodi, aste: c.aste, impalcato: b, pesoProprio: 0.25 };
}

function arco(): Struttura {
  const c = new Costruttore();
  const freccia = 4, quota = 4.5;
  const a: number[] = [], d: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    a.push(c.nodo(i * PASSO, 4 * freccia * t * (1 - t) - quota, i === 0 || i === N ? 'cerniera' : undefined));
  }
  for (let i = 0; i <= N; i++) d.push(c.nodo(i * PASSO, 0));
  for (let i = 0; i < N; i++) {
    c.asta(a[i], a[i + 1], 'arco');
    // impalcato e controventi cedevoli: il peso arriva all'arco, che lo porta tutto in compressione
    c.asta(d[i], d[i + 1], 'impalcato', 1);
    c.asta(i < N / 2 ? a[i] : a[i + 1], i < N / 2 ? d[i + 1] : d[i], 'diagonale', 0.3);
  }
  for (let i = 0; i <= N; i++) c.asta(a[i], d[i], 'montante');
  return { nodi: c.nodi, aste: c.aste, impalcato: d, pesoProprio: 1.2 };
}

function sospeso(): Struttura {
  const c = new Costruttore();
  const { d, e } = impalcatoIrrigidito(c);
  const alto = 6, freccia = 4.8;
  const torri = [1, N - 1];
  const cime = torri.map((i) => {
    const base = c.nodo(i * PASSO, -2.6, 'cerniera');
    const cima = c.nodo(i * PASSO, alto);
    c.asta(base, e[i], 'torre');
    c.asta(d[i], cima, 'torre');
    return cima;
  });
  const anc = [c.nodo(-1, -0.6, 'cerniera'), c.nodo(LUCE + 1, -0.6, 'cerniera')];
  c.asta(anc[0], cime[0], 'cavo');
  c.asta(cime[1], anc[1], 'cavo');
  let prec = cime[0];
  for (let i = torri[0] + 1; i < torri[1]; i++) {
    const t = (i - torri[0]) / (torri[1] - torri[0]);
    const k = c.nodo(i * PASSO, alto - 4 * freccia * t * (1 - t));
    c.asta(prec, k, 'cavo');
    c.asta(k, d[i], 'pendino');
    prec = k;
  }
  c.asta(prec, cime[1], 'cavo');
  return { nodi: c.nodi, aste: c.aste, impalcato: d, ancoraggi: anc, pesoProprio: 0.6 };
}

function strallato(): Struttura {
  const c = new Costruttore();
  // l'impalcato è fissato alla pila sotto la torre e scorre sugli appoggi alle estremità
  const m = N / 2;
  const { d, e } = impalcatoIrrigidito(c, 0.3, m);
  // la torre ha due gambe incastrate a terra: così non si piega verso il carico
  const cima = c.nodo(m * PASSO, 6.5);
  c.asta(c.nodo(m * PASSO - 1.3, -2.6, 'cerniera'), cima, 'torre');
  c.asta(c.nodo(m * PASSO + 1.3, -2.6, 'cerniera'), cima, 'torre');
  // gli stralli arrivano a tutti i nodi dell'impalcato, tranne quelli sopra gli appoggi
  for (let i = 1; i < N; i++) if (i !== m) c.asta(cima, d[i], 'strallo', 6);
  return { nodi: c.nodi, aste: c.aste, impalcato: d, pesoProprio: 1, pile: [e[m]], pesiFissi: [[cima, 5]] };
}

/** La trave appoggiata non è una travatura: si studia a parte, con la flessione (vedi momentoTrave). */
export const STRUTTURE: Record<Exclude<IdStruttura, 'trave'>, () => Struttura> = { reticolare, arco, sospeso, strallato };

// ---------- Calcolo ----------

/** Peso proprio della trave (per ogni tratto di 1,5 m) e carico mobile massimo (in unità «di disegno»). */
export const PESO_PROPRIO = 0.25;
export const CARICO_MASSIMO = 4;

/** Risolve un sistema lineare con l'eliminazione di Gauss (pivot parziale). Lancia un errore se la struttura è labile. */
function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    if (Math.abs(M[p][k]) < 1e-9) throw new Error('struttura labile');
    [M[k], M[p]] = [M[p], M[k]];
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      if (f) for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / M[i][i];
  }
  return x;
}

/** Carichi verticali sui nodi dell'impalcato: peso proprio più il carico P in posizione x (diviso tra i due nodi vicini). */
export function carichiNodi(s: Struttura, x: number, P: number): Map<number, number> {
  const f = new Map<number, number>();
  for (const n of s.impalcato) f.set(n, -s.pesoProprio);
  for (const [n, p] of s.pesiFissi ?? []) f.set(n, (f.get(n) ?? 0) - p);
  const xs = s.impalcato.map((n) => s.nodi[n].x);
  let k = xs.findIndex((v, i) => i < xs.length - 1 && x >= v - 1e-9 && x <= xs[i + 1] + 1e-9);
  if (k < 0) k = x <= xs[0] ? 0 : xs.length - 2;
  const t = Math.min(1, Math.max(0, (x - xs[k]) / (xs[k + 1] - xs[k])));
  f.set(s.impalcato[k], f.get(s.impalcato[k])! - P * (1 - t));
  f.set(s.impalcato[k + 1], f.get(s.impalcato[k + 1])! - P * t);
  return f;
}

export interface Risultato {
  /** spostamento [dx, dy] di ogni nodo */
  spostamenti: [number, number][];
  /** sforzo normale di ogni asta: positivo = trazione, negativo = compressione */
  sforzi: number[];
}

export function risolvi(s: Struttura, x: number, P: number): Risultato {
  const n = s.nodi.length;
  const K = Array.from({ length: 2 * n }, () => new Array(2 * n).fill(0));
  const geo = s.aste.map((asta) => {
    const A = s.nodi[asta.a], B = s.nodi[asta.b];
    const L = Math.hypot(B.x - A.x, B.y - A.y);
    return { c: (B.x - A.x) / L, s: (B.y - A.y) / L, k: (asta.rigidezza ?? RIGIDEZZA[asta.ruolo]) / L };
  });
  s.aste.forEach((asta, i) => {
    const { c, s: sn, k } = geo[i];
    const m = [c * c, c * sn, sn * sn];
    const blocco = [[m[0], m[1]], [m[1], m[2]]];
    const g = [2 * asta.a, 2 * asta.b];
    for (let p = 0; p < 2; p++)
      for (let q = 0; q < 2; q++) {
        const segno = p === q ? 1 : -1;
        for (let r = 0; r < 2; r++) for (let t = 0; t < 2; t++) K[g[p] + r][g[q] + t] += segno * k * blocco[r][t];
      }
  });
  const F = new Array(2 * n).fill(0);
  for (const [nodo, fy] of carichiNodi(s, x, P)) F[2 * nodo + 1] += fy;
  const liberi: number[] = [];
  s.nodi.forEach((nd, i) => {
    if (nd.vincolo !== 'cerniera') liberi.push(2 * i);
    if (!nd.vincolo) liberi.push(2 * i + 1);
  });
  const u = gauss(
    liberi.map((r) => liberi.map((c) => K[r][c])),
    liberi.map((r) => F[r]),
  );
  const U = new Array(2 * n).fill(0);
  liberi.forEach((g, i) => (U[g] = u[i]));
  const spostamenti = s.nodi.map((_, i) => [U[2 * i], U[2 * i + 1]] as [number, number]);
  const sforzi = s.aste.map((asta, i) => {
    const { c, s: sn, k } = geo[i];
    return k * ((U[2 * asta.b] - U[2 * asta.a]) * c + (U[2 * asta.b + 1] - U[2 * asta.a + 1]) * sn);
  });
  return { spostamenti, sforzi };
}

/** Valori di riferimento (carico massimo nella posizione peggiore): servono a dare la stessa scala a colori e deformazione. */
export function riferimenti(s: Struttura) {
  let sforzo = 0, spost = 0;
  for (let k = 0; k <= 24; k++) {
    const r = risolvi(s, (LUCE * k) / 24, CARICO_MASSIMO);
    sforzo = Math.max(sforzo, ...r.sforzi.map(Math.abs));
    spost = Math.max(spost, ...r.spostamenti.map(([a, b]) => Math.hypot(a, b)));
  }
  return { sforzo, spost };
}

// ---------- Trave appoggiata ----------

/** Momento flettente (positivo: fibre di sotto tese) della trave appoggiata con il peso proprio e il carico P in a. */
export function momentoTrave(x: number, a: number, P: number): number {
  const w = PESO_PROPRIO / PASSO; // peso proprio distribuito
  const mq = (w * x * (LUCE - x)) / 2;
  const mp = x <= a ? (P * (LUCE - a) * x) / LUCE : (P * a * (LUCE - x)) / LUCE;
  return mq + mp;
}

/** Abbassamento della trave (con EI = 1): positivo verso il basso. */
export function frecciaTrave(x: number, a: number, P: number): number {
  const L = LUCE, w = PESO_PROPRIO / PASSO;
  const vq = (w * x * (L ** 3 - 2 * L * x * x + x ** 3)) / 24;
  const b = L - a;
  const vp = x <= a ? (P * b * x * (L * L - b * b - x * x)) / (6 * L) : (P * a * (L - x) * (L * L - a * a - (L - x) ** 2)) / (6 * L);
  return vq + vp;
}

/** Stato di un gruppo di aste con lo stesso ruolo. */
export function statoRuolo(sforzi: number[], soglia: number): 'compresso' | 'teso' | 'misto' | 'scarico' {
  const c = sforzi.some((n) => n < -soglia), t = sforzi.some((n) => n > soglia);
  return c && t ? 'misto' : c ? 'compresso' : t ? 'teso' : 'scarico';
}
