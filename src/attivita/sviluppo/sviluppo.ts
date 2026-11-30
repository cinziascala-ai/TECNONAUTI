// Sviluppo dei solidi: le facce si aprono intorno agli spigoli ("cerniere") fino a stendersi sul piano.
// Si parte dal solido chiuso (apertura 0) e si arriva allo sviluppo piano (apertura 1), appoggiato su y = 0.
import type { IdSolido } from '../../contenuti/elenchi';
import { normali, spigoli, type Solido, type V3 } from '../solido/solidi';

export interface Cerniera {
  /** faccia a cui è attaccata */
  padre: number;
  /** i due vertici dello spigolo in comune */
  a: number;
  b: number;
  /** angolo di apertura (radianti, con il segno della rotazione) */
  angolo: number;
  /** true = è una piega vera (si disegna tratteggiata nello sviluppo); false = superficie curva */
  piega: boolean;
}

export interface Rete {
  solido: Solido;
  /** faccia di base, che resta ferma */
  base: number;
  /** cerniera di ogni faccia (null per la base) */
  cerniere: (Cerniera | null)[];
  /** facce laterali di una superficie curva (cilindro, cono): i loro spigoli in comune non si disegnano */
  curve: Set<number>;
}

const sottrai = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const somma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const per = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const prod = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vett = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => per(a, 1 / (Math.hypot(...a) || 1));

/** Rotazione del punto p intorno alla retta per o con direzione k (unitaria), dell'angolo t (formula di Rodrigues). */
export function ruotaIntorno(p: V3, o: V3, k: V3, t: number): V3 {
  const v = sottrai(p, o);
  const c = Math.cos(t), s = Math.sin(t);
  const r = somma(somma(per(v, c), per(vett(k, v), s)), per(k, prod(k, v) * (1 - c)));
  return somma(r, o);
}

/** Facce laterali di cilindro e cono: si aprono «a catena», una attaccata all'altra, come nei libri. */
function catena(id: IdSolido, s: Solido): { padri: [number, number, number][]; curve: Set<number> } | null {
  if (id === 'cilindro') {
    const n = s.facce[0].length;
    const padri: [number, number, number][] = [[2, 0, 0], [1, 2, 0]]; // [faccia, padre, indice del lato]
    for (let i = 1; i < n; i++) padri.push([2 + i, 2 + i - 1, i]);
    return { padri, curve: new Set(Array.from({ length: n }, (_, i) => 2 + i)) };
  }
  if (id === 'cono') {
    const n = s.facce[0].length;
    const padri: [number, number, number][] = [[1, 0, 0]];
    for (let i = 1; i < n; i++) padri.push([1 + i, i, i]);
    return { padri, curve: new Set(Array.from({ length: n }, (_, i) => 1 + i)) };
  }
  return null;
}

function spigoloComune(f: number[], g: number[]): [number, number] | null {
  for (let i = 0; i < f.length; i++) {
    const a = f[i], b = f[(i + 1) % f.length];
    if (g.includes(a) && g.includes(b)) return [a, b];
  }
  return null;
}

/** Sceglie come si apre il solido: base in basso e facce attaccate in ordine (per i poliedri) o a catena (per le superfici curve). */
export function creaRete(id: IdSolido, s: Solido): Rete {
  const nf = s.facce.length;
  const n = normali(s.vertici, s.facce);
  const centri = s.facce.map((f) => f.reduce((y, i) => y + s.vertici[i][1], 0) / f.length);
  const base = centri.indexOf(Math.min(...centri));
  const padri = new Array<number>(nf).fill(-1);
  const c = catena(id, s);
  if (c) {
    for (const [f, p] of c.padri) padri[f] = p;
  } else {
    // visita in ampiezza: prima le facce attaccate alla base, poi quelle attaccate a loro
    const vicini = new Map<number, number[]>();
    for (const sp of spigoli(s.facce))
      if (sp.facce.length === 2) {
        const [x, y] = sp.facce;
        vicini.set(x, [...(vicini.get(x) ?? []), y]);
        vicini.set(y, [...(vicini.get(y) ?? []), x]);
      }
    const visto = new Set([base]);
    const coda = [base];
    while (coda.length) {
      const f = coda.shift()!;
      for (const g of [...(vicini.get(f) ?? [])].sort((p, q) => p - q))
        if (!visto.has(g)) {
          visto.add(g);
          padri[g] = f;
          coda.push(g);
        }
    }
  }
  const cerniere = s.facce.map((f, i): Cerniera | null => {
    const p = padri[i];
    if (p < 0) return null;
    const comune = spigoloComune(f, s.facce[p])!;
    const [a, b] = comune;
    const k = unit(sottrai(s.vertici[b], s.vertici[a]));
    const angolo = Math.acos(Math.max(-1, Math.min(1, prod(n[i], n[p]))));
    // verso della rotazione: quello che porta la normale della faccia sulla normale del padre
    const prova = sottrai(ruotaIntorno(n[i], [0, 0, 0], k, angolo), n[p]);
    const segno = Math.hypot(...prova) < 1e-6 ? 1 : -1;
    const piega = !(c?.curve.has(i) && c.curve.has(p));
    return { padre: p, a, b, angolo: segno * angolo, piega };
  });
  return { solido: s, base, cerniere, curve: c?.curve ?? new Set() };
}

/** Vertici di ogni faccia con l'apertura indicata (0 = solido chiuso, 1 = sviluppo piano). */
export function facceAperte(r: Rete, apertura: number): V3[][] {
  const { vertici, facce } = r.solido;
  return facce.map((f, i) => {
    let punti = f.map((j) => vertici[j]);
    // dalla faccia verso la base: prima la propria cerniera, poi quella del padre, e così via
    for (let k = i; r.cerniere[k]; k = r.cerniere[k]!.padre) {
      const c = r.cerniere[k]!;
      const o = vertici[c.a];
      const asse = unit(sottrai(vertici[c.b], o));
      punti = punti.map((p) => ruotaIntorno(p, o, asse, c.angolo * apertura));
    }
    return punti;
  });
}

/** Normale (non orientata) di un poligono. */
export function normalePoligono(p: V3[]): V3 {
  let n: V3 = [0, 0, 0];
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    n = somma(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]);
  }
  return unit(n);
}

/** Area di un poligono nello spazio. */
export function area(p: V3[]): number {
  let s: V3 = [0, 0, 0];
  for (let i = 0; i < p.length; i++) s = somma(s, vett(p[i], p[(i + 1) % p.length]));
  return Math.hypot(...s) / 2;
}
