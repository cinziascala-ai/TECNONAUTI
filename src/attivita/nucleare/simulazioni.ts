// Simulazioni semplificate della fissione (reazione a catena) e della fusione (plasma di deuterio e trizio).
// Coordinate in pixel di un riquadro 600 × 360, tempi in secondi. I numeri non sono quelli reali: servono a far vedere i fenomeni.

export const W = 600, H = 360;
export type Rng = () => number;

/** Generatore di numeri casuali ripetibile (serve ai test). */
export function casuale(seme: number): Rng {
  let a = seme >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Fissione ----------

export const MEV_FISSIONE = 200;
export const VELOCE = 260, LENTO = 70;
const RAGGIO_URTO = 17;

export interface Nucleo { x: number; y: number; tipo: 'U235' | 'U238'; spezzato: boolean }
export interface Neutrone { x: number; y: number; vx: number; vy: number; lento: boolean; eta: number; ultimo: number }
export interface Frammento { x: number; y: number; vx: number; vy: number; vita: number }
export interface Lampo { x: number; y: number; vita: number }

export interface StatoFissione {
  nuclei: Nucleo[];
  neutroni: Neutrone[];
  frammenti: Frammento[];
  lampi: Lampo[];
  fissioni: number;
  assorbitiBarre: number;
  catturatiU238: number;
  persi: number;
  tempo: number;
}

export interface ParametriFissione {
  /** frazione di uranio-235 tra i nuclei (0-1) */
  arricchimento: number;
  moderatore: boolean;
  /** quanto sono inserite le barre di controllo (0-1) */
  barre: number;
}

/** Le barre di controllo: tre rettangoli che scendono dall'alto. */
export const BARRE = [150, 300, 450].map((x) => ({ x: x - 7, w: 14 }));

export function creaFissione(rng: Rng, arricchimento: number): StatoFissione {
  const nuclei: Nucleo[] = [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 11; c++) {
      const x = 50 + c * 50 + (rng() - 0.5) * 16, y = 40 + r * 56 + (rng() - 0.5) * 16;
      // lascia libere le strisce delle barre di controllo
      if (BARRE.some((b) => Math.abs(x - (b.x + b.w / 2)) < 18)) continue;
      nuclei.push({ x, y, tipo: rng() < arricchimento ? 'U235' : 'U238', spezzato: false });
    }
  return { nuclei, neutroni: [], frammenti: [], lampi: [], fissioni: 0, assorbitiBarre: 0, catturatiU238: 0, persi: 0, tempo: 0 };
}

/** Spara un neutrone da sinistra, verso il centro del reattore. */
export function spara(s: StatoFissione, rng: Rng) {
  const a = (rng() - 0.5) * 0.4;
  s.neutroni.push({ x: 4, y: H / 2 + (rng() - 0.5) * 60, vx: Math.cos(a) * VELOCE, vy: Math.sin(a) * VELOCE, lento: false, eta: 0, ultimo: -1 });
}

/** Probabilità che un neutrone che passa vicino a un nucleo venga catturato. */
export function probabilitaCattura(tipo: Nucleo['tipo'], lento: boolean) {
  if (tipo === 'U235') return lento ? 0.85 : 0.1;
  return lento ? 0.04 : 0.02;
}

export function passoFissione(s: StatoFissione, p: ParametriFissione, dt: number, rng: Rng) {
  s.tempo += dt;
  const profondita = p.barre * H;
  const nuovi: Neutrone[] = [];
  for (const n of s.neutroni) {
    n.eta += dt;
    // il moderatore (acqua o grafite) rallenta i neutroni dopo pochi urti
    if (p.moderatore && !n.lento && n.eta > 0.18) {
      n.lento = true;
      const v = Math.hypot(n.vx, n.vy);
      n.vx = (n.vx / v) * LENTO;
      n.vy = (n.vy / v) * LENTO;
    }
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    if (n.x < 0 || n.x > W || n.y < 0 || n.y > H) {
      s.persi++;
      continue;
    }
    if (BARRE.some((b) => n.x > b.x && n.x < b.x + b.w && n.y < profondita)) {
      s.assorbitiBarre++;
      continue;
    }
    let preso = false;
    for (let i = 0; i < s.nuclei.length; i++) {
      const k = s.nuclei[i];
      if (k.spezzato || i === n.ultimo) continue;
      if (Math.abs(k.x - n.x) > RAGGIO_URTO || Math.abs(k.y - n.y) > RAGGIO_URTO) continue;
      n.ultimo = i; // ogni nucleo «tira il dado» una volta sola per neutrone
      if (rng() >= probabilitaCattura(k.tipo, n.lento)) continue;
      preso = true;
      if (k.tipo === 'U238') {
        s.catturatiU238++;
        break;
      }
      // fissione: due frammenti, due o tre neutroni veloci, energia
      k.spezzato = true;
      s.fissioni++;
      s.lampi.push({ x: k.x, y: k.y, vita: 0.35 });
      const a = rng() * Math.PI * 2;
      for (const verso of [1, -1]) s.frammenti.push({ x: k.x, y: k.y, vx: Math.cos(a) * 40 * verso, vy: Math.sin(a) * 40 * verso, vita: 0.9 });
      const quanti = rng() < 0.5 ? 2 : 3;
      for (let q = 0; q < quanti; q++) {
        const b = rng() * Math.PI * 2;
        nuovi.push({ x: k.x, y: k.y, vx: Math.cos(b) * VELOCE, vy: Math.sin(b) * VELOCE, lento: false, eta: 0, ultimo: i });
      }
      break;
    }
    if (!preso) nuovi.push(n);
  }
  s.neutroni = nuovi.slice(0, 400);
  for (const f of s.frammenti) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vita -= dt;
  }
  s.frammenti = s.frammenti.filter((f) => f.vita > 0);
  for (const l of s.lampi) l.vita -= dt;
  s.lampi = s.lampi.filter((l) => l.vita > 0);
}

