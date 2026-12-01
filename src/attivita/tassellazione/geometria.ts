// Tassellazioni: quali poligoni regolari coprono il piano da soli e come si modifica un modulo quadrato
// («rosicchia e sposta») perché copra ancora il piano per traslazione.

export type P = [number, number];

/** I poligoni regolari della prova, con il numero di lati. */
export const POLIGONI = [
  { id: 'triangolo', lati: 3 },
  { id: 'quadrato', lati: 4 },
  { id: 'pentagono', lati: 5 },
  { id: 'esagono', lati: 6 },
  { id: 'ottagono', lati: 8 },
] as const;
export type IdPoligono = (typeof POLIGONI)[number]['id'];

/** Angolo interno (in gradi) di un poligono regolare. */
export const angoloInterno = (n: number) => (180 * (n - 2)) / n;

/** Quanti poligoni stanno intorno a un vertice e quanto angolo resta scoperto. */
export function intornoAlVertice(n: number) {
  const a = angoloInterno(n);
  const quanti = Math.floor(360 / a + 1e-9);
  const resto = Math.round((360 - quanti * a) * 10) / 10;
  return { angolo: a, quanti, resto, copre: resto === 0 };
}

/**
 * I vertici di un poligono regolare di lato s che ha un vertice nell'origine e il primo lato
 * nella direzione «inizio» (gradi, in senso antiorario): occupa l'angolo da inizio a inizio + angolo interno.
 */
export function poligonoAlVertice(n: number, s: number, inizio: number): P[] {
  const r: P[] = [[0, 0]];
  let dir = inizio, x = 0, y = 0;
  for (let i = 0; i < n - 1; i++) {
    x += s * Math.cos((dir * Math.PI) / 180);
    y += s * Math.sin((dir * Math.PI) / 180);
    r.push([x, y]);
    dir += 360 / n;
  }
  return r;
}

// ---------- Il modulo modificato ----------
export const PROFILI = ['dritto', 'punta', 'gradino', 'onda'] as const;
export type Profilo = (typeof PROFILI)[number];

/** Il profilo di un lato lungo 1, da (0,0) a (1,0): spostamento verso l'esterno (y negativa = fuori). */
function profilo(p: Profilo, verso: 1 | -1): P[] {
  const h = 0.22 * verso;
  switch (p) {
    case 'dritto': return [[0, 0], [1, 0]];
    case 'punta': return [[0, 0], [0.3, 0], [0.5, -h], [0.7, 0], [1, 0]];
    case 'gradino': return [[0, 0], [0.3, 0], [0.3, -h], [0.7, -h], [0.7, 0], [1, 0]];
    case 'onda': {
      const r: P[] = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16; r.push([t, -h * Math.sin(2 * Math.PI * t)]); }
      return r;
    }
  }
}

export interface Modulo { alto: Profilo; versoAlto: 1 | -1; destra: Profilo; versoDestra: 1 | -1 }

/**
 * Il contorno del modulo (quadrato di lato 1, y verso il basso): il lato in alto e quello a destra hanno il profilo scelto;
 * il lato in basso è il lato in alto spostato di 1 verso il basso, quello a sinistra è il lato destro spostato di 1 a sinistra.
 * Così ciò che sporge da un lato rientra dal lato opposto e i moduli si incastrano.
 */
export function contorno(m: Modulo): P[] {
  const alto = profilo(m.alto, m.versoAlto); // da (0,0) a (1,0)
  const dx = profilo(m.destra, m.versoDestra).map(([t, o]): P => [1 - o, t]); // da (1,0) a (1,1), «fuori» = x > 1
  const basso = alto.map(([x, y]): P => [x, y + 1]).reverse(); // da (1,1) a (0,1)
  const sx = dx.map(([x, y]): P => [x - 1, y]).reverse(); // da (0,1) a (0,0)
  return [...alto, ...dx.slice(1), ...basso.slice(1), ...sx.slice(1, -1)];
}

/** Area del contorno (formula di Gauss): per traslazione deve restare uguale a quella del quadrato. */
export function area(pt: P[]): number {
  let s = 0;
  for (let i = 0; i < pt.length; i++) { const [x1, y1] = pt[i], [x2, y2] = pt[(i + 1) % pt.length]; s += x1 * y2 - x2 * y1; }
  return Math.abs(s) / 2;
}

export const latiModificati = (m: Modulo) => (m.alto !== 'dritto' ? 1 : 0) + (m.destra !== 'dritto' ? 1 : 0);
