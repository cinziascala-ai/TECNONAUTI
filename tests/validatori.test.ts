import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { controllaCoerenza, leggiJson, validaPremi, validaQuiz, validaTappa, validaTeoria } from '../src/contenuti/valida';
import { analizzaMappa, analizzaTeoria, estraiStudio } from '../src/contenuti/teoria';

const TAPPA_MINIMA = `{
  // commento ammesso
  "id": "prova",
  "titolo": "Prova",
  "descrizione": "Una tappa di prova.",
  "classe": 1,
  "area": "teoria",
  "luogo": { "nome": "Roma", "paese": "Italia", "lat": 41.9, "lon": 12.5 },
  "epoca": { "etichetta": "Oggi", "anno": 2026 },
  "outfit": "rinascimento",
  "visibileStudenti": true,
  "arrivo": { "dialogo": [{ "chi": "narratore", "testo": "Ciao" }] },
}`;

describe('tappa.json', () => {
  it('accetta una tappa minima con commenti e virgola finale', () => {
    const r = validaTappa(TAPPA_MINIMA, 'content/classe-1/prova/tappa.json', 'classe-1/prova');
    expect(r.errori.filter((e) => e.gravita === 'errore')).toEqual([]);
    expect(r.dati?.titolo).toBe('Prova');
    expect(r.dati?.attivita).toEqual([]);
  });

  it('segnala un campo obbligatorio mancante con la riga giusta', () => {
    const testo = TAPPA_MINIMA.replace('  "titolo": "Prova",\n', '');
    const r = validaTappa(testo, 'f.json');
    expect(r.dati).toBeUndefined();
    expect(r.errori[0].messaggio).toContain('manca il campo obbligatorio "titolo"');
    expect(r.errori[0].riga).toBe(1);
  });

  it('indica la riga di un valore sbagliato', () => {
    const testo = TAPPA_MINIMA.replace('"area": "teoria"', '"area": "storia"');
    const r = validaTappa(testo, 'f.json');
    expect(r.errori[0].riga).toBe(7);
    expect(r.errori[0].messaggio).toContain('teoria, disegno');
  });

  it('segnala un campo scritto male', () => {
    const testo = TAPPA_MINIMA.replace('"titolo"', '"titlo"');
    const r = validaTappa(testo, 'f.json');
    expect(r.errori.some((e) => e.messaggio.includes('campo sconosciuto "titlo"') && e.riga === 4)).toBe(true);
  });

  it('segnala le virgolette curve copiate da Word', () => {
    const testo = TAPPA_MINIMA.replace('"Prova",', '“Prova”,');
    const r = validaTappa(testo, 'f.json');
    expect(r.errori[0].riga).toBe(4);
    expect(r.errori[0].messaggio).toContain('virgolette dritte');
  });

  it('segnala una virgola mancante', () => {
    const testo = TAPPA_MINIMA.replace('"Prova",\n  "descrizione"', '"Prova"\n  "descrizione"');
    const r = leggiJson(testo, 'f.json');
    expect(r.errori[0].messaggio).toContain('virgola');
    expect(r.errori[0].riga).toBe(5);
  });

  it('controlla che id e classe corrispondano alla cartella', () => {
    const r = validaTappa(TAPPA_MINIMA, 'f.json', 'classe-2/altro');
    expect(r.errori.map((e) => e.messaggio).join(' ')).toContain('"altro"');
    expect(r.errori.map((e) => e.messaggio).join(' ')).toContain('classe-2');
  });

  it('avvisa (senza bloccare) se l\'outfit non esiste', () => {
    const r = validaTappa(TAPPA_MINIMA.replace('rinascimento', 'astronauta'), 'f.json', 'classe-1/prova');
    expect(r.dati).toBeDefined();
    expect(r.errori[0].gravita).toBe('avviso');
  });

  it('controlla le categorie del gioco Smista', () => {
    const testo = TAPPA_MINIMA.replace(
      '"visibileStudenti": true,',
      `"visibileStudenti": true,
  "attivita": [{ "tipo": "smista", "ruolo": "gioco", "titolo": "S", "consegna": "C",
    "categorie": [{ "id": "vetro", "nome": "Vetro" }, { "id": "carta", "nome": "Carta" }],
    "oggetti": [{ "nome": "Bottiglia", "categoria": "vetro" }, { "nome": "Tazza", "categoria": "ceramica" }] }],`,
    );
    const r = validaTappa(testo, 'f.json');
    expect(r.errori[0].messaggio).toContain('"ceramica" non esiste');
    expect(r.errori[0].messaggio).toContain('attivita n.1 › oggetti n.2 › categoria');
  });

  it('segnala un tipo di attività sconosciuto', () => {
    const testo = TAPPA_MINIMA.replace('"visibileStudenti": true,', '"visibileStudenti": true, "attivita": [{ "tipo": "volo", "ruolo": "gioco" }],');
    const r = validaTappa(testo, 'f.json');
    expect(r.errori[0].messaggio).toContain('Tipi possibili');
  });

  it('controlla i terminali del circuito', () => {
    const testo = TAPPA_MINIMA.replace(
      '"visibileStudenti": true,',
      `"visibileStudenti": true, "attivita": [{ "tipo": "circuito-elettrico", "ruolo": "esperimento", "titolo": "C", "consegna": "C",
      "componenti": [{ "id": "P", "tipo": "pila" }, { "id": "L1", "tipo": "lampadina" }],
      "sfide": [{ "testo": "Accendi", "accese": ["L1"], "soluzione": [["P.+", "L1.c"]] }] }],`,
    );
    const r = validaTappa(testo, 'f.json');
    expect(r.errori[0].messaggio).toContain('"L1.c" non esiste');
  });
});

