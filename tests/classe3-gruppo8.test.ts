import { describe, expect, it } from 'vitest';
import { APPARECCHI, INIZIALI, bolletta, sfidaEconomica, sfidaMeta, type Scelte } from '../src/attivita/bolletta/consumi';
import { BATTERIE, PANNELLI, simula, sfidaAutonomia, sfidaSenzaBatteria } from '../src/attivita/accumulo/giornata';
import { MESSAGGI, analizza, robusta } from '../src/attivita/rete/sicurezza';

describe('la bolletta di casa', () => {
  it('la casa di partenza non vince nessuna sfida', () => {
    const b = bolletta(INIZIALI);
    expect(sfidaMeta(b) || sfidaEconomica(b)).toBe(false);
  });
  it('per dimezzare serve la pompa di calore, per risparmiare spendendo poco servono i LED', () => {
    const tutto = Object.fromEntries(APPARECCHI.map((a) => [a.id, a.opzioni[a.opzioni.length - 1].id])) as Scelte;
    expect(sfidaMeta(bolletta(tutto))).toBe(true);
    expect(sfidaMeta(bolletta({ ...tutto, acquaCalda: 'boiler' }))).toBe(false);
    const abitudini = { ...INIZIALI, lavatrice: 'l30', lavastoviglie: 'eco', standby: 'ciabatta' };
    expect(sfidaEconomica(bolletta({ ...abitudini, luci: 'led' }))).toBe(true);
    expect(sfidaEconomica(bolletta(abitudini))).toBe(false);
  });
});

describe('il sole anche di sera', () => {
  it('il sole copre al massimo il 100% e la partenza non vince', () => {
    for (const p of PANNELLI) for (const b of BATTERIE) {
      const r = simula(p, b, 'sera');
      expect(r.autosufficienza).toBeGreaterThanOrEqual(0);
      expect(r.autosufficienza).toBeLessThanOrEqual(1.0001);
    }
    const partenza = simula(1.5, 0, 'sera');
    expect(sfidaAutonomia(partenza) || sfidaSenzaBatteria(partenza, 0)).toBe(false);
  });
  it('le soluzioni attese', () => {
    expect(sfidaAutonomia(simula(3, 5, 'sera'))).toBe(true);
    expect(sfidaSenzaBatteria(simula(4.5, 0, 'mezzogiorno'), 0)).toBe(true);
    // senza spostare la lavatrice, senza batteria non si arriva a metà
    for (const p of PANNELLI) expect(sfidaSenzaBatteria(simula(p, 0, 'sera'), 0)).toBe(false);
  });
});

describe('difenditi in rete', () => {
  it('le password deboli non bastano, quelle lunghe e varie sì', () => {
    for (const p of ['ciao2012', 'Password123!', 'qwerty', 'aaaaaaaaaaaa', 'juventus1234']) expect(robusta(analizza(p))).toBe(false);
    for (const p of ['Gatto!Viola7Blu', 'gatto viola salta forte', 'T7#kq9!Lm2$x']) expect(robusta(analizza(p))).toBe(true);
  });
  it('ci sono messaggi di entrambi i tipi', () => {
    expect(MESSAGGI.some((m) => m.giudizio === 'truffa')).toBe(true);
    expect(MESSAGGI.some((m) => m.giudizio === 'affidabile')).toBe(true);
  });
});
