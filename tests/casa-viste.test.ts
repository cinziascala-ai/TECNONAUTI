import { describe, expect, it } from 'vitest';
import { bilancio, type Casa, type Intervento } from '../src/attivita/casa/energia';
import { SFIDE, linee, stesseViste, vuota } from '../src/attivita/viste/proiezioni';

const casa = (interventi: Intervento[], impianto: Casa['impianto'] = 'caldaia'): Casa => ({ interventi: new Set(interventi), impianto });

describe('la casa ecologica', () => {
  it('la casa di partenza è in classe G', () => {
    expect(bilancio(casa([])).classe).toBe('G');
  });
  it('ogni intervento abbassa i consumi', () => {
    const base = bilancio(casa([])).primaria;
    for (const i of ['cappotto', 'tetto', 'finestre', 'valvole', 'solareTermico'] as Intervento[]) expect(bilancio(casa([i])).primaria).toBeLessThan(base);
    expect(bilancio(casa([], 'condensazione')).primaria).toBeLessThan(base);
    expect(bilancio(casa([], 'pompa')).primaria).toBeLessThan(base);
  });
  it('con isolamento, pompa di calore e rinnovabili si arriva in classe A', () => {
    const b = bilancio(casa(['cappotto', 'tetto', 'finestre', 'valvole', 'solareTermico', 'fotovoltaico', 'led'], 'pompa'));
    expect(b.classe.startsWith('A')).toBe(true);
    expect(b.bolletta).toBeLessThan(bilancio(casa([])).bolletta / 3);
  });
  it('solo la caldaia nuova non basta per la classe B', () => {
    expect(['A4', 'A3', 'A2', 'A1', 'B']).not.toContain(bilancio(casa([], 'condensazione')).classe);
  });
});

describe('le viste di un solido a blocchetti', () => {
  it('un cubetto: quattro lati in vista in ogni proiezione, niente nascosto', () => {
    const h = vuota();
    h[1][1] = 1;
    for (const v of ['pv', 'pl', 'po'] as const) {
      const s = linee(h, v);
      expect(s.filter((x) => !x.nascosto)).toHaveLength(4);
      expect(s.filter((x) => x.nascosto)).toHaveLength(0);
    }
  });
  it('un muro alto davanti nasconde il gradino dietro: nel prospetto ci sono linee tratteggiate', () => {
    const h = SFIDE.find((s) => s.id === 'nascosto')!.altezze;
    expect(linee(h, 'pv').some((s) => s.nascosto)).toBe(true);
    expect(linee(h, 'pl').some((s) => s.nascosto)).toBe(false);
  });
  it('le sfide sono tutte diverse e un solido ha le stesse viste di sé stesso', () => {
    for (const a of SFIDE) {
      expect(stesseViste(a.altezze, a.altezze)).toBe(true);
      for (const b of SFIDE) if (a !== b) expect(stesseViste(a.altezze, b.altezze)).toBe(false);
    }
  });
});