describe('quiz.json', () => {
  const quiz = (domanda: string) => `{ "domande": [ ${domanda} ] }`;
  it('accetta tutti i tipi di domanda', () => {
    const r = validaQuiz(
      `{ "soglia": 70, "domande": [
        { "tipo": "scelta-multipla", "domanda": "?", "opzioni": ["a", "b"], "corretta": 1 },
        { "tipo": "vero-falso", "domanda": "?", "corretta": false },
        { "tipo": "abbinamento", "domanda": "?", "coppie": [{ "sinistra": "a", "destra": "b" }, { "sinistra": "c", "destra": "d" }] },
        { "tipo": "ordinamento", "domanda": "?", "elementi": ["1", "2", "3"] },
        { "tipo": "completamento", "domanda": "?", "testo": "Il [[vetro]] è duro" },
        { "tipo": "trascina-immagine", "domanda": "?", "figura": "triedro", "etichette": [{ "testo": "PV", "x": 10, "y": 10 }, { "testo": "PO", "x": 20, "y": 20 }] }
      ] }`,
      'quiz.json',
    );
    expect(r.errori).toEqual([]);
    expect(r.dati?.domande).toHaveLength(6);
  });

  it('segnala la risposta corretta fuori dalle opzioni', () => {
    const r = validaQuiz(quiz('{ "tipo": "scelta-multipla", "domanda": "?", "opzioni": ["a", "b"], "corretta": 2 }'), 'quiz.json');
    expect(r.errori[0].messaggio).toContain('contate da 0');
  });

  it('segnala il completamento senza parole tra [[ ]]', () => {
    const r = validaQuiz(quiz('{ "tipo": "completamento", "domanda": "?", "testo": "niente" }'), 'quiz.json');
    expect(r.errori[0].messaggio).toContain('[[doppie parentesi]]');
  });

  it('segnala un tipo di domanda sconosciuto', () => {
    const r = validaQuiz(quiz('{ "tipo": "indovinello", "domanda": "?" }'), 'quiz.json');
    expect(r.errori[0].messaggio).toContain('Tipi possibili');
  });

  it('chiede figura o immagine nel trascina sull\'immagine', () => {
    const r = validaQuiz(quiz('{ "tipo": "trascina-immagine", "domanda": "?", "etichette": [{ "testo": "a", "x": 1, "y": 1 }, { "testo": "b", "x": 2, "y": 2 }] }'), 'quiz.json');
    expect(r.errori[0].messaggio).toContain('figura');
  });
});

