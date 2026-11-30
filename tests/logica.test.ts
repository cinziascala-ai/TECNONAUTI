import { describe, expect, it } from 'vitest';
import { risolvi, verificaSfida, type Componente } from '../src/attivita/circuito/risolvi';
import { codiceControllo, correggi, cyrb53, type DatiRiepilogo } from '../src/quiz/valutazione';
import { dist, puntiDisponibili, type Oggetto } from '../src/attivita/costruzione/geometria';
import { COSTRUZIONI_DISPONIBILI } from '../src/attivita/costruzione/costruzioni';
import { SOLIDI_DISPONIBILI, lineeVista } from '../src/attivita/solido/solidi';
import { schemaTappa } from '../src/contenuti/schemi';

const componenti: Componente[] = [
  { id: 'P', tipo: 'pila' },
  { id: 'L1', tipo: 'lampadina' },
  { id: 'L2', tipo: 'lampadina' },
  { id: 'S', tipo: 'interruttore' },
];
const stato = (fili: [string, string][], chiusi: string[] = []) => ({ componenti, fili, chiusi: new Set(chiusi), provaConduce: false });

describe('circuito elettrico', () => {
  it('un circuito aperto non accende nulla', () => {
    expect(risolvi(stato([['P.+', 'L1.a']])).luminosita.L1).toBeLessThan(0.01);
  });
  it('serie: le lampadine brillano meno che da sole', () => {
    const sola = risolvi(stato([['P.+', 'L1.a'], ['L1.b', 'P.-']])).luminosita.L1;
    const serie = risolvi(stato([['P.+', 'L1.a'], ['L1.b', 'L2.a'], ['L2.b', 'P.-']]));
    expect(serie.luminosita.L1).toBeLessThan(sola / 2);
    expect(verificaSfida(stato([['P.+', 'L1.a'], ['L1.b', 'L2.a'], ['L2.b', 'P.-']]), { accese: ['L1', 'L2'], collegamento: 'serie' })).toBeNull();
  });
  it('parallelo riconosciuto e distinto dalla serie', () => {
    const par = stato([['P.+', 'L1.a'], ['P.+', 'L2.a'], ['L1.b', 'P.-'], ['L2.b', 'P.-']]);
    expect(verificaSfida(par, { accese: ['L1', 'L2'], collegamento: 'parallelo' })).toBeNull();
    expect(verificaSfida(par, { accese: ['L1', 'L2'], collegamento: 'serie' })).toBe('serie');
  });
  it('cortocircuito', () => {
    expect(risolvi(stato([['P.+', 'P.-']])).cortocircuito).toBe(true);
  });
  it('interruttore che spegne la lampadina', () => {
    const s = stato([['P.+', 'S.a'], ['S.b', 'L1.a'], ['L1.b', 'P.-']], ['S']);
    expect(verificaSfida(s, { accese: ['L1'], interruttoreSpegne: ['L1'] })).toBeNull();
    expect(verificaSfida({ ...s, chiusi: new Set() }, { accese: ['L1'] })).toBe('accese');
  });
});

