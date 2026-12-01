import { describe, expect, it } from 'vitest';
import { lievita, sfidaLenta, sfidaVeloce, sfidaFresco, sfidaUht, trattaLatte, TEMPI } from '../src/attivita/alimenti/modelli';
import { annoDopo, ANNI, INIZIO, riuscita, type Anno, type Maglia } from '../src/attivita/pesca/mare';
import { SENTIERI, cime, isoipse, pendenza, profilo } from '../src/attivita/curve/terreno';

describe('lievitazione', () => {
  it('le due sfide si possono vincere e il caldo eccessivo uccide il lievito', () => {
    expect(sfidaVeloce(20, 32, 1)).toBe(true);
    expect(sfidaLenta(5, 24, 7.5)).toBe(true);
    expect(lievita(10, 50, 3).stato).toBe('morto');
    expect(lievita(30, 32, 2).stato).toBe('troppo');
    expect(lievita(0, 30, 12).stato).toBe('fermo');
  });
});

describe('trattamento del latte', () => {
  it('pastorizzazione e UHT classici superano le sfide, la sterilizzazione lunga no', () => {
    expect(sfidaFresco(72, 15)).toBe(true);
    expect(sfidaFresco(63, 1800)).toBe(true);
    expect(sfidaUht(140, 2)).toBe(true);
    expect(sfidaUht(121, 900)).toBe(false);
    expect(TEMPI).toContain(15);
    expect(trattaLatte(60, 1).sicuro).toBe(false);
  });
});

describe('pesca sostenibile', () => {
  const gioca = (quota: number, maglia: Maglia) => {
    const s: Anno[] = [{ anno: 0, pesce: INIZIO, pescato: 0, scarti: 0 }];
    for (let a = 1; a <= ANNI; a++) s.push({ anno: a, ...annoDopo(s[s.length - 1].pesce, quota, maglia) });
    return riuscita(s);
  };
  it('con la rete larga e la quota giusta si vince; pescando troppo o con la maglia stretta si crolla', () => {
    expect(gioca(12, 'larga').ok).toBe(true);
    expect(gioca(15, 'larga').crollato).toBe(true);
    expect(gioca(12, 'stretta').crollato).toBe(true);
    expect(gioca(5, 'larga').ok).toBe(false);
  });
});

describe('curve di livello', () => {
  it('ci sono due cime, le isoipse e il sentiero rosso è il più ripido', () => {
    const [a, b] = cime();
    expect(a.h).toBeGreaterThan(b.h);
    expect(isoipse().every((l) => l.segmenti.length > 0)).toBe(true);
    expect(pendenza(SENTIERI[0].punti)).toBeGreaterThan(2 * pendenza(SENTIERI[1].punti));
    const pr = profilo([0.1, 0.35], [1.4, 0.7]);
    expect(Math.max(...pr.map((p) => p.h))).toBeGreaterThan(600);
  });
});