// ---------- Fusione ----------

export const MEV_FUSIONE = 17.6;
/** Temperatura (in milioni di gradi) alla quale i nuclei vincono spesso la repulsione. */
export const T_FUSIONE = 100;
const V100 = 120; // velocità media a 100 milioni di gradi
const RAGGIO_PLASMA = 150, CENTRO: [number, number] = [W / 2, H / 2];

export interface Particella { x: number; y: number; vx: number; vy: number; tipo: 'D' | 'T' | 'He' | 'n'; vita: number }
export interface StatoFusione {
  particelle: Particella[];
  lampi: Lampo[];
  fusioni: number;
  /** temperatura attuale del plasma, in milioni di gradi */
  temperatura: number;
  urtiParete: number;
  tempo: number;
}
export interface ParametriFusione {
  /** temperatura voluta, in milioni di gradi */
  riscaldamento: number;
  confinamento: boolean;
}

export function creaFusione(rng: Rng, temperatura = 10): StatoFusione {
  const particelle: Particella[] = [];
  const v = V100 * Math.sqrt(temperatura / T_FUSIONE);
  for (let i = 0; i < 44; i++) {
    const r = Math.sqrt(rng()) * (RAGGIO_PLASMA - 15), a = rng() * Math.PI * 2, d = rng() * Math.PI * 2;
    particelle.push({ x: CENTRO[0] + Math.cos(a) * r, y: CENTRO[1] + Math.sin(a) * r * 0.8, vx: Math.cos(d) * v, vy: Math.sin(d) * v, tipo: i % 2 ? 'T' : 'D', vita: Infinity });
  }
  return { particelle, lampi: [], fusioni: 0, temperatura, urtiParete: 0, tempo: 0 };
}

/** Probabilità che deuterio e trizio, quando si scontrano, si fondano: cresce con la temperatura. */
export function probabilitaFusione(t: number) {
  return 0.7 / (1 + Math.exp(-(t - T_FUSIONE) / 12));
}

