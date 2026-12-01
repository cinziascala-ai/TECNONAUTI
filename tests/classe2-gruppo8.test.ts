import { describe, expect, it } from 'vitest';
import { ATTESE, RACCOLTE, frangi, sfidaQualita, sfidaQuantita } from '../src/attivita/olio/olive';
import { GIORNATA_INIZIALE, MENU, PASTI, calorie, valuta } from '../src/attivita/pasti/menu';
import { PROVE, fineOmbra, giusta } from '../src/attivita/ombre/luce';

describe('al frantoio', () => {
  it('le due sfide si vincono con scelte diverse', () => {
    expect(sfidaQuantita(frangi('dicembre', 6, 27))).toBe(true);
    expect(sfidaQualita(frangi('ottobre', 6, 22))).toBe(true);
    // nessuna combinazione vince tutte e due le sfide insieme
    for (const r of RACCOLTE) for (const a of ATTESE) for (let t = 18; t <= 35; t++) {
      const x = frangi(r, a, t);
      expect(sfidaQuantita(x) && sfidaQualita(x)).toBe(false);
    }
  });
  it('aspettare tre giorni rovina l\'olio', () => {
    expect(frangi('dicembre', 72, 30).categoria).toBe('vergine');
    expect(frangi('ottobre', 6, 20).categoria).toBe('extravergine');
  });
  it('la situazione iniziale non vince nessuna sfida', () => {
    const x = frangi('novembre', 72, 32);
    expect(sfidaQuantita(x) || sfidaQualita(x)).toBe(false);
  });
});

describe('la giornata a tavola', () => {
  it('le calorie dei piatti sono coerenti con i nutrienti', () => {
    for (const p of PASTI) for (const x of MENU[p]) expect(calorie(x)).toBeLessThan(1200);
  });
  it('la giornata iniziale non va bene, una giornata equilibrata sì', () => {
    expect(valuta(GIORNATA_INIZIALE).ok).toBe(false);
    expect(valuta({ colazione: 'lattePane', spuntino: 'frutto', pranzo: 'pastaFagioli', merenda: 'panino', cena: 'pesce' }).ok).toBe(true);
  });
  it('saltare la colazione non va bene', () => {
    expect(valuta({ colazione: 'niente', spuntino: 'panino', pranzo: 'pastaFagioli', merenda: 'frutto', cena: 'pesce' }).criteri.colazione).toBe(false);
  });
});

describe('dove cade l\'ombra', () => {
  it('le fini delle ombre attese', () => {
    expect(PROVE.map(fineOmbra)).toEqual([4, 6, 5, 8, 5]);
  });
  it('tutte le ombre stanno nel righello e si accetta un piccolo errore', () => {
    for (const p of PROVE) {
      const x = fineOmbra(p);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThanOrEqual(10);
      expect(giusta(p, x + 0.2)).toBe(true);
      expect(giusta(p, x + 0.6)).toBe(false);
    }
  });
});
