import { describe, expect, it } from 'vitest';
import { caselleTra, creaCruciverba, creaCrucipuzzle, normalizzaParola, trovaNascosta } from '../src/attivita/parole/parole';

const PAROLE = ['carrucola', 'leva', 'fulcro', 'potenza', 'resistenza', 'cuneo', 'vite', 'braccio', 'piano inclinato', 'Archimede'];

describe('giochi di parole', () => {
  it('normalizza le parole', () => {
    expect(normalizzaParola("Linea d'orizzonte")).toBe('LINEADORIZZONTE');
    expect(normalizzaParola('Città')).toBe('CITTA');
  });
  it('cruciverba: ogni parola sta nello schema, le lettere degli incroci coincidono, nessuna parola si attacca a un\'altra', () => {
    const s = creaCruciverba(PAROLE);
    expect(s.escluse.length).toBeLessThanOrEqual(1);
    for (const p of s.parole)
      for (let q = 0; q < p.parola.length; q++) {
        const r = p.verso === 'o' ? p.r : p.r + q, c = p.verso === 'o' ? p.c + q : p.c;
        expect(s.lettere.get(`${r},${c}`)).toBe(p.parola[q]);
      }
    // ogni casella piena appartiene ad almeno una parola, e le parole lette nello schema sono solo quelle messe
    const letta = (r: number, c: number, dr: number, dc: number) => {
      let w = '';
      while (s.lettere.has(`${r},${c}`)) { w += s.lettere.get(`${r},${c}`); r += dr; c += dc; }
      return w;
    };
    const attese = new Set(s.parole.map((p) => p.parola));
    for (const [key] of s.lettere) {
      const [r, c] = key.split(',').map(Number);
      if (!s.lettere.has(`${r},${c - 1}`) && s.lettere.has(`${r},${c + 1}`)) expect(attese.has(letta(r, c, 0, 1))).toBe(true);
      if (!s.lettere.has(`${r - 1},${c}`) && s.lettere.has(`${r + 1},${c}`)) expect(attese.has(letta(r, c, 1, 0))).toBe(true);
    }
    const numeri = s.parole.map((p) => p.numero);
    expect(Math.min(...numeri)).toBe(1);
  });
  it('crucipuzzle: tutte le parole nascoste, sempre uguali per la stessa tappa, e si ritrovano selezionandole', () => {
    const g = creaCrucipuzzle(PAROLE, 'macchine-archimede', { diagonali: true, rovesciate: false });
    expect(g.escluse).toEqual([]);
    const h = creaCrucipuzzle(PAROLE, 'macchine-archimede', { diagonali: true, rovesciate: false });
    expect(h.lettere).toEqual(g.lettere);
    for (const n of g.nascoste) {
      const fine: [number, number] = [n.r + n.dr * (n.parola.length - 1), n.c + n.dc * (n.parola.length - 1)];
      const sel = caselleTra(fine, [n.r, n.c])!; // anche selezionata al contrario
      expect(sel.map(([r, c]) => g.lettere[r][c]).reverse().join('')).toBe(n.parola);
      expect(trovaNascosta(g, sel)?.indice).toBe(n.indice);
    }
    expect(caselleTra([0, 0], [2, 1])).toBeNull();
  });
});
