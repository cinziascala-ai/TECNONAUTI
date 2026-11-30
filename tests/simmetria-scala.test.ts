import { describe, expect, it } from 'vitest';
import { confronta, figuraCompleta, immagini } from '../src/attivita/simmetria/regole';
import { leggiNumero, leggiScala, realeCm, rispostaGiusta, suDisegnoMm, tipoScala } from '../src/attivita/scala/scala';

describe('simmetria su griglia', () => {
  const g = { colonne: 10, righe: 10 };
  it('asse verticale: la cella [1,2] ha il gemello in [8,2]', () => {
    expect(immagini({ ...g, trasformazione: 'assiale-verticale' }, [1, 2])).toEqual([[8, 2]]);
  });
  it('simmetria centrale: [0,0] va in [9,9]', () => {
    expect(immagini({ ...g, trasformazione: 'centrale' }, [0, 0])).toEqual([[9, 9]]);
  });
  it('rotazione: quattro celle diverse per una cella fuori dal centro', () => {
    expect(figuraCompleta({ ...g, trasformazione: 'rotazione' }, [[1, 0]]).size).toBe(4);
  });
  it('rotazione: applicata due volte dà la simmetria centrale', () => {
    const r = immagini({ ...g, trasformazione: 'rotazione' }, [2, 3]);
    expect(r).toContainEqual([7, 6]);
  });
  it('traslazione: il modulo si ripete ogni "passo" colonne', () => {
    expect(immagini({ colonne: 12, righe: 4, passo: 4, trasformazione: 'traslazione' }, [1, 1])).toEqual([[5, 1], [9, 1]]);
  });
  it('confronto: conta i quadretti mancanti e quelli in più', () => {
    const ob = new Set(['0,0', '9,0']);
    expect(confronta(ob, new Set(['0,0', '5,5']))).toEqual({ mancano: 1, troppi: 1 });
  });
});

describe('scale di rappresentazione', () => {
  it('1:20: un tavolo lungo 160 cm sul disegno misura 80 mm', () => {
    expect(suDisegnoMm(160, leggiScala('1:20'))).toBeCloseTo(80);
  });
  it('1:50: 36 mm sul disegno sono 180 cm reali', () => {
    expect(realeCm(36, leggiScala('1:50'))).toBeCloseTo(180);
  });
  it('2:1 è una scala di ingrandimento, 1:1 al vero', () => {
    expect(tipoScala(leggiScala('2:1'))).toBe('ingrandimento');
    expect(tipoScala(leggiScala('1:1'))).toBe('vero');
    expect(tipoScala(leggiScala('1:100'))).toBe('riduzione');
  });
  it('numeri con la virgola e tolleranza di mezzo millimetro', () => {
    expect(leggiNumero('12,5')).toBe(12.5);
    expect(leggiNumero('')).toBeNull();
    expect(rispostaGiusta('disegno', 80.4, 80, leggiScala('1:20'))).toBe(true);
    expect(rispostaGiusta('disegno', 81, 80, leggiScala('1:20'))).toBe(false);
    expect(rispostaGiusta('reale', 181, 180, leggiScala('1:50'))).toBe(true); // 1 cm reale = 0,2 mm sul disegno
  });
});
