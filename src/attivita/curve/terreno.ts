// Curve di livello: un terreno con due cime, le sue isoipse (marching squares) e il profilo lungo una sezione.

export type P = [number, number];

/** Le dimensioni della carta, in «unità carta»: 1 unità corrisponde a KM chilometri nella realtà. */
export const LARGA = 1.5, ALTA = 1, KM = 4;
export const EQUIDISTANZA = 50; // metri tra una curva e l'altra
export const DIRETTRICE = 250; // ogni 250 m la curva è più spessa e ha la quota scritta

const CIME = [
  { x: 0.42, y: 0.42, h: 620, s: 0.035 },
  { x: 1.05, y: 0.6, h: 430, s: 0.022 },
];

/** Quota (metri sul livello del mare) del punto (x, y) della carta. */
export function quota(x: number, y: number): number {
  let h = 120 + 60 * x;
  for (const c of CIME) h += c.h * Math.exp(-((x - c.x) ** 2 + (y - c.y) ** 2) / c.s);
  return h;
}

/** La cima più alta (e la seconda), cercate sulla griglia della carta. */
export function cime(): { x: number; y: number; h: number }[] {
  return CIME.map((c) => {
    let best = { x: c.x, y: c.y, h: quota(c.x, c.y) };
    for (let dx = -0.05; dx <= 0.05; dx += 0.0025) for (let dy = -0.05; dy <= 0.05; dy += 0.0025) {
      const h = quota(c.x + dx, c.y + dy);
      if (h > best.h) best = { x: c.x + dx, y: c.y + dy, h };
    }
    return best;
  }).sort((a, b) => b.h - a.h);
}

/** Le isoipse, come insieme di piccoli segmenti, per ogni quota multipla dell'equidistanza. */
export function isoipse(n = 90, m = 60): { livello: number; segmenti: [P, P][] }[] {
  const dx = LARGA / n, dy = ALTA / m;
  const H: number[][] = [];
  let min = Infinity, max = -Infinity;
  for (let j = 0; j <= m; j++) {
    H.push([]);
    for (let i = 0; i <= n; i++) { const h = quota(i * dx, j * dy); H[j].push(h); min = Math.min(min, h); max = Math.max(max, h); }
  }
  const r: { livello: number; segmenti: [P, P][] }[] = [];
  for (let L = Math.ceil(min / EQUIDISTANZA) * EQUIDISTANZA; L <= max; L += EQUIDISTANZA) {
    const segmenti: [P, P][] = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const v = [H[j][i], H[j][i + 1], H[j + 1][i + 1], H[j + 1][i]];
      const pt: P[] = [[i * dx, j * dy], [(i + 1) * dx, j * dy], [(i + 1) * dx, (j + 1) * dy], [i * dx, (j + 1) * dy]];
      const tagli: P[] = [];
      for (let k = 0; k < 4; k++) {
        const a = v[k], b = v[(k + 1) % 4];
        if ((a < L) !== (b < L)) {
          const t = (L - a) / (b - a);
          const [p, q] = [pt[k], pt[(k + 1) % 4]];
          tagli.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
        }
      }
      if (tagli.length === 2) segmenti.push([tagli[0], tagli[1]]);
      else if (tagli.length === 4) { segmenti.push([tagli[0], tagli[1]]); segmenti.push([tagli[2], tagli[3]]); }
    }
    r.push({ livello: L, segmenti });
  }
  return r;
}

/** Il profilo lungo la sezione da A a B: distanza (km) e quota (m) di tanti punti. */
export function profilo(a: P, b: P, passi = 120): { d: number; h: number }[] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return Array.from({ length: passi + 1 }, (_, i) => {
    const t = i / passi;
    return { d: L * t, h: quota(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) };
  });
}

/** Distanza di un punto da un segmento. */
export function distanzaDaSegmento(p: P, a: P, b: P): number {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const l2 = vx * vx + vy * vy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)) : 0;
  return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy));
}

/** I due sentieri verso il rifugio sulla cima più alta: uno ripido e uno più dolce. */
export const SENTIERI: { id: 'rosso' | 'blu'; punti: P[] }[] = [
  { id: 'rosso', punti: [[0.42, 0.74], [0.42, 0.6], [0.42, 0.46]] },
  { id: 'blu', punti: [[0.06, 0.9], [0.12, 0.62], [0.08, 0.36], [0.16, 0.14], [0.3, 0.12], [0.36, 0.3], [0.41, 0.4]] },
];

/** Pendenza media di un sentiero: dislivello diviso per la lunghezza, in percentuale. */
export function pendenza(punti: P[]): number {
  let lung = 0;
  for (let i = 1; i < punti.length; i++) lung += Math.hypot(punti[i][0] - punti[i - 1][0], punti[i][1] - punti[i - 1][1]);
  const dislivello = Math.abs(quota(...punti[punti.length - 1]) - quota(...punti[0]));
  return (100 * dislivello) / (lung * KM * 1000);
}
