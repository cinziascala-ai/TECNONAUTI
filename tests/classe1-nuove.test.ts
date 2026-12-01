import { describe, expect, it } from 'vitest';
import { LETTERE, SFIDE, confronta, normalizza, pezzi, tratti } from '../src/attivita/lettering/alfabeto';
import { POLIGONI, area, contorno, intornoAlVertice, PROFILI } from '../src/attivita/tassellazione/geometria';

describe('stampatello tecnico', () => {
  it('tutte le lettere stanno nella griglia 4 × 6', () => {
    for (const l of LETTERE) for (const [a, b] of tratti(l)) for (const [x, y] of [a, b]) {
      expect(x >= 0 && x <= 4 && y >= 0 && y <= 6, l).toBe(true);
    }
  });
  it('un tratto lungo e due tratti corti allineati sono la stessa linea', () => {
    expect([...pezzi([[[0, 0], [4, 6]]])].sort()).toEqual([...pezzi([[[0, 0], [2, 3]], [[4, 6], [2, 3]]])].sort());
    expect(confronta('L', [[[0, 0], [0, 3]], [[0, 3], [0, 6]], [[4, 6], [0, 6]]]).giusta).toBe(true);
  });
  it('le lettere delle sfide si ricostruiscono dai loro tratti e un tratto in più si nota', () => {
    for (const l of SFIDE) expect(confronta(l, tratti(l)).giusta).toBe(true);
    expect(confronta('E', [...tratti('E'), [[0, 0], [4, 6]]]).inPiu).toBeGreaterThan(0);
    expect(confronta('E', tratti('E').slice(1)).mancanti).toBeGreaterThan(0);
  });
  it('il nome si scrive in maiuscolo senza accenti', () => {
    expect(normalizza('Niccolò d\'Ambra')).toBe('NICCOLO D AMBRA'.slice(0, 14));
  });
});

describe('tassellazioni', () => {
  it('solo triangolo, quadrato ed esagono coprono il piano da soli', () => {
    expect(POLIGONI.filter((p) => intornoAlVertice(p.lati).copre).map((p) => p.id)).toEqual(['triangolo', 'quadrato', 'esagono']);
    expect(intornoAlVertice(5)).toMatchObject({ quanti: 3, resto: 36 });
    expect(intornoAlVertice(8)).toMatchObject({ quanti: 2, resto: 90 });
  });
  it('il modulo «rosicchia e sposta» ha sempre l\'area del quadrato', () => {
    for (const a of PROFILI) for (const d of PROFILI) for (const v of [1, -1] as const) {
      expect(area(contorno({ alto: a, versoAlto: v, destra: d, versoDestra: 1 }))).toBeCloseTo(1, 6);
    }
  });
});
