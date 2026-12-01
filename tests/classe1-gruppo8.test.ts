import { describe, expect, it } from 'vitest';
import { SFIDE, esadecimale, mescola } from '../src/attivita/colore/miscele';
import { FASI, FASI_MESCOLATE, aggiungi, type Fase } from '../src/attivita/concia/fasi';
import { MATERIALI, PROGETTI, adatto } from '../src/attivita/materiali/futuro';

describe('mescolare i colori', () => {
  it('luci e inchiostri danno risultati opposti', () => {
    expect(esadecimale(mescola('luci', [1, 1, 0]))).toBe('#ffff00');
    expect(esadecimale(mescola('luci', [1, 1, 1]))).toBe('#ffffff');
    expect(esadecimale(mescola('inchiostri', [0, 1, 1]))).toBe('#ff0000');
    expect(esadecimale(mescola('inchiostri', [1, 1, 1]))).toBe('#000000');
  });
  it('tutte le sfide sono diverse e nessuna parte già risolta', () => {
    const colori = SFIDE.map((s) => esadecimale(mescola(s.modo, s.terna)));
    expect(new Set(colori).size).toBe(SFIDE.length);
    for (const s of SFIDE) expect(s.terna.some((x) => x > 0)).toBe(true);
  });
});

describe('dalla pelle al cuoio', () => {
  it('le fasi mescolate sono le stesse ma in un altro ordine', () => {
    expect([...FASI_MESCOLATE].sort()).toEqual([...FASI].sort());
    expect(FASI_MESCOLATE).not.toEqual([...FASI]);
  });
  it('si avanza solo con la fase giusta', () => {
    let seq: Fase[] = [];
    expect(aggiungi(seq, 'concia').giusta).toBe(false);
    for (const f of FASI) {
      const r = aggiungi(seq, f);
      expect(r.giusta).toBe(true);
      seq = r.sequenza;
    }
    expect(seq).toEqual([...FASI]);
  });
});

describe('il materiale giusto', () => {
  it('ogni progetto ha almeno un materiale adatto, e non tutti lo sono', () => {
    for (const p of PROGETTI) {
      const buoni = MATERIALI.filter((m) => adatto(p, m)).map((m) => m.id);
      expect(buoni.length).toBeGreaterThan(0);
      expect(buoni.length).toBeLessThan(MATERIALI.length / 2);
    }
  });
  it('le soluzioni attese', () => {
    const buoni = (id: string) => MATERIALI.filter((m) => adatto(PROGETTI.find((p) => p.id === id)!, m)).map((m) => m.id);
    expect(buoni('corsa')).toEqual(['carbonio']);
    expect(buoni('rover')).toEqual(['aerogel']);
    expect(buoni('stent')).toEqual(['nitinol']);
    expect(buoni('citta')).toEqual(['acciaio', 'alluminio', 'bambu']);
  });
});
