import { describe, expect, it } from 'vitest';
import { DOMANDE, PRODOTTI, corretta, perPorzione } from '../src/attivita/etichetta/prodotti';
import { MISURE, giusta, suFoglioMm, valoreVero } from '../src/attivita/rilievo/aula';
import { SFIDE, larghezzaApparente, vista } from '../src/attivita/ruotato/viste';

describe("leggere l'etichetta", () => {
  it('le risposte giuste sono quelle attese', () => {
    const r = Object.fromEntries(DOMANDE.map((d) => [d.id, d]));
    expect(corretta(r.menoZuccheri, 'yogurt')).toBe(true);
    expect(corretta(r.porzione, 1)).toBe(true);
    expect(corretta(r.nocciole, ['crema', 'barretta'])).toBe(true);
    expect(corretta(r.nocciole, ['crema'])).toBe(false);
    expect(corretta(r.scadenza, 'yogurt')).toBe(true);
    expect(corretta(r.fibre, 'barretta')).toBe(true);
    expect(perPorzione(PRODOTTI[0], 480)).toBe(144);
  });
});

describe('il rilievo', () => {
  it('misure vere e tolleranza', () => {
    expect(MISURE.map((m) => valoreVero(m.id))).toEqual([640, 520, 90, 60, 160, 100]);
    expect(giusta('porta', 91)).toBe(true);
    expect(giusta('porta', 95)).toBe(false);
    expect(suFoglioMm(640)).toBe(128);
  });
});

describe('il solido ruotato', () => {
  it('ruotato, il prospetto del parallelepipedo si allarga come a·cos α + b·sin α', () => {
    const larghezza = (rot: number) => {
      const xs = vista('parallelepipedo', rot, 0, 'pv').flatMap((s) => [s.a[0], s.b[0]]);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(larghezza(0)).toBeCloseTo(2.4);
    expect(larghezza(30)).toBeCloseTo(larghezzaApparente(2.4, 1.4, 30));
  });
  it('le sfide sono diverse dal solido non ruotato', () => {
    for (const s of SFIDE) expect(s.rotazione + s.inclinazione).toBeGreaterThan(0);
  });
});
