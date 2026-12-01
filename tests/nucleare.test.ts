import { describe, expect, it } from 'vitest';
import { casuale, creaFissione, creaFusione, passoFissione, passoFusione, probabilitaFusione, spara, type ParametriFissione } from '../src/attivita/nucleare/simulazioni';

/** Fissioni medie su più prove, dopo 6 secondi da un solo neutrone. */
function fissioni(p: ParametriFissione, prove = 12) {
  let tot = 0;
  for (let seme = 1; seme <= prove; seme++) {
    const rng = casuale(seme);
    const s = creaFissione(rng, p.arricchimento);
    for (let k = 0; k < 3; k++) spara(s, rng);
    for (let t = 0; t < 6; t += 1 / 60) passoFissione(s, p, 1 / 60, rng);
    tot += s.fissioni;
  }
  return tot / prove;
}

describe('fissione', () => {
  it('con il moderatore e tanto uranio-235 parte la reazione a catena', () => {
    expect(fissioni({ arricchimento: 0.9, moderatore: true, barre: 0 })).toBeGreaterThan(15);
  });
  it('senza moderatore i neutroni veloci provocano poche fissioni', () => {
    expect(fissioni({ arricchimento: 0.9, moderatore: false, barre: 0 })).toBeLessThan(fissioni({ arricchimento: 0.9, moderatore: true, barre: 0 }) / 3);
  });
  it('le barre di controllo abbassate frenano la reazione', () => {
    expect(fissioni({ arricchimento: 0.9, moderatore: true, barre: 1 })).toBeLessThan(fissioni({ arricchimento: 0.9, moderatore: true, barre: 0 }) / 2);
  });
  it('con poco uranio-235 la reazione non si sostiene', () => {
    expect(fissioni({ arricchimento: 0.15, moderatore: true, barre: 0 })).toBeLessThan(fissioni({ arricchimento: 0.9, moderatore: true, barre: 0 }) / 2);
  });
});

describe('fusione', () => {
  const prova = (riscaldamento: number, confinamento: boolean) => {
    const rng = casuale(7);
    const s = creaFusione(rng);
    for (let t = 0; t < 8; t += 1 / 60) passoFusione(s, { riscaldamento, confinamento }, 1 / 60, rng);
    return s;
  };
  it('la probabilità di fusione cresce con la temperatura', () => {
    expect(probabilitaFusione(20)).toBeLessThan(0.01);
    expect(probabilitaFusione(150)).toBeGreaterThan(0.6);
  });
  it('a 150 milioni di gradi con il confinamento ci sono molte fusioni, a 20 quasi nessuna', () => {
    expect(prova(150, true).fusioni).toBeGreaterThan(5);
    expect(prova(20, true).fusioni).toBeLessThanOrEqual(1);
  });
  it('senza confinamento il plasma tocca le pareti, si raffredda e non fonde', () => {
    const s = prova(150, false);
    expect(s.temperatura).toBeLessThan(10);
    expect(s.urtiParete).toBeGreaterThan(0);
    expect(s.fusioni).toBeLessThan(prova(150, true).fusioni);
  });
  it('il combustibile resta di 44 nuclei, metà deuterio e metà trizio', () => {
    const s = prova(150, true);
    const d = s.particelle.filter((q) => q.tipo === 'D').length, t = s.particelle.filter((q) => q.tipo === 'T').length;
    expect(d + t).toBe(44);
    expect(Math.abs(d - t)).toBeLessThanOrEqual(1);
  });
});