describe('teoria.md', () => {
  const md = `# Il vetro

Introduzione.

## Le materie prime

Testo normale.

:::chiave
Il vetro si fa con la sabbia.
:::

:::definizione Vetro
Materiale amorfo.
:::

:::ponte storia
La Serenissima.
:::

## Mappa

:::mappa
- Vetro
  - Materie prime
    - Sabbia
  - Lavorazioni
:::
`;
  it('divide in capitoli e riconosce i blocchi', () => {
    const { teoria, errori } = analizzaTeoria(md);
    expect(errori).toEqual([]);
    expect(teoria.titolo).toBe('Il vetro');
    expect(teoria.sezioni.map((s) => s.id)).toEqual(['introduzione', 'le-materie-prime', 'mappa']);
    const blocchi = teoria.sezioni[1].segmenti.map((s) => s.tipo);
    expect(blocchi).toEqual(['md', 'chiave', 'definizione', 'ponte']);
    expect(teoria.sezioni[1].segmenti[3].materia).toBe('storia');
  });

  it('estrae la versione studio', () => {
    const studio = estraiStudio(analizzaTeoria(md).teoria);
    expect(studio.chiavi).toHaveLength(1);
    expect(studio.definizioni[0].argomento).toBe('Vetro');
    expect(studio.mappe[0].figli.map((f) => f.testo)).toEqual(['Materie prime', 'Lavorazioni']);
  });

  it('segnala un blocco non chiuso con la riga di apertura', () => {
    const { errori } = analizzaTeoria('Testo\n\n:::chiave\nNon chiuso\n');
    expect(errori[0].riga).toBe(3);
    expect(errori[0].messaggio).toContain('non è chiuso');
  });

  it('segnala un blocco sconosciuto', () => {
    const r = validaTeoria('ciao\n:::boh\nx\n:::\n', 'teoria.md');
    expect(r.errori[0].riga).toBe(2);
    expect(r.errori[0].file).toBe('teoria.md');
  });

  it('avvisa per una materia non riconosciuta', () => {
    const { errori } = analizzaTeoria(':::ponte cucina\nx\n:::');
    expect(errori[0].gravita).toBe('avviso');
  });

  it('segnala una mappa con più argomenti principali', () => {
    expect(analizzaMappa('- A\n- B').errore).toContain('un solo argomento');
  });

  it('controlla che i punti da esplorare puntino a capitoli esistenti', () => {
    const tappa = validaTappa(
      TAPPA_MINIMA.replace('"visibileStudenti": true,', '"visibileStudenti": true, "esplorazione": [{ "x": 1, "y": 1, "etichetta": "Forno", "sezione": "il-forno" }],'),
      'f.json',
    ).dati!;
    const errori = controllaCoerenza(tappa, analizzaTeoria(md).teoria, 'f.json');
    expect(errori[0].messaggio).toContain('"il-forno"');
  });
});

describe('contenuti reali del progetto', () => {
  const radice = join(__dirname, '..', 'content');
  const premi = join(radice, 'premi.json');
  it('premi.json è valido', () => {
    if (!existsSync(premi)) return;
    expect(validaPremi(readFileSync(premi, 'utf8'), 'content/premi.json').errori).toEqual([]);
  });
  const tappe = existsSync(radice)
    ? readdirSync(radice)
        .filter((c) => c.startsWith('classe-'))
        .flatMap((c) => readdirSync(join(radice, c)).map((t) => `${c}/${t}`))
    : [];
  for (const chiave of tappe) {
    it(`${chiave} è senza errori`, () => {
      const cartella = join(radice, chiave);
      const t = validaTappa(readFileSync(join(cartella, 'tappa.json'), 'utf8'), `${chiave}/tappa.json`, chiave);
      expect(t.errori).toEqual([]);
      const teo = validaTeoria(readFileSync(join(cartella, 'teoria.md'), 'utf8'), `${chiave}/teoria.md`);
      expect(teo.errori).toEqual([]);
      expect(controllaCoerenza(t.dati!, teo.dati!, chiave)).toEqual([]);
      expect(validaQuiz(readFileSync(join(cartella, 'quiz.json'), 'utf8'), `${chiave}/quiz.json`).errori).toEqual([]);
    });
  }
  it('la tappa modello è valida', () => {
    const cartella = join(radice, '_modello');
    if (!existsSync(cartella)) return;
    const t = validaTappa(readFileSync(join(cartella, 'tappa.json'), 'utf8'), '_modello/tappa.json');
    expect(t.errori.filter((e) => e.gravita === 'errore')).toEqual([]);
    expect(validaTeoria(readFileSync(join(cartella, 'teoria.md'), 'utf8'), 'x').errori).toEqual([]);
    expect(validaQuiz(readFileSync(join(cartella, 'quiz.json'), 'utf8'), 'x').errori).toEqual([]);
  });
});
