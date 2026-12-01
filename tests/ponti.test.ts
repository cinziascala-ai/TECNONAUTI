import { describe, expect, it } from 'vitest';
import { LUCE, STRUTTURE, carichiNodi, frecciaTrave, momentoTrave, risolvi, riferimenti } from '../src/attivita/ponte/strutture';

const sforziPer = (id: keyof typeof STRUTTURE, ruolo: string, x = LUCE / 2, P = 4) => {
  const s = STRUTTURE[id]();
  const r = risolvi(s, x, P);
  return s.aste.map((a, i) => ({ a, n: r.sforzi[i] })).filter((q) => q.a.ruolo === ruolo).map((q) => q.n);
};

describe('banco dei ponti', () => {
  it('tutte le strutture sono stabili per ogni posizione del carico', () => {
    for (const id of Object.keys(STRUTTURE) as (keyof typeof STRUTTURE)[]) {
      const s = STRUTTURE[id]();
      for (let k = 0; k <= 12; k++) expect(() => risolvi(s, k, 4), id).not.toThrow();
      const rif = riferimenti(s);
      expect(rif.sforzo).toBeGreaterThan(0);
    }
  });
  it('equilibrio: le reazioni dei vincoli bilanciano i carichi', () => {
    // somma degli sforzi verticali sui nodi vincolati = carico totale
    for (const id of Object.keys(STRUTTURE) as (keyof typeof STRUTTURE)[]) {
      const s = STRUTTURE[id]();
      const r = risolvi(s, 4, 3);
      let reazione = 0;
      s.aste.forEach((a, i) => {
        for (const [n, altro] of [[a.a, a.b], [a.b, a.a]]) {
          if (!s.nodi[n].vincolo) continue;
          const A = s.nodi[n], B = s.nodi[altro];
          const L = Math.hypot(B.x - A.x, B.y - A.y);
          reazione -= (r.sforzi[i] * (B.y - A.y)) / L; // la reazione equilibra la forza dell'asta sul nodo
        }
      });
      // i carichi applicati direttamente sui nodi vincolati vanno subito nei vincoli
      for (const [n, f] of carichiNodi(s, 4, 3)) if (s.nodi[n].vincolo) reazione -= f;
      const totale = 3 + s.pesoProprio * s.impalcato.length + (s.pesiFissi ?? []).reduce((a, [, p]) => a + p, 0);
      expect(reazione, id).toBeCloseTo(totale, 6);
    }
  });
  it('travatura: corrente superiore compresso, inferiore teso', () => {
    expect(sforziPer('reticolare', 'corrente-superiore').every((n) => n < 0)).toBe(true);
    expect(sforziPer('reticolare', 'corrente-inferiore').every((n) => n > -1e-9)).toBe(true);
  });
  it('arco compresso, cavi, pendini e stralli tesi, torri compresse', () => {
    for (let x = 0; x <= 12; x += 1.5) {
      expect(sforziPer('arco', 'arco', x).every((n) => n < 0), `arco ${x}`).toBe(true);
      expect(sforziPer('sospeso', 'cavo', x).every((n) => n > 0), `cavo ${x}`).toBe(true);
      expect(sforziPer('sospeso', 'torre', x).every((n) => n < 0), `torre ${x}`).toBe(true);
      expect(sforziPer('strallato', 'torre', x).every((n) => n < 0), `torre s ${x}`).toBe(true);
      expect(sforziPer('sospeso', 'pendino', x).every((n) => n > 0), `pendino ${x}`).toBe(true);
      expect(sforziPer('strallato', 'strallo', x).every((n) => n > 0), `strallo ${x}`).toBe(true);
    }
  });
  it('trave: momento massimo sotto il carico e freccia nulla sugli appoggi', () => {
    expect(momentoTrave(6, 6, 4)).toBeGreaterThan(momentoTrave(3, 6, 4));
    expect(frecciaTrave(0, 5, 4)).toBeCloseTo(0);
    expect(frecciaTrave(LUCE, 5, 4)).toBeCloseTo(0);
    expect(frecciaTrave(6, 6, 4)).toBeGreaterThan(0);
  });
});
