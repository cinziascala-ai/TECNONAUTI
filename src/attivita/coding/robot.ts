// Coding: un robot su una griglia, programmato con blocchi (avanti, gira, ripeti).

export type Comando = { tipo: 'avanti' } | { tipo: 'sinistra' } | { tipo: 'destra' } | { tipo: 'ripeti'; volte: number; corpo: Comando[] };

/** Direzioni: 0 = est, 1 = sud, 2 = ovest, 3 = nord. */
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

export interface Livello {
  id: string;
  /** righe della griglia: # muro, . libero, R partenza, G arrivo */
  mappa: string[];
  direzione: number;
  maxBlocchi?: number;
}

export const LIVELLI: Livello[] = [
  { id: 'dritto', mappa: ['#######', '#######', '#######', 'R....G#', '#######', '#######', '#######'], direzione: 0 },
  { id: 'curva', mappa: ['#######', '#R...##', '####.##', '####.##', '####G##', '#######', '#######'], direzione: 0 },
  { id: 'ripeti', mappa: ['#######', '#######', '#######', 'R.....G', '#######', '#######', '#######'], direzione: 0, maxBlocchi: 3 },
  { id: 'scala', mappa: ['######G', '#####..', '####..#', '###..##', '##..###', '#..####', 'R.#####'], direzione: 0, maxBlocchi: 5 },
];

export interface Posizione { x: number; y: number; dir: number }
export type Esito = 'arrivato' | 'muro' | 'nonArrivato' | 'troppiBlocchi' | 'troppiPassi';

export function trova(l: Livello, c: string): [number, number] {
  for (let y = 0; y < l.mappa.length; y++) {
    const x = l.mappa[y].indexOf(c);
    if (x >= 0) return [x, y];
  }
  throw new Error(`manca ${c}`);
}

export function contaBlocchi(p: Comando[]): number {
  return p.reduce((n, c) => n + 1 + (c.tipo === 'ripeti' ? contaBlocchi(c.corpo) : 0), 0);
}

/** Esegue il programma e restituisce tutte le posizioni del robot, passo per passo, e come è finita. */
export function esegui(l: Livello, programma: Comando[]): { passi: Posizione[]; esito: Esito } {
  if (l.maxBlocchi && contaBlocchi(programma) > l.maxBlocchi) return { passi: [], esito: 'troppiBlocchi' };
  const [sx, sy] = trova(l, 'R'), [gx, gy] = trova(l, 'G');
  let p: Posizione = { x: sx, y: sy, dir: l.direzione };
  const passi: Posizione[] = [p];
  const libero = (x: number, y: number) => y >= 0 && y < l.mappa.length && x >= 0 && x < l.mappa[y].length && l.mappa[y][x] !== '#';
  let esito: Esito | null = null;
  const corri = (prog: Comando[]) => {
    for (const c of prog) {
      if (esito) return;
      if (passi.length > 200) { esito = 'troppiPassi'; return; }
      if (c.tipo === 'ripeti') {
        for (let i = 0; i < c.volte && !esito; i++) corri(c.corpo);
        continue;
      }
      if (c.tipo === 'sinistra') p = { ...p, dir: (p.dir + 3) % 4 };
      else if (c.tipo === 'destra') p = { ...p, dir: (p.dir + 1) % 4 };
      else {
        const nx = p.x + DX[p.dir], ny = p.y + DY[p.dir];
        if (!libero(nx, ny)) { esito = 'muro'; return; }
        p = { ...p, x: nx, y: ny };
      }
      passi.push(p);
      if (p.x === gx && p.y === gy) { esito = 'arrivato'; return; }
    }
  };
  corri(programma);
  return { passi, esito: esito ?? 'nonArrivato' };
}
