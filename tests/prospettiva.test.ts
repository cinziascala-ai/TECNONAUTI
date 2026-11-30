import { describe, expect, it } from 'vitest';
import { direzioniDiFuga, lineeProspettiva, posiziona, proiettaP, puntoDiFuga } from '../src/attivita/prospettiva/centrale';
import { SOLIDI_DISPONIBILI } from '../src/attivita/solido/solidi';

const o = { altezza: 1.5, distanza: 6 };

describe('prospettiva', () => {
  it('i punti sul quadro restano in vera grandezza', () => {
    expect(proiettaP(o, [2, 1, 0])).toEqual([2, 1]);
  });
  it('un punto lontanissimo va sulla linea d\'orizzonte', () => {
    const [, v] = proiettaP(o, [0, 0, -1e9]);
    expect(v).toBeCloseTo(1.5);
  });
  it('centrale: gli spigoli di profondità del cubo fuggono nel punto di vista PV', () => {
    const s = posiziona(SOLIDI_DISPONIBILI.cubo(), 0, 1);
    const d = direzioniDiFuga(s);
    expect(d).toHaveLength(1);
    const f = puntoDiFuga(o, d[0])!;
    expect(f[0]).toBeCloseTo(0);
    expect(f[1]).toBeCloseTo(1.5);
  });
  it('accidentale: il cubo ruotato ha due punti di fuga, ai lati opposti di PV', () => {
    const s = posiziona(SOLIDI_DISPONIBILI.cubo(), Math.PI / 6, 0);
    const f = direzioniDiFuga(s).map((d) => puntoDiFuga(o, d)!);
    expect(f).toHaveLength(2);
    expect(f[0][0] * f[1][0]).toBeLessThan(0);
  });
  it('il cubo davanti e sotto l\'occhio: 9 spigoli in vista, 3 nascosti', () => {
    const s = posiziona(SOLIDI_DISPONIBILI.cubo(), Math.PI / 6, 0.5);
    const l = lineeProspettiva({ altezza: 4, distanza: 6 }, s);
    expect(l.filter((x) => !x.nascosto)).toHaveLength(9);
    expect(l.filter((x) => x.nascosto)).toHaveLength(3);
  });
  it('il solido posizionato tocca il quadro e il terreno', () => {
    const s = posiziona(SOLIDI_DISPONIBILI.casetta(), 0.4, 0);
    expect(Math.max(...s.vertici.map((v) => v[2]))).toBeCloseTo(0);
    expect(Math.min(...s.vertici.map((v) => v[1]))).toBeCloseTo(0);
  });
});
