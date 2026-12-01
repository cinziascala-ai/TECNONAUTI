import { describe, expect, it } from 'vitest';
import { ANGOLI_SFIDA, BORDI, posizioneGiusta, soluzioni, verificaLinea } from '../src/attivita/foglio/foglio';

describe('squadra il foglio', () => {
  it('le linee della squadratura sono a 10 mm dai bordi del foglio A4 orizzontale', () => {
    expect(BORDI.map(posizioneGiusta)).toEqual([10, 10, 287, 200]);
    expect(verificaLinea('destro', 288)).toBe(true);
    expect(verificaLinea('destro', 280)).toBe(false);
  });
  it('ogni angolo delle sfide si ottiene con le due squadrette', () => {
    for (const g of ANGOLI_SFIDA) expect(soluzioni(g).length, `${g}°`).toBeGreaterThan(0);
    expect(soluzioni(75)).toContainEqual({ a45: 45, a3060: 30, somma: true });
  });
});
