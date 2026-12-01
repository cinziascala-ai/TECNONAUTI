import { describe, expect, it } from 'vitest';
import { SFIDE, applica, carrucola, genere, inEquilibrio, inclinazione, soluzione, vantaggio } from '../src/attivita/leva/fisica';
import { MODELLI, chiave, strati, staInPiedi, supporti } from '../src/attivita/stampa3d/modello';

describe('la leva', () => {
  it('ogni sfida ha una soluzione nel cursore e non parte già risolta', () => {
    for (const s of SFIDE) {
      const v = soluzione(s);
      expect(v, s.id).not.toBeNull();
      expect(inEquilibrio(s.iniziale), s.id).toBe(false);
      expect(inEquilibrio(applica(s.iniziale, s, v!))).toBe(true);
    }
    expect(soluzione(SFIDE[0])).toBe(40); // altalena: 30 × 4 = 40 × 3
    expect(soluzione(SFIDE[1])).toBe(15); // carriola: 60 × 2 = 15 × 8
  });
  it('riconosce i tre generi e il vantaggio', () => {
    expect(genere({ fulcro: 5, posR: 1, R: 1, posP: 8, P: 1 })).toBe(1);
    expect(genere({ fulcro: 0, posR: 2, R: 1, posP: 8, P: 1 })).toBe(2);
    expect(genere({ fulcro: 0, posR: 7, R: 1, posP: 1, P: 1 })).toBe(3);
    expect(vantaggio({ fulcro: 0, posR: 2, R: 1, posP: 8, P: 1 })).toBe('vantaggiosa');
    expect(vantaggio({ fulcro: 0, posR: 7, R: 1, posP: 1, P: 1 })).toBe('svantaggiosa');
  });
  it("in equilibrio l'asta è orizzontale, altrimenti scende il lato più pesante", () => {
    expect(inclinazione({ fulcro: 5, posR: 1, R: 30, posP: 8, P: 40 })).toBe(0);
    expect(inclinazione({ fulcro: 5, posR: 1, R: 30, posP: 8, P: 10 })).toBeLessThan(0); // scende la resistenza, a sinistra
    expect(inclinazione({ fulcro: 5, posR: 1, R: 30, posP: 8, P: 60 })).toBeGreaterThan(0);
  });
  it('carrucole: la forza si divide, la fune si allunga', () => {
    expect(carrucola('fissa', 40, 2)).toEqual({ P: 40, salita: 2 });
    expect(carrucola('mobile', 40, 2)).toEqual({ P: 20, salita: 1 });
    expect(carrucola('paranco', 40, 8)).toEqual({ P: 10, salita: 2 });
  });
});

describe('la stampante 3D', () => {
  it('i supporti servono solo sotto i cubetti a sbalzo', () => {
    const arco = new Set(MODELLI.arco.map(chiave));
    const s = supporti(arco);
    expect(s.size).toBe(6); // sotto i due cubetti centrali dell'architrave, tre strati ciascuno
    expect(supporti(new Set(MODELLI.casetta.map(chiave))).size).toBe(0);
  });
  it('gli strati vanno dal basso verso l\'alto e contengono tutto', () => {
    const m = new Set(MODELLI.scala.map(chiave));
    const ss = strati(m);
    expect(ss.length).toBe(5);
    expect(ss.flat().length).toBe(m.size);
    ss.forEach((strato, k) => strato.forEach((v) => expect(v.voxel[2]).toBe(k)));
  });
  it('i modelli pronti stanno in piedi, un cubetto sospeso no', () => {
    for (const v of Object.values(MODELLI)) expect(staInPiedi(new Set(v.map(chiave)))).toBe(true);
    expect(staInPiedi(new Set([chiave([0, 0, 0]), chiave([3, 3, 2])]))).toBe(false);
  });
});