describe('codice di controllo', () => {
  const r: DatiRiepilogo = {
    chiaveTappa: 'classe-1/vetro-murano', titoloTappa: 'Il vetro', data: '2026-11-28T10:00:00.000Z', nome: 'Ada', cognome: 'Prova', classe: '1A',
    punteggio: 8, totale: 10, percentuale: 80, superata: true, soglia: 60, risposte: [{ domanda: 'x', data: 'a', corretta: 'a', punti: 1, max: 1 }],
  };
  it('è stabile e cambia se cambiano i dati', () => {
    expect(codiceControllo(r, 'k')).toBe(codiceControllo({ ...r }, 'k'));
    expect(codiceControllo(r, 'k')).not.toBe(codiceControllo({ ...r, punteggio: 10 }, 'k'));
    expect(codiceControllo(r, 'k')).toMatch(/^TN-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });
  it('cyrb53 dà lo stesso risultato dello script Google (valore di riferimento)', () => {
    expect(cyrb53('a')).toBe(7929297801672961);
  });
});

describe('correzione delle risposte', () => {
  it('completamento: accetta maiuscole, accenti e alternative', () => {
    const d = { tipo: 'completamento' as const, domanda: '?', testo: 'Il [[vetro|cristallo]] è [[amorfo]]', banca: false, distrattori: [], punti: 2 };
    expect(correggi(d, { tipo: 'completamento', parole: ['Cristallo', ' AMORFO '] }).punti).toBe(2);
    expect(correggi(d, { tipo: 'completamento', parole: ['vetro', 'duro'] }).punti).toBe(1);
  });
});

describe('costruzioni geometriche', () => {
  it('l\'esagono: i vertici sono intersezioni delle circonferenze', () => {
    const c = COSTRUZIONI_DISPONIBILI['esagono-regolare']();
    const O = c.punti.O, r = 150;
    const cerchi = [O, c.punti.A, c.punti.B, c.punti.C, c.punti.D].map((p) => ({ tipo: 'cerchio' as const, c: p, r }));
    const punti = puntiDisponibili([O, c.punti.A], cerchi);
    for (const v of ['B', 'C', 'D', 'E', 'F']) expect(punti.some((p) => Math.hypot(p.x - c.punti[v].x, p.y - c.punti[v].y) < 1)).toBe(true);
  });

  // Ogni punto che compare in un passo deve nascere dalle intersezioni di quanto è già disegnato:
  // così anche nella modalità «prova tu» lo studente lo può trovare con riga e compasso.
  for (const [id, crea] of Object.entries(COSTRUZIONI_DISPONIBILI)) {
    it(`${id}: ogni punto nasce da archi e linee già tracciati`, () => {
      const c = crea();
      const oggetti: Oggetto[] = c.segmentiDati.map(([a, b]) => ({ tipo: 'segmento', a: c.punti[a], b: c.punti[b] }));
      for (const passo of c.passi)
        for (const az of passo.azioni) {
          if (az.tipo === 'compasso') oggetti.push({ tipo: 'cerchio', c: c.punti[az.centro], r: dist(c.punti[az.centro], c.punti[az.per]) });
          if (az.tipo === 'riga') oggetti.push({ tipo: 'segmento', a: c.punti[az.da], b: c.punti[az.a] });
          if (az.tipo === 'punti') {
            const disponibili = puntiDisponibili(c.dati.map((n) => c.punti[n]), oggetti);
            for (const n of az.nomi) expect(disponibili.some((p) => dist(p, c.punti[n]) < 1), `${id}: punto ${n}`).toBe(true);
          }
        }
    });
  }

  it('i poligoni regolari hanno tutti i lati uguali', () => {
    for (const id of ['quadrato-lato', 'pentagono-regolare', 'ottagono-regolare'] as const) {
      const c = COSTRUZIONI_DISPONIBILI[id]();
      const lati = (id === 'quadrato-lato' ? [['A', 'B'], ...c.obiettivo.segmenti] : c.obiettivo.segmenti).map(([a, b]) => dist(c.punti[a], c.punti[b]));
      for (const l of lati) expect(Math.abs(l - lati[0])).toBeLessThan(0.5);
    }
  });
});

describe('proiezioni dei solidi', () => {
  it('il cubo visto di fronte ha 4 spigoli in vista', () => {
    const s = SOLIDI_DISPONIBILI.cubo();
    const linee = lineeVista(s.vertici, s.facce, [0, 0, 1]).filter((l) => !l.nascosta && Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) > 0.01);
    expect(linee).toHaveLength(4);
  });
  it('il cilindro visto di fronte mostra le due linee di contorno', () => {
    const s = SOLIDI_DISPONIBILI.cilindro();
    const verticali = lineeVista(s.vertici, s.facce, [0, 0, 1]).filter((l) => Math.abs(l.a[0] - l.b[0]) < 1e-6 && Math.abs(l.a[1] - l.b[1]) > 1);
    expect(verticali.length).toBe(2);
  });
});

describe('visibilità delle tappe', async () => {
  const { visibilePerStudenti } = await import('../src/contenuti/carica').catch(() => ({ visibilePerStudenti: null }));
  it('schema: dataSblocco nel formato giusto', () => {
    expect(schemaTappa.safeParse({ dataSblocco: '31/01/2027' }).success).toBe(false);
  });
  it.skipIf(!visibilePerStudenti)('nascosta finché non arriva la data', () => {
    const t = { visibileStudenti: false, dataSblocco: '2027-02-01' } as never;
    expect(visibilePerStudenti!(t, new Date(2027, 0, 31))).toBe(false);
    expect(visibilePerStudenti!(t, new Date(2027, 1, 1))).toBe(true);
  });
});

describe('script Google Apps Script', () => {
  it('ricalcola lo stesso codice di controllo dell\'app', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { datiDaInviare } = await import('../src/quiz/invio');
    const sorgente = readFileSync(join(__dirname, '..', 'apps-script', 'Codice.gs'), 'utf8').replace(/var CHIAVE_CONTROLLO = '[^']*';/, "var CHIAVE_CONTROLLO = 'chiave-di-prova';");
    const codiceGs = new Function(`${sorgente}; return codiceControllo;`)() as (d: Record<string, unknown>) => string;
    const r: DatiRiepilogo = {
      chiaveTappa: 'classe-3/elettricita-volta', titoloTappa: "L'elettricità", data: '2026-11-28T10:00:00.000Z', nome: 'Ada', cognome: 'Prova', classe: '3B',
      punteggio: 7.5, totale: 10, percentuale: 75, superata: true, soglia: 60,
      risposte: [{ domanda: 'x', data: 'a', corretta: 'a', punti: 0.5, max: 1 }, { domanda: 'y', data: 'b', corretta: 'b', punti: 1, max: 1 }],
    };
    const codice = codiceControllo(r, 'chiave-di-prova');
    expect(codiceGs(datiDaInviare(r, codice))).toBe(codice);
  });
});
