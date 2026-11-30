// Prospettiva: l'occhio dell'osservatore, il quadro (piano z = 0), la linea di terra e la linea d'orizzonte.
// L'osservatore sta in (0, altezza, distanza) e guarda verso le z negative; il solido sta dietro il quadro.
import { normali, ruota, spigoli, type Solido, type V3 } from '../solido/solidi';

export interface Osservatore {
  altezza: number; // altezza dell'occhio da terra: è l'altezza della linea d'orizzonte
  distanza: number; // distanza dell'occhio dal quadro
}

/** Proiezione di un punto sul quadro: (u, v) con v = 0 sulla linea di terra. */
export function proiettaP(o: Osservatore, p: V3): [number, number] {
  const t = o.distanza / (o.distanza - p[2]);
  return [p[0] * t, o.altezza + (p[1] - o.altezza) * t];
}

/** Punto di fuga di una direzione orizzontale che si allontana (dz < 0); null se è parallela al quadro. */
export function puntoDiFuga(o: Osservatore, d: V3): [number, number] | null {
  if (d[2] > -1e-9) return null;
  return [(o.distanza * d[0]) / -d[2], o.altezza];
}

/** Il solido ruotato di "angolo" intorno all'asse verticale, spostato di "dx", appoggiato a terra e con il punto più vicino sul quadro. */
export function posiziona(s: Solido, angolo: number, dx: number): Solido {
  const r = s.vertici.map((v) => ruota(v, angolo));
  const zmax = Math.max(...r.map((v) => v[2]));
  return { ...s, vertici: r.map((v) => [v[0] + dx, v[1], v[2] - zmax] as V3) };
}

export interface Spigolo3D {
  a: V3;
  b: V3;
  nascosto: boolean;
}

/** Spigoli in vista e nascosti visti dall'occhio (con i contorni delle superfici curve). */
export function lineeProspettiva(o: Osservatore, s: Solido): Spigolo3D[] {
  const occhio: V3 = [0, o.altezza, o.distanza];
  const n = normali(s.vertici, s.facce);
  const verso = s.facce.map((f, i) => {
    const c = f.reduce<V3>((m, j) => [m[0] + s.vertici[j][0] / f.length, m[1] + s.vertici[j][1] / f.length, m[2] + s.vertici[j][2] / f.length], [0, 0, 0]);
    return n[i][0] * (occhio[0] - c[0]) + n[i][1] * (occhio[1] - c[1]) + n[i][2] * (occhio[2] - c[2]);
  });
  const out: Spigolo3D[] = [];
  for (const sp of spigoli(s.facce)) {
    const [f1, f2] = sp.facce;
    const viva = sp.facce.length < 2 || n[f1][0] * n[f2][0] + n[f1][1] * n[f2][1] + n[f1][2] * n[f2][2] < 0.94;
    const contorno = sp.facce.length === 2 && verso[f1] > 1e-9 !== verso[f2] > 1e-9;
    if (!viva && !contorno) continue;
    out.push({ a: s.vertici[sp.a], b: s.vertici[sp.b], nascosto: !sp.facce.some((f) => verso[f] > 1e-9) });
  }
  return out;
}

/** Direzioni orizzontali degli spigoli del solido che hanno un punto di fuga (raggruppate). */
export function direzioniDiFuga(s: Solido): V3[] {
  const dir: V3[] = [];
  for (const sp of spigoli(s.facce)) {
    const a = s.vertici[sp.a], b = s.vertici[sp.b];
    let d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d);
    if (l < 1e-9 || Math.abs(d[1]) > 1e-6) continue; // solo spigoli orizzontali
    d = [d[0] / l, 0, d[2] / l];
    if (d[2] > 0) d = [-d[0], 0, -d[2]];
    if (d[2] > -1e-6) continue; // paralleli al quadro
    if (!dir.some((q) => Math.abs(q[0] - d[0]) < 1e-4 && Math.abs(q[2] - d[2]) < 1e-4)) dir.push(d);
  }
  return dir;
}
