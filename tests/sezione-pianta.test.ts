import { describe, expect, it } from 'vitest';
import { intervallo, nomeSezione, normalePiano, sezione } from '../src/attivita/sezione/taglio';
import { SOLIDI_DISPONIBILI } from '../src/attivita/solido/solidi';
import { APERTURE, ARREDI, STANZE_APPARTAMENTO, misuraStanza, suFoglioMm, LARGHEZZA, ALTEZZA } from '../src/attivita/pianta/appartamento';

const taglia = (id: Parameters<typeof nomeSezione>[0], incl: number, pos: number) => {
  const s = SOLIDI_DISPONIBILI[id]();
  const n = normalePiano(incl);
  const [a, b] = intervallo(s, n);
  const p = sezione(s, n, a + (b - a) * pos);
  return nomeSezione(id, s, incl, p);
};

describe('sezioni dei solidi', () => {
  it('cubo tagliato in orizzontale: quadrato', () => expect(taglia('cubo', 0, 0.5)).toBe('quadrato'));
  it('parallelepipedo tagliato in orizzontale: rettangolo', () => expect(taglia('parallelepipedo', 0, 0.5)).toBe('rettangolo'));
  it('piramide tagliata in orizzontale: quadrato', () => expect(taglia('piramide-quadrata', 0, 0.5)).toBe('quadrato'));
  it('prisma triangolare tagliato in orizzontale: triangolo', () => expect(taglia('prisma-triangolare', 0, 0.5)).toBe('triangolo'));
  it('cilindro: cerchio, poi ellisse inclinando poco', () => {
    expect(taglia('cilindro', 0, 0.5)).toBe('cerchio');
    expect(taglia('cilindro', 20, 0.5)).toBe('ellisse');
  });
  it('cono: cerchio, ellisse, parabola, iperbole', () => {
    expect(taglia('cono', 0, 0.5)).toBe('cerchio');
    expect(taglia('cono', 25, 0.55)).toBe('ellisse');
    expect(taglia('cono', 63, 0.6)).toBe('parabola');
    expect(taglia('cono', 85, 0.6)).toBe('iperbole');
  });
  it('fuori dal solido non c\'è sezione', () => {
    const s = SOLIDI_DISPONIBILI.cubo();
    expect(sezione(s, normalePiano(0), 5)).toHaveLength(0);
  });
});

describe('pianta dell\'appartamento', () => {
  it('le stanze coprono esattamente la pianta senza sovrapporsi', () => {
    const area = STANZE_APPARTAMENTO.reduce((s, r) => s + r.w * r.h, 0);
    expect(area).toBe(LARGHEZZA * ALTEZZA);
  });
  it('mobili e aperture stanno dentro la pianta', () => {
    for (const a of ARREDI) {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y + a.h).toBeLessThanOrEqual(ALTEZZA);
      expect(a.x + a.w).toBeLessThanOrEqual(LARGHEZZA);
    }
    for (const o of APERTURE) expect(o.fino).toBeGreaterThan(o.da);
  });
  it('misure: camera 4,5 m, area della cucina 13,5 m²; 450 cm in scala 1:50 sono 90 mm', () => {
    expect(misuraStanza('camera', 'orizzontale')).toBe(4.5);
    expect(misuraStanza('cucina', 'area')).toBeCloseTo(13.5);
    expect(suFoglioMm(450, 50)).toBe(90);
  });
});
