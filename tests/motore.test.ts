import { describe, expect, it } from 'vitest';
import { DURATA, FASI, PMI, PMS, accensione, faseA, gasCilindro, geometria, valvole } from '../src/attivita/motore/ciclo';

describe('motore a combustione interna', () => {
  it('il pistone è in alto a 0° e in basso a 180°, e la biella ha sempre la stessa lunghezza', () => {
    expect(PMS).toBeLessThan(PMI);
    for (let a = 0; a < 360; a += 15) {
      const g = geometria(a);
      expect(g.cieloPistone).toBeGreaterThanOrEqual(PMS - 1e-9);
      expect(g.cieloPistone).toBeLessThanOrEqual(PMI + 1e-9);
      expect(Math.hypot(g.perno.x - g.spinotto.x, g.perno.y - g.spinotto.y)).toBeCloseTo(150);
    }
  });
  it('le fasi coprono tutto il ciclo, senza buchi: quattro tempi in due giri, due tempi in un giro', () => {
    for (const [m, fasi] of Object.entries(FASI)) {
      expect(fasi[0].da).toBe(0);
      expect(fasi[fasi.length - 1].a).toBe(DURATA[m as keyof typeof DURATA]);
      fasi.slice(1).forEach((f, i) => expect(f.da).toBe(fasi[i].a));
      expect(fasi.filter((f) => f.attiva)).toHaveLength(1);
    }
    expect(DURATA['quattro-tempi-benzina']).toBe(720);
    expect(DURATA['due-tempi']).toBe(360);
  });
  it('quattro tempi: valvola di aspirazione aperta in aspirazione, di scarico in scarico, chiuse negli altri', () => {
    expect(valvole('quattro-tempi-benzina', 90).aspirazione).toBeGreaterThan(0.9);
    expect(valvole('quattro-tempi-benzina', 630).scarico).toBeGreaterThan(0.9);
    for (const a of [270, 450]) expect(valvole('quattro-tempi-benzina', a)).toEqual({ aspirazione: 0, scarico: 0 });
  });
  it('la benzina si accende con la scintilla, il gasolio per compressione con lo spruzzo', () => {
    expect(accensione('quattro-tempi-benzina', 362).scintilla).toBe(true);
    expect(accensione('quattro-tempi-diesel', 362)).toEqual({ scintilla: false, spruzzo: true });
    expect(accensione('quattro-tempi-benzina', 90).scintilla).toBe(false);
    expect(gasCilindro('quattro-tempi-diesel', 90)).toBe('aria');
    expect(gasCilindro('quattro-tempi-benzina', 90)).toBe('miscela');
    expect(faseA('due-tempi', 400).id).toBe('espansione2');
  });
});
