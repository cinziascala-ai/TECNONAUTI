// Giochi di parole: normalizzazione, schema del cruciverba e griglia del crucipuzzle.

/** Parola da gioco: maiuscole, senza accenti, spazi, apostrofi e trattini ("linea d'orizzonte" → "LINEADORIZZONTE"). */
export function normalizzaParola(p: string) {
  return p
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

/** Generatore casuale ripetibile, dato un seme testuale (per esempio l'id della tappa). */
export function casualeDa(seme: string) {
  let h = 2166136261;
  for (const c of seme) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mescola<T>(v: T[], rng: () => number): T[] {
  const a = [...v];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Cruciverba ----------

export type Verso = 'o' | 'v';
export interface Posizionata {
  indice: number; // posizione nella lista originale
  parola: string; // normalizzata
  r: number;
  c: number;
  verso: Verso;
  numero: number;
}
export interface Schema {
  righe: number;
  colonne: number;
  parole: Posizionata[];
  /** indici delle parole che non è stato possibile incrociare */
  escluse: number[];
  /** lettera di ogni casella piena, chiave "r,c" */
  lettere: Map<string, string>;
}

/**
 * Costruisce lo schema: si mette la parola più lunga in orizzontale e poi, una alla volta,
 * ogni parola dove incrocia meglio quelle già messe, senza toccarne altre di fianco.
 */
export function creaCruciverba(voci: string[]): Schema {
  const parole = voci.map((p, i) => ({ i, p: normalizzaParola(p) })).sort((a, b) => b.p.length - a.p.length || a.i - b.i);
  const celle = new Map<string, string>();
  const versiCella = new Map<string, Set<Verso>>();
  const piazzate: Omit<Posizionata, 'numero'>[] = [];
  const k = (r: number, c: number) => `${r},${c}`;
  const metti = (w: string, r: number, c: number, v: Verso, i: number) => {
    for (let q = 0; q < w.length; q++) {
      const s = k(v === 'o' ? r : r + q, v === 'o' ? c + q : c);
      celle.set(s, w[q]);
      versiCella.set(s, (versiCella.get(s) ?? new Set<Verso>()).add(v));
    }
    piazzate.push({ indice: i, parola: w, r, c, verso: v });
  };
  /** quante lettere incrocia la parola in quella posizione, o -1 se non ci sta */
  const prova = (w: string, r: number, c: number, v: Verso) => {
    const dr = v === 'o' ? 0 : 1, dc = v === 'o' ? 1 : 0;
    if (celle.has(k(r - dr, c - dc)) || celle.has(k(r + dr * w.length, c + dc * w.length))) return -1;
    let incroci = 0;
    for (let q = 0; q < w.length; q++) {
      const rr = r + dr * q, cc = c + dc * q, l = celle.get(k(rr, cc));
      if (l) {
        // si incrocia solo una parola nell'altro verso, mai una parola parallela
        if (l !== w[q] || versiCella.get(k(rr, cc))!.has(v)) return -1;
        incroci++;
      } else if (celle.has(k(rr + dc, cc + dr)) || celle.has(k(rr - dc, cc - dr))) return -1; // niente lettere attaccate di fianco
    }
    return incroci;
  };
  const escluse: number[] = [];
  let rimaste = [...parole];
  if (rimaste.length) {
    metti(rimaste[0].p, 0, 0, 'o', rimaste[0].i);
    rimaste = rimaste.slice(1);
  }
  // più passate: una parola che non incrocia ancora può incrociare quelle messe dopo
  for (let passata = 0; passata < 3 && rimaste.length; passata++) {
    const ancora: typeof rimaste = [];
    for (const { i, p } of rimaste) {
      let migliore: { r: number; c: number; v: Verso; punti: number } | null = null;
      for (const pz of piazzate)
        for (let a = 0; a < pz.parola.length; a++)
          for (let b = 0; b < p.length; b++) {
            if (pz.parola[a] !== p[b]) continue;
            const v: Verso = pz.verso === 'o' ? 'v' : 'o';
            const r = pz.verso === 'o' ? pz.r - b : pz.r + a, c = pz.verso === 'o' ? pz.c + a : pz.c - b;
            const inc = prova(p, r, c, v);
            if (inc < 1) continue;
            // si preferiscono gli schemi compatti: meno distanza dal centro
            const punti = inc * 10 - (Math.abs(r) + Math.abs(c)) * 0.1;
            if (!migliore || punti > migliore.punti) migliore = { r, c, v, punti };
          }
      if (migliore) metti(p, migliore.r, migliore.c, migliore.v, i);
      else ancora.push({ i, p });
    }
    rimaste = ancora;
  }
  escluse.push(...rimaste.map((x) => x.i));
  // spostare tutto perché lo schema parta da (0, 0) e numerare le caselle iniziali
  const rs = [...celle.keys()].map((s) => Number(s.split(',')[0])), cs = [...celle.keys()].map((s) => Number(s.split(',')[1]));
  const r0 = Math.min(...rs), c0 = Math.min(...cs);
  const lettere = new Map<string, string>();
  for (const [s, l] of celle) {
    const [r, c] = s.split(',').map(Number);
    lettere.set(k(r - r0, c - c0), l);
  }
  const spostate = piazzate.map((p) => ({ ...p, r: p.r - r0, c: p.c - c0 }));
  const inizi = [...new Set(spostate.map((p) => k(p.r, p.c)))].sort((a, b) => {
    const [ra, ca] = a.split(',').map(Number), [rb, cb] = b.split(',').map(Number);
    return ra - rb || ca - cb;
  });
  const numeri = new Map(inizi.map((s, n) => [s, n + 1]));
  return {
    righe: Math.max(...rs) - r0 + 1,
    colonne: Math.max(...cs) - c0 + 1,
    parole: spostate.map((p) => ({ ...p, numero: numeri.get(k(p.r, p.c))! })),
    escluse,
    lettere,
  };
}

// ---------- Crucipuzzle ----------

export interface Nascosta {
  indice: number;
  parola: string;
  r: number;
  c: number;
  dr: number;
  dc: number;
}
export interface Griglia {
  lato: number;
  lettere: string[][];
  nascoste: Nascosta[];
  escluse: number[];
}

const ALFABETO = 'ABCDEFGHILMNOPQRSTUVZ'; // lettere italiane: le parole nascoste sembrano parole vere

/** Nasconde le parole in una griglia quadrata: in orizzontale, in verticale, in diagonale e, se richiesto, anche al contrario. */
export function creaCrucipuzzle(voci: string[], seme: string, opzioni: { diagonali: boolean; rovesciate: boolean }): Griglia {
  const rng = casualeDa(seme);
  const parole = voci.map((p, i) => ({ i, p: normalizzaParola(p) })).sort((a, b) => b.p.length - a.p.length);
  const lato = Math.min(15, Math.max(10, (parole[0]?.p.length ?? 0) + 1));
  const g: string[][] = Array.from({ length: lato }, () => new Array(lato).fill(''));
  const versi: [number, number][] = [[0, 1], [1, 0]];
  if (opzioni.diagonali) versi.push([1, 1]);
  if (opzioni.rovesciate) versi.push(...versi.map(([a, b]) => [-a, -b] as [number, number]));
  const nascoste: Nascosta[] = [], escluse: number[] = [];
  for (const { i, p } of parole) {
    let fatto = false;
    for (let t = 0; t < 400 && !fatto; t++) {
      const [dr, dc] = versi[Math.floor(rng() * versi.length)];
      const r = Math.floor(rng() * lato), c = Math.floor(rng() * lato);
      const fr = r + dr * (p.length - 1), fc = c + dc * (p.length - 1);
      if (fr < 0 || fr >= lato || fc < 0 || fc >= lato) continue;
      let ok = true;
      for (let q = 0; q < p.length && ok; q++) {
        const l = g[r + dr * q][c + dc * q];
        if (l && l !== p[q]) ok = false;
      }
      if (!ok) continue;
      for (let q = 0; q < p.length; q++) g[r + dr * q][c + dc * q] = p[q];
      nascoste.push({ indice: i, parola: p, r, c, dr, dc });
      fatto = true;
    }
    if (!fatto) escluse.push(i);
  }
  for (const riga of g) for (let c = 0; c < lato; c++) if (!riga[c]) riga[c] = ALFABETO[Math.floor(rng() * ALFABETO.length)];
  return { lato, lettere: g, nascoste: nascoste.sort((a, b) => a.indice - b.indice), escluse };
}

/** Le caselle tra due estremi, se sono in linea retta (orizzontale, verticale o diagonale). */
export function caselleTra(a: [number, number], b: [number, number]): [number, number][] | null {
  const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  if (dr !== 0 && dc !== 0 && Math.abs(b[0] - a[0]) !== Math.abs(b[1] - a[1])) return null;
  return Array.from({ length: n + 1 }, (_, q) => [a[0] + dr * q, a[1] + dc * q] as [number, number]);
}

/** La parola nascosta che corrisponde alla selezione (letta in un verso o nell'altro), se c'è. */
export function trovaNascosta(g: Griglia, sel: [number, number][]): Nascosta | null {
  const [r0, c0] = sel[0], [r1, c1] = sel[sel.length - 1];
  return (
    g.nascoste.find((n) => {
      if (n.parola.length !== sel.length) return false;
      const fr = n.r + n.dr * (n.parola.length - 1), fc = n.c + n.dc * (n.parola.length - 1);
      return (n.r === r0 && n.c === c0 && fr === r1 && fc === c1) || (n.r === r1 && n.c === c1 && fr === r0 && fc === c0);
    }) ?? null
  );
}
