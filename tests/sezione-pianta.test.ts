import { describe, expect, it } from 'vitest';
import { intervallo, nomeSezione, normalePiano, parteTagliata, sezione } from '../src/attivita/sezione/taglio';
import { lineeVista, spigoli } from '../src/attivita/solido/solidi';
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

describe('la parte del solido che resta dopo il taglio', () => {
  const prova = (id: Parameters<typeof nomeSezione>[0], incl: number, pos: number) => {
    const s = SOLIDI_DISPONIBILI[id]();
    const n = normalePiano(incl);
    const [a, b] = intervallo(s, n);
    const d = a + (b - a) * pos;
    return { s, n, d, sotto: parteTagliata(s, n, d, 'sotto'), sopra: parteTagliata(s, n, d, 'sopra') };
  };
  const prod = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

  it('cubo tagliato a metà in orizzontale: resta un parallelepipedo basso, chiuso', () => {
    const { sotto, d } = prova('cubo', 0, 0.5);
    expect(sotto.vertici).toHaveLength(8);
    expect(sotto.facce).toHaveLength(6);
    expect(Math.max(...sotto.vertici.map((v) => v[1]))).toBeCloseTo(d);
    // ogni spigolo è condiviso da due facce: il solido è chiuso
    expect(spigoli(sotto.facce).every((sp) => sp.facce.length === 2)).toBe(true);
  });

  it('tutti i solidi e i piani: le due parti stanno dalla loro parte e sono chiuse', () => {
    for (const id of Object.keys(SOLIDI_DISPONIBILI) as Parameters<typeof nomeSezione>[0][])
      for (const incl of [0, 20, 35, 63, 90])
        for (const pos of [0.15, 0.5, 0.85]) {
          const { n, d, sotto, sopra } = prova(id, incl, pos);
          expect(sotto.vertici.every((v) => prod(v, n) <= d + 1e-9)).toBe(true);
          expect(sopra.vertici.every((v) => prod(v, n) >= d - 1e-9)).toBe(true);
          for (const r of [sotto, sopra]) expect(spigoli(r.facce).every((sp) => sp.facce.length === 2)).toBe(true);
        }
  });

  it('la sezione è la faccia superiore della parte sotto ed è in vista', () => {
    const { sotto, n, d } = prova('cono', 35, 0.5);
    const taglio = sotto.facce[sotto.facce.length - 1];
    expect(taglio.every((k) => Math.abs(prod(sotto.vertici[k], n) - d) < 1e-9)).toBe(true);
    const linee = lineeVista(sotto.vertici, sotto.facce, [1, 1, 1]);
    const sulTaglio = linee.filter((l) => Math.abs(prod(l.a, n) - d) < 1e-9 && Math.abs(prod(l.b, n) - d) < 1e-9);
    expect(sulTaglio.length).toBeGreaterThan(10);
    expect(sulTaglio.every((l) => !l.nascosta)).toBe(true);
  });
});
