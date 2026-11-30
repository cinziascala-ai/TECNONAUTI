import { describe, expect, it } from 'vitest';
import { ASSONOMETRIE, direzioneVista, ingombro, lineeAssonometria, proietta } from '../src/attivita/assonometria/proiezioni';
import { creaRete, facceAperte, area } from '../src/attivita/sviluppo/sviluppo';
import { SOLIDI_DISPONIBILI } from '../src/attivita/solido/solidi';
import { SOLIDI } from '../src/contenuti/elenchi';

const gradi = (u: number, v: number) => (Math.atan2(v, u) * 180) / Math.PI;
const lung = (u: number, v: number) => Math.hypot(u, v);

describe('assonometrie', () => {
  it('isometrica: assi x e y a 30° sotto l\'orizzontale, tutte le misure 1 : 1', () => {
    const a = ASSONOMETRIE.isometrica;
    const x = proietta(a, [0, 0, 1]), y = proietta(a, [1, 0, 0]), z = proietta(a, [0, 1, 0]);
    expect(gradi(...y)).toBeCloseTo(-30);
    expect(gradi(...x)).toBeCloseTo(-150);
    expect(gradi(...z)).toBeCloseTo(90);
    for (const p of [x, y, z]) expect(lung(...p)).toBeCloseTo(1);
  });

  it('cavaliera: faccia frontale in vera forma, profondità a 45° ridotta a metà', () => {
    const a = ASSONOMETRIE.cavaliera;
    expect(proietta(a, [1, 0, 0])).toEqual([1, 0]);
    const y = proietta(a, [0, 0, -1]);
    expect(gradi(...y)).toBeCloseTo(45);
    expect(lung(...y)).toBeCloseTo(0.5);
  });

  it('monometrica: la pianta resta in vera forma (assi perpendicolari, lunghezze 1)', () => {
    const a = ASSONOMETRIE.monometrica;
    const x = proietta(a, [0, 0, 1]), y = proietta(a, [1, 0, 0]);
    expect(x[0] * y[0] + x[1] * y[1]).toBeCloseTo(0);
    expect(lung(...x)).toBeCloseTo(1);
    expect(lung(...y)).toBeCloseTo(1);
    expect(gradi(...y)).toBeCloseTo(-30);
    expect(gradi(...x)).toBeCloseTo(-120);
  });

  it('la direzione di proiezione non lascia traccia sul foglio', () => {
    for (const a of Object.values(ASSONOMETRIE)) {
      const [u, v] = proietta(a, direzioneVista(a));
      expect(Math.abs(u) + Math.abs(v)).toBeLessThan(1e-9);
    }
  });

  it('cubo in isometrica: 9 spigoli in vista e 3 nascosti', () => {
    const s = SOLIDI_DISPONIBILI.cubo();
    const l = lineeAssonometria(ASSONOMETRIE.isometrica, s.vertici, s.facce);
    expect(l.filter((x) => !x.nascosta)).toHaveLength(9);
    expect(l.filter((x) => x.nascosta)).toHaveLength(3);
  });

  it('il parallelepipedo d\'ingombro ha 12 spigoli', () => {
    expect(ingombro(SOLIDI_DISPONIBILI['piramide-quadrata']().vertici).spigoli).toHaveLength(12);
  });
});

describe('sviluppo dei solidi', () => {
  for (const id of SOLIDI) {
    it(`${id}: chiuso è il solido, aperto è piano e le facce non cambiano area`, () => {
      const s = SOLIDI_DISPONIBILI[id]();
      const r = creaRete(id, s);
      const chiuso = facceAperte(r, 0);
      chiuso.forEach((f, i) => f.forEach((p, k) => p.forEach((c, j) => expect(c).toBeCloseTo(s.vertici[s.facce[i][k]][j], 9))));
      const aperto = facceAperte(r, 1);
      for (const f of aperto) for (const p of f) expect(Math.abs(p[1])).toBeLessThan(1e-6);
      aperto.forEach((f, i) => expect(area(f)).toBeCloseTo(area(chiuso[i]), 6));
      // ogni faccia tranne la base ha una cerniera
      expect(r.cerniere.filter((c) => c === null)).toHaveLength(1);
    });
  }

  it('cubo: lo sviluppo occupa 6 quadrati senza sovrapporsi (area del contorno = 6 facce)', () => {
    const s = SOLIDI_DISPONIBILI.cubo();
    const aperto = facceAperte(creaRete('cubo', s), 1);
    const centri = aperto.map((f) => f.reduce<[number, number]>((c, p) => [c[0] + p[0] / 4, c[1] + p[2] / 4], [0, 0]));
    for (let i = 0; i < centri.length; i++)
      for (let j = i + 1; j < centri.length; j++) expect(Math.hypot(centri[i][0] - centri[j][0], centri[i][1] - centri[j][1])).toBeGreaterThan(1.7);
  });
});