export function passoFusione(s: StatoFusione, p: ParametriFusione, dt: number, rng: Rng) {
  s.tempo += dt;
  // il riscaldamento porta il plasma verso la temperatura voluta; senza confinamento il plasma tocca le pareti e si raffredda
  const obiettivo = p.confinamento ? p.riscaldamento : Math.min(p.riscaldamento, 8);
  s.temperatura += (obiettivo - s.temperatura) * Math.min(1, dt * (p.confinamento ? 1.5 : 0.8));
  const vMedia = V100 * Math.sqrt(Math.max(0.5, s.temperatura) / T_FUSIONE);
  const nuclei = s.particelle.filter((q) => q.tipo === 'D' || q.tipo === 'T');
  for (const q of s.particelle) {
    if (q.tipo === 'D' || q.tipo === 'T') {
      const v = Math.hypot(q.vx, q.vy) || 1;
      q.vx = (q.vx / v) * vMedia;
      q.vy = (q.vy / v) * vMedia;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vita -= dt;
    if (q.tipo === 'n') continue; // il neutrone non ha carica: il campo magnetico non lo trattiene
    if (p.confinamento) {
      // il campo magnetico rimanda indietro le particelle cariche prima che tocchino le pareti
      const dx = (q.x - CENTRO[0]) / RAGGIO_PLASMA, dy = (q.y - CENTRO[1]) / (RAGGIO_PLASMA * 0.8);
      if (dx * dx + dy * dy > 1) {
        const n = Math.hypot(dx, dy * 1.25);
        const nx = dx / n, ny = (dy * 1.25) / n;
        const pr = q.vx * nx + q.vy * ny;
        if (pr > 0) {
          q.vx -= 2 * pr * nx;
          q.vy -= 2 * pr * ny;
        }
      }
    } else {
      if (q.x < 6 || q.x > W - 6) { q.vx = -q.vx; q.x = Math.min(W - 6, Math.max(6, q.x)); s.urtiParete++; }
      if (q.y < 6 || q.y > H - 6) { q.vy = -q.vy; q.y = Math.min(H - 6, Math.max(6, q.y)); s.urtiParete++; }
    }
  }
  // urti tra deuterio e trizio
  const usati = new Set<Particella>();
  for (let i = 0; i < nuclei.length; i++)
    for (let j = i + 1; j < nuclei.length; j++) {
      const a = nuclei[i], b = nuclei[j];
      if (usati.has(a) || usati.has(b)) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 11 || d === 0) continue;
      const nx = dx / d, ny = dy / d;
      const avvicina = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (avvicina <= 0) continue;
      if (a.tipo !== b.tipo && rng() < probabilitaFusione(s.temperatura)) {
        // fusione: deuterio + trizio → elio + neutrone
        usati.add(a).add(b);
        s.fusioni++;
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, ang = rng() * Math.PI * 2;
        s.lampi.push({ x, y, vita: 0.4 });
        s.particelle.push({ x, y, vx: Math.cos(ang) * 30, vy: Math.sin(ang) * 30, tipo: 'He', vita: 6 });
        s.particelle.push({ x, y, vx: -Math.cos(ang) * 330, vy: -Math.sin(ang) * 330, tipo: 'n', vita: 3 });
        continue;
      }
      // repulsione: i due nuclei, entrambi positivi, rimbalzano
      a.vx -= avvicina * nx; a.vy -= avvicina * ny;
      b.vx += avvicina * nx; b.vy += avvicina * ny;
    }
  s.particelle = s.particelle.filter((q) => !usati.has(q) && q.vita > 0 && q.x > -20 && q.x < W + 20 && q.y > -20 && q.y < H + 20);
  // il combustibile viene reintegrato: si inietta nuovo deuterio e trizio
  let nD = s.particelle.filter((q) => q.tipo === 'D').length, nT = s.particelle.filter((q) => q.tipo === 'T').length;
  while (nD + nT < 44) {
    const a = rng() * Math.PI * 2;
    const tipo = nD <= nT ? 'D' : 'T';
    if (tipo === 'D') nD++;
    else nT++;
    s.particelle.push({ x: CENTRO[0] + Math.cos(a) * 30, y: CENTRO[1] + Math.sin(a) * 24, vx: Math.cos(a) * vMedia, vy: Math.sin(a) * vMedia, tipo, vita: Infinity });
  }
  for (const l of s.lampi) l.vita -= dt;
  s.lampi = s.lampi.filter((l) => l.vita > 0);
}
