// Calcolo del circuito con l'analisi nodale (legge di Ohm e leggi di Kirchhoff).
// La pila è un generatore con una piccola resistenza interna; le lampadine sono resistenze.

export type TipoComponente = 'pila' | 'lampadina' | 'interruttore' | 'prova';
export interface Componente {
  id: string;
  tipo: TipoComponente;
  etichetta?: string;
}
export interface StatoCircuito {
  componenti: Componente[];
  fili: [string, string][];
  /** interruttori chiusi */
  chiusi: Set<string>;
  /** il materiale tra le pinze conduce? */
  provaConduce: boolean;
}
export interface Risultato {
  luminosita: Record<string, number>; // 0…1
  tensioni: Record<string, number>; // ai capi di ogni lampadina
  correnti: Record<string, number>;
  correntePila: number;
  tensionePila: number;
  cortocircuito: boolean;
  /** corrente in ogni filo (stesso ordine di "fili"), positiva dal primo al secondo terminale */
  correntiFili: number[];
}

export const TENSIONE = 4.5;
const R_INTERNA = 0.5;
const R_LAMPADINA = 10;
const R_CHIUSO = 0.01;
const R_PROVA = 1;
const P_RIFERIMENTO = 1.8;
/** i fili hanno una resistenza piccolissima: così si può calcolare la corrente in ognuno */
const R_FILO = 0.005;

export function terminali(c: Componente): [string, string] {
  return c.tipo === 'pila' ? [`${c.id}.+`, `${c.id}.-`] : [`${c.id}.a`, `${c.id}.b`];
}

/** Risolve un sistema lineare con l'eliminazione di Gauss. */
function risolviSistema(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let max = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[max][c])) max = r;
    [M[c], M[max]] = [M[max], M[c]];
    const p = M[c][c] || 1e-12;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / p;
      if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / (r[i] || 1e-12));
}

export function risolvi(s: StatoCircuito): Risultato {
  // 1. i fili uniscono i terminali in "nodi"
  // 1. ogni terminale è un nodo; i fili sono resistenze piccolissime tra i nodi
  const trova = (x: string): string => x;

  const pila = s.componenti.find((c) => c.tipo === 'pila');
  const vuoto: Risultato = { luminosita: {}, tensioni: {}, correnti: {}, correntePila: 0, tensionePila: TENSIONE, cortocircuito: false, correntiFili: s.fili.map(() => 0) };
  if (!pila) return vuoto;
  const [piu, meno] = terminali(pila).map(trova);
  const nodi = [...new Set(s.componenti.flatMap((c) => terminali(c).map(trova)))].filter((n) => n !== meno);
  const indice = new Map(nodi.map((n, i) => [n, i]));
  const N = nodi.length;
  const G = Array.from({ length: N }, () => new Array(N).fill(0));
  const I = new Array(N).fill(0);
  const aggiungi = (a: string, b: string, g: number) => {
    const ia = indice.get(a), ib = indice.get(b);
    if (ia !== undefined) G[ia][ia] += g;
    if (ib !== undefined) G[ib][ib] += g;
    if (ia !== undefined && ib !== undefined) {
      G[ia][ib] -= g;
      G[ib][ia] -= g;
    }
  };
  // 2. resistenze
  const resistenze: { id: string; a: string; b: string; r: number }[] = [];
  for (const c of s.componenti) {
    const [a, b] = terminali(c).map(trova);
    let r: number | null = null;
    if (c.tipo === 'lampadina') r = R_LAMPADINA;
    if (c.tipo === 'interruttore' && s.chiusi.has(c.id)) r = R_CHIUSO;
    if (c.tipo === 'prova' && s.provaConduce) r = R_PROVA;
    if (r !== null) {
      resistenze.push({ id: c.id, a, b, r });
      if (a !== b) aggiungi(a, b, 1 / r);
    }
  }
  s.fili.forEach(([a, b]) => a !== b && aggiungi(a, b, 1 / R_FILO));
  // 3. pila come generatore di Norton
  aggiungi(piu, meno, 1 / R_INTERNA);
  const ip = indice.get(piu);
  if (ip !== undefined) I[ip] += TENSIONE / R_INTERNA;
  for (let i = 0; i < N; i++) G[i][i] += 1e-9;
  const v = N ? risolviSistema(G, I) : [];
  const V = (n: string) => (n === meno ? 0 : v[indice.get(n)!] ?? 0);

  const tensionePila = piu === meno ? 0 : V(piu);
  const correntePila = (TENSIONE - tensionePila) / R_INTERNA;
  const r: Risultato = { ...vuoto, tensionePila, correntePila, cortocircuito: correntePila > 2.5, correntiFili: s.fili.map(([a, b]) => (a === b ? 0 : (V(a) - V(b)) / R_FILO)) };
  for (const res of resistenze) {
    const dv = V(res.a) - V(res.b);
    const corrente = dv / res.r;
    r.correnti[res.id] = corrente;
    if (s.componenti.find((c) => c.id === res.id)?.tipo === 'lampadina') {
      r.tensioni[res.id] = Math.abs(dv);
      r.luminosita[res.id] = Math.min(1, (corrente * corrente * res.r) / P_RIFERIMENTO);
    }
  }
  return r;
}

export const ACCESA = 0.08;

export interface Sfida {
  accese: string[];
  collegamento?: 'serie' | 'parallelo';
  interruttoreSpegne?: string[];
}

/** Controlla una sfida. Restituisce null se è superata, altrimenti il motivo. */
export function verificaSfida(s: StatoCircuito, sfida: Sfida): null | 'corto' | 'accese' | 'serie' | 'parallelo' | 'interruttore' {
  const r = risolvi(s);
  if (r.cortocircuito) return 'corto';
  const lampadine = s.componenti.filter((c) => c.tipo === 'lampadina').map((c) => c.id);
  const accese = lampadine.filter((l) => (r.luminosita[l] ?? 0) > ACCESA);
  const richieste = new Set(sfida.accese);
  if (accese.length !== richieste.size || accese.some((l) => !richieste.has(l))) return 'accese';
  if (sfida.collegamento && sfida.accese.length >= 2) {
    const tensioni = sfida.accese.map((l) => r.tensioni[l] ?? 0);
    const somma = tensioni.reduce((a, b) => a + b, 0);
    const vp = r.tensionePila;
    if (sfida.collegamento === 'serie' && !(Math.abs(somma - vp) < vp * 0.12 && tensioni.every((t) => t < vp * 0.8))) return 'serie';
    if (sfida.collegamento === 'parallelo' && !tensioni.every((t) => Math.abs(t - vp) < vp * 0.12)) return 'parallelo';
  }
  if (sfida.interruttoreSpegne) {
    const aperto = risolvi({ ...s, chiusi: new Set() });
    const spente = new Set(sfida.interruttoreSpegne);
    for (const l of sfida.accese) {
      const accesa = (aperto.luminosita[l] ?? 0) > ACCESA;
      if (spente.has(l) === accesa) return 'interruttore';
    }
    if (!s.componenti.some((c) => c.tipo === 'interruttore' && s.chiusi.has(c.id))) return 'interruttore';
  }
  return null;
}
