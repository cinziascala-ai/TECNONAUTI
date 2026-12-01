import { describe, expect, it } from 'vitest';
import { RIFERIMENTO, TRAGITTI, riuscita, viaggio, type Scelte } from '../src/attivita/mobilita/mezzi';

describe('mobilità sostenibile', () => {
  it('tutto in auto elettrica riduce la CO₂ ma non basta: manca il movimento', () => {
    const el = Object.fromEntries(TRAGITTI.map((t) => [t.id, 'autoElettrica'])) as Scelte;
    const r = riuscita(el);
    expect(r.co2).toBeLessThan(RIFERIMENTO.co2 * 0.3);
    expect(r.ok).toBe(false);
  });
  it('bici, treno e auto elettrica condivisa vincono la sfida', () => {
    expect(riuscita({ scuola: 'bici', lavoroMamma: 'treno', lavoroPapa: 'bici', spesa: 'piedi', gita: 'autoElettrica' }).ok).toBe(true);
    expect(riuscita({ scuola: 'bici', lavoroMamma: 'treno', lavoroPapa: 'bici', spesa: 'piedi', gita: 'treno' }).ok).toBe(true);
  });
  it('alcuni mezzi sono troppo lenti per i tragitti lunghi', () => {
    const mamma = TRAGITTI.find((t) => t.id === 'lavoroMamma')!;
    expect(viaggio(mamma, 'bici').minuti).toBeGreaterThan(mamma.maxMinuti);
    expect(viaggio(mamma, 'treno').minuti).toBeLessThanOrEqual(mamma.maxMinuti);
    expect(riuscita({ scuola: 'bici', lavoroMamma: 'bici', lavoroPapa: 'bici', spesa: 'piedi', gita: 'treno' }).troppoLenti).toContain('lavoroMamma');
  });
});
