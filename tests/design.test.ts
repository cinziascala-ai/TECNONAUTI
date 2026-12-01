import { describe, expect, it } from 'vitest';
import { INCARICHI, PROGETTO_INIZIALE, SCELTE, verifica, type Progetto } from '../src/attivita/design/progetto';

/** Tutte le combinazioni possibili di scelte. */
function* combinazioni(i = 0, p: Progetto = {}): Generator<Progetto> {
  if (i === SCELTE.length) return yield { ...p };
  for (const o of SCELTE[i].opzioni) yield* combinazioni(i + 1, { ...p, [SCELTE[i].id]: o.id });
}

describe('progetta un oggetto', () => {
  it('ogni incarico si può soddisfare, ma il progetto di partenza non soddisfa nessuno', () => {
    for (const inc of INCARICHI) {
      expect(verifica(PROGETTO_INIZIALE, inc).ok, inc.id).toBe(false);
      let soluzioni = 0;
      for (const p of combinazioni()) if (verifica(p, inc).ok) soluzioni++;
      expect(soluzioni, inc.id).toBeGreaterThan(0);
    }
  });
  it('nessun progetto va bene per tutti e tre i clienti: bisogna scegliere', () => {
    for (const p of combinazioni()) expect(INCARICHI.every((inc) => verifica(p, inc).ok)).toBe(false);
  });
});
