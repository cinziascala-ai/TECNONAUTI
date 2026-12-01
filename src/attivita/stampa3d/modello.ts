// Stampante 3D a blocchi: un oggetto è un insieme di cubetti (voxel) su una griglia; si stampa uno strato alla volta.

export type Voxel = [number, number, number]; // colonna, riga, strato (0 = piano di stampa)

export const ALTEZZA_MASSIMA = 6;

export const chiave = ([i, j, k]: Voxel) => `${i},${j},${k}`;

/** Un modello è un insieme di voxel, salvato come chiavi "i,j,k". */
export type Modello = Set<string>;

export const daChiave = (s: string) => s.split(',').map(Number) as Voxel;

export function aggiungi(m: Modello, v: Voxel): Modello {
  const n = new Set(m);
  n.add(chiave(v));
  return n;
}

export function togli(m: Modello, v: Voxel): Modello {
  const n = new Set(m);
  n.delete(chiave(v));
  return n;
}

/** Strato più alto occupato in una colonna (−1 se vuota). */
export function cima(m: Modello, i: number, j: number) {
  for (let k = ALTEZZA_MASSIMA - 1; k >= 0; k--) if (m.has(chiave([i, j, k]))) return k;
  return -1;
}

/**
 * Supporti: la stampante deposita il materiale sopra lo strato precedente, quindi un cubetto «a sbalzo»
 * (senza niente sotto) ha bisogno di un sostegno provvisorio fino al piano o fino al primo cubetto sottostante.
 */
export function supporti(m: Modello): Modello {
  const s: Modello = new Set();
  for (const c of m) {
    const [i, j, k] = daChiave(c);
    if (k === 0 || m.has(chiave([i, j, k - 1]))) continue;
    for (let z = k - 1; z >= 0 && !m.has(chiave([i, j, z])); z--) s.add(chiave([i, j, z]));
  }
  return s;
}

/** Strati da stampare: per ogni strato i cubetti dell'oggetto e dei supporti, in un ordine «a serpentina» come l'ugello. */
export function strati(m: Modello): { voxel: Voxel; supporto: boolean }[][] {
  const sup = supporti(m);
  const tutti = [...[...m].map((c) => ({ voxel: daChiave(c), supporto: false })), ...[...sup].map((c) => ({ voxel: daChiave(c), supporto: true }))];
  const max = Math.max(-1, ...tutti.map((t) => t.voxel[2]));
  const out: { voxel: Voxel; supporto: boolean }[][] = [];
  for (let k = 0; k <= max; k++) {
    const strato = tutti.filter((t) => t.voxel[2] === k);
    strato.sort((a, b) => a.voxel[1] - b.voxel[1] || (a.voxel[1] % 2 ? b.voxel[0] - a.voxel[0] : a.voxel[0] - b.voxel[0]));
    out.push(strato);
  }
  return out;
}

/** Un modello deve stare in piedi: ogni cubetto o tocca il piano, o ha un cubetto sotto, o è a sbalzo ma attaccato di lato a un altro. */
export function staInPiedi(m: Modello) {
  for (const c of m) {
    const [i, j, k] = daChiave(c);
    if (k === 0) continue;
    const vicini: Voxel[] = [[i, j, k - 1], [i + 1, j, k], [i - 1, j, k], [i, j + 1, k], [i, j - 1, k]];
    if (!vicini.some((v) => m.has(chiave(v)))) return false;
  }
  return true;
}

/** Modelli pronti, su una griglia 6 × 6. */
export const MODELLI: Record<string, Voxel[]> = {
  casetta: (() => {
    const v: Voxel[] = [];
    for (let i = 1; i <= 4; i++) for (let j = 1; j <= 3; j++) for (let k = 0; k < 2; k++) v.push([i, j, k]);
    for (let i = 1; i <= 4; i++) v.push([i, 2, 2]);
    return v;
  })(),
  scala: (() => {
    const v: Voxel[] = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k <= i; k++) for (let j = 2; j <= 3; j++) v.push([i, j, k]);
    return v;
  })(),
  arco: (() => {
    const v: Voxel[] = [];
    for (let k = 0; k < 3; k++) for (const i of [1, 4]) v.push([i, 2, k]);
    for (let i = 1; i <= 4; i++) v.push([i, 2, 3]);
    return v;
  })(),
  torre: (() => {
    const v: Voxel[] = [];
    for (let k = 0; k < 5; k++) for (let i = 2; i <= 3; i++) for (let j = 2; j <= 3; j++) v.push([i, j, k]);
    v.push([1, 2, 4], [4, 3, 4]);
    return v;
  })(),
};
