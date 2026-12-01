import { describe, expect, it } from 'vitest';
import { energiaGiorno, eolica, idro, rifiuti, termo } from '../src/attivita/centrale/fisica';
import { LIVELLI, esegui, type Comando } from '../src/attivita/coding/robot';
import { ALLENAMENTO, INIZIALE, SOGLIA, prova } from '../src/attivita/ia/modello';

describe('la centrale', () => {
  it('idroelettrica: con 20 m³/s e 600 m di salto si superano i 100 MW', () => {
    expect(idro(20, 600)).toBeGreaterThan(100);
    expect(idro(10, 200)).toBeLessThan(100);
  });
  it('eolica: ferma con poco o troppo vento; a 8 m/s servono almeno 8 pale grandi per 10 MW', () => {
    expect(eolica(2, 120)).toBe(0);
    expect(eolica(28, 120)).toBe(0);
    expect(eolica(8, 120) * 7).toBeLessThan(10);
    expect(eolica(8, 120) * 8).toBeGreaterThanOrEqual(10);
  });
  it('solare: in inverno verso sud servono almeno 8 pannelli per 8 kWh al giorno', () => {
    expect(energiaGiorno(20, 'inverno', 'sud')).toBeGreaterThanOrEqual(8);
    expect(energiaGiorno(4, 'inverno', 'sud')).toBeLessThan(8);
    expect(energiaGiorno(4, 'estate', 'sud')).toBeGreaterThan(energiaGiorno(4, 'inverno', 'sud'));
  });
  it('termoelettrica: il ciclo combinato emette meno CO₂ del carbone', () => {
    expect(termo(500, 'cicloCombinato').co2).toBeLessThan(termo(500, 'carbone').co2 / 2);
  });
  it('rifiuti: più differenziata vuol dire meno rifiuti da bruciare', () => {
    expect(rifiuti(0.65, true).tonnellate).toBeLessThan(rifiuti(0.4, true).tonnellate);
    expect(rifiuti(0.65, true).caseRiscaldate).toBeGreaterThan(0);
    expect(rifiuti(0.65, false).caseRiscaldate).toBe(0);
  });
});

describe('il coding', () => {
  const a: Comando = { tipo: 'avanti' };
  it('ogni livello ha una soluzione', () => {
    const soluzioni: Comando[][] = [
      [a, a, a, a, a],
      [a, a, a, { tipo: 'destra' }, a, a, a],
      [{ tipo: 'ripeti', volte: 6, corpo: [a] }],
      [{ tipo: 'ripeti', volte: 6, corpo: [a, { tipo: 'sinistra' }, a, { tipo: 'destra' }] }],
    ];
    LIVELLI.forEach((l, i) => expect(esegui(l, soluzioni[i]).esito, l.id).toBe('arrivato'));
  });
  it('contro il muro il robot si ferma; troppi blocchi non valgono', () => {
    expect(esegui(LIVELLI[1], [a, a, a, a]).esito).toBe('muro');
    expect(esegui(LIVELLI[2], [a, a, a, a, a, a]).esito).toBe('troppiBlocchi');
  });
});

describe("l'intelligenza artificiale", () => {
  it('senza mele verdi tra gli esempi sbaglia le mele verdi, con le mele verdi supera la soglia', () => {
    const iniziale = prova(ALLENAMENTO.filter((e) => INIZIALE.includes(e.id)));
    expect(iniziale.percentuale).toBeLessThan(SOGLIA);
    expect(iniziale.risposte.filter((r) => r.frutto.nome === 'mela verde').every((r) => r.risposta !== 'mela')).toBe(true);
    expect(prova(ALLENAMENTO).percentuale).toBeGreaterThanOrEqual(SOGLIA);
  });
});
