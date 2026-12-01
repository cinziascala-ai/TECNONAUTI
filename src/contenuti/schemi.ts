// Schemi dei file dei contenuti (tappa.json, quiz.json, premi.json).
// Ogni campo ha un commento: è la "regola" che il file deve rispettare.
import { z } from 'zod';
import { creaCruciverba, creaCrucipuzzle, normalizzaParola } from '../attivita/parole/parole';
import { ACCESSORI, COSTRUZIONI, FIGURE, MATERIE, MOTORI_TERMICI, TIPI_CENTRALE, SIMBOLI_TIMBRO, SOLIDI, STANZE, STRUTTURE_PONTE, TAVOLE_QUOTATURA, TRASFORMAZIONI, VISTE_ASSONOMETRIA } from './elenchi';

const testo = z.string().trim().min(1, 'non può essere vuoto');
const percentuale = z.number().min(0, 'deve essere tra 0 e 100').max(100, 'deve essere tra 0 e 100');
const nomeFile = z
  .string()
  .regex(/^[^/\\]+\.[a-zA-Z0-9]+$/, 'deve essere il nome di un file, per esempio "sfondo.png"');

// ---------- Tappa ----------

const luogo = z
  .object({
    nome: testo, // es. "Murano"
    citta: testo.optional(), // es. "Venezia"
    paese: testo, // es. "Italia"
    lat: z.number().min(-90).max(90), // latitudine (Nord positiva)
    lon: z.number().min(-180).max(180), // longitudine (Est positiva)
    mappa: z.object({ x: percentuale, y: percentuale }).strict().optional(), // posizione manuale sulla mappa illustrata
  })
  .strict();

const epoca = z
  .object({
    etichetta: testo, // es. "Rinascimento, XV secolo"
    anno: z.number().int('deve essere un numero intero'), // anni a.C. con il segno meno: -300
  })
  .strict();

const guida = z
  .object({
    nome: testo,
    ruolo: testo.optional(),
    immagine: nomeFile.optional(), // es. "guida-volta.png" nella cartella immagini
    storico: z.boolean().default(true), // true = personaggio storico reale
    // aspetto del personaggio disegnato dall'app (se manca l'immagine)
    aspetto: z
      .object({
        pelle: testo.optional(),
        capelliForma: z.enum(['corti', 'ricci', 'lunghi', 'raccolti', 'caschetto', 'rasati']).optional(),
        capelliColore: testo.optional(),
        occhiali: z.enum(['nessuno', 'tondi', 'rettangolari']).optional(),
        taglio: z.enum(['pantaloni', 'veste']).optional(),
        barba: z.boolean().optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const battuta = z
  .object({
    chi: z.enum(['guida', 'avatar', 'narratore']),
    testo,
  })
  .strict();

const puntoEsplorazione = z
  .object({
    x: percentuale,
    y: percentuale,
    etichetta: testo,
    sezione: testo, // id del capitolo di teoria (titolo "##" scritto in minuscolo con i trattini)
  })
  .strict();

const baseAttivita = {
  ruolo: z.enum(['esperimento', 'gioco']),
  titolo: testo,
  consegna: testo,
};

const smista = z
  .object({
    tipo: z.literal('smista'),
    ...baseAttivita,
    categorie: z
      .array(
        z
          .object({
            id: testo,
            nome: testo,
            colore: testo.optional(),
            descrizione: testo.optional(),
          })
          .strict(),
      )
      .min(2),
    oggetti: z
      .array(
        z
          .object({
            nome: testo,
            categoria: testo,
            icona: testo.optional(),
            spiegazione: testo.optional(),
          })
          .strict(),
      )
      .min(2),
  })
  .strict();

function controllaSmista(a: z.infer<typeof smista>, ctx: z.RefinementCtx, base: (string | number)[]) {
  const ids = new Set(a.categorie.map((c) => c.id));
  a.oggetti.forEach((o, i) => {
    if (!ids.has(o.categoria))
      ctx.addIssue({
        code: 'custom',
        path: [...base, 'oggetti', i, 'categoria'],
        message: `la categoria "${o.categoria}" non esiste: usa uno di questi id: ${[...ids].join(', ')}`,
      });
  });
}

const memory = z
  .object({
    tipo: z.literal('memory'),
    ...baseAttivita,
    coppie: z.array(z.object({ a: testo, b: testo }).strict()).min(2).max(12),
  })
  .strict();

const laboratorio = z
  .object({
    tipo: z.literal('laboratorio-materiali'),
    ...baseAttivita,
    prove: z.array(z.enum(['galleggia', 'conduce', 'magnetico'])).min(1),
    materiali: z
      .array(
        z
          .object({
            id: testo,
            nome: testo,
            icona: testo.optional(),
            colore: testo.optional(),
            galleggia: z.boolean(),
            conduce: z.boolean(),
            magnetico: z.boolean(),
            spiegazione: testo.optional(),
          })
          .strict(),
      )
      .min(2),
  })
  .strict();

const componenteCircuito = z
  .object({
    id: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/, 'usa solo lettere e numeri, es. "L1"'),
    tipo: z.enum(['pila', 'lampadina', 'interruttore', 'prova']),
    etichetta: testo.optional(),
  })
  .strict();

const circuito = z
  .object({
    tipo: z.literal('circuito-elettrico'),
    ...baseAttivita,
    componenti: z.array(componenteCircuito).min(2),
    materialiProva: z.array(z.object({ nome: testo, conduce: z.boolean(), icona: testo.optional() }).strict()).optional(),
    sfide: z
      .array(
        z
          .object({
            testo,
            accese: z.array(testo), // lampadine che devono essere accese
            collegamento: z.enum(['serie', 'parallelo']).optional(),
            interruttoreSpegne: z.array(testo).optional(), // aprendo l'interruttore si spengono queste
            soluzione: z.array(z.tuple([testo, testo])).optional(), // fili, es. ["P.+", "L1.a"]
            spiegazione: testo.optional(),
          })
          .strict(),
      )
      .default([]),
  })
  .strict();

function controllaCircuito(a: z.infer<typeof circuito>, ctx: z.RefinementCtx, base: (string | number)[]) {
  const ids = a.componenti.map((c) => c.id);
  const doppi = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (doppi.length) ctx.addIssue({ code: 'custom', path: [...base, 'componenti'], message: `id ripetuto: ${doppi.join(', ')}` });
  if (a.componenti.filter((c) => c.tipo === 'pila').length !== 1)
    ctx.addIssue({ code: 'custom', path: [...base, 'componenti'], message: 'serve esattamente una pila' });
  const lampadine = new Set(a.componenti.filter((c) => c.tipo === 'lampadina').map((c) => c.id));
  const terminali = new Set(
    a.componenti.flatMap((c) => (c.tipo === 'pila' ? [`${c.id}.+`, `${c.id}.-`] : [`${c.id}.a`, `${c.id}.b`])),
  );
  a.sfide.forEach((s, i) => {
    [...s.accese, ...(s.interruttoreSpegne ?? [])].forEach((l) => {
      if (!lampadine.has(l))
        ctx.addIssue({ code: 'custom', path: [...base, 'sfide', i], message: `la lampadina "${l}" non è tra i componenti` });
    });
    s.soluzione?.forEach((filo, j) =>
      filo.forEach((t) => {
        if (!terminali.has(t))
          ctx.addIssue({
            code: 'custom',
            path: [...base, 'sfide', i, 'soluzione', j],
            message: `il terminale "${t}" non esiste (esempi validi: ${[...terminali].slice(0, 4).join(', ')})`,
          });
      }),
    );
  });
}

const costruzione = z
  .object({
    tipo: z.literal('costruzione-geometrica'),
    ...baseAttivita,
    costruzioni: z.array(z.enum(COSTRUZIONI)).min(1),
    provaTu: z.boolean().default(true),
  })
  .strict();

const solido = z
  .object({
    tipo: z.literal('solido-3d'),
    ...baseAttivita,
    solidi: z.array(z.enum(SOLIDI)).min(1),
    ribaltamento: z.boolean().default(true),
  })
  .strict();

const assonometria = z
  .object({
    tipo: z.literal('assonometria'),
    ...baseAttivita,
    solidi: z.array(z.enum(SOLIDI)).min(1),
    viste: z.array(z.enum(VISTE_ASSONOMETRIA)).min(1).default([...VISTE_ASSONOMETRIA]),
  })
  .strict();

const sviluppo = z
  .object({
    tipo: z.literal('sviluppo-solido'),
    ...baseAttivita,
    solidi: z.array(z.enum(SOLIDI)).min(1),
  })
  .strict();

const intero = (min: number, max: number) => z.number().int('deve essere un numero intero').min(min).max(max);

const simmetria = z
  .object({
    tipo: z.literal('simmetria'),
    ...baseAttivita,
    sfide: z
      .array(
        z
          .object({
            testo: testo.optional(),
            trasformazione: z.enum(TRASFORMAZIONI),
            colonne: intero(4, 16).default(10),
            righe: intero(4, 16).default(10),
            passo: intero(1, 8).optional(), // solo per la traslazione: larghezza del modulo
            celle: z.array(z.tuple([intero(0, 15), intero(0, 15)])).min(1), // [colonna, riga], contando da 0
            colore: testo.optional(),
          })
          .strict(),
      )
      .min(1),
    libera: z.boolean().default(true), // modalità «crea il tuo modulo»
  })
  .strict();

function controllaSimmetria(a: z.infer<typeof simmetria>, ctx: z.RefinementCtx, base: (string | number)[]) {
  a.sfide.forEach((s, i) => {
    if (s.trasformazione === 'rotazione' && s.colonne !== s.righe)
      ctx.addIssue({ code: 'custom', path: [...base, 'sfide', i], message: 'per la rotazione la griglia deve essere quadrata: "colonne" e "righe" uguali' });
    s.celle.forEach(([c, r], j) => {
      if (c >= s.colonne || r >= s.righe)
        ctx.addIssue({ code: 'custom', path: [...base, 'sfide', i, 'celle', j], message: `la cella [${c}, ${r}] è fuori dalla griglia (${s.colonne} colonne × ${s.righe} righe, contando da 0)` });
    });
  });
}

const scalaTesto = z.string().regex(/^\d+(\.\d+)?:\d+(\.\d+)?$/, 'scrivi la scala così: "1:20" (disegno:realtà)');

const scala = z
  .object({
    tipo: z.literal('scala'),
    ...baseAttivita,
    oggetti: z
      .array(z.object({ nome: testo, larghezza: z.number().positive(), profondita: z.number().positive(), icona: testo.optional() }).strict()) // misure reali in cm
      .min(1),
    scale: z.array(scalaTesto).min(1),
    sfide: z
      .array(
        z
          .object({
            testo,
            scala: scalaTesto,
            reale: z.number().positive().optional(), // misura reale in cm: si chiede quella sul disegno (mm)
            disegno: z.number().positive().optional(), // misura sul disegno in mm: si chiede quella reale (cm)
          })
          .strict()
          .refine((s) => (s.reale === undefined) !== (s.disegno === undefined), 'indica "reale" (in cm) oppure "disegno" (in mm), non tutti e due'),
      )
      .default([]),
  })
  .strict();

const sezioneSolido = z
  .object({
    tipo: z.literal('sezione-solido'),
    ...baseAttivita,
    solidi: z.array(z.enum(SOLIDI)).min(1),
  })
  .strict();

const pianta = z
  .object({
    tipo: z.literal('pianta'),
    ...baseAttivita,
    scale: z.array(z.enum(['1:50', '1:100', '1:200'])).min(1).default(['1:50', '1:100']),
    sfide: z
      .array(
        z
          .object({
            testo,
            stanza: z.enum(STANZE),
            misura: z.enum(['orizzontale', 'verticale', 'area']), // lato orizzontale o verticale (m) oppure area (m²)
          })
          .strict(),
      )
      .default([]),
  })
  .strict();

const prospettiva = z
  .object({
    tipo: z.literal('prospettiva'),
    ...baseAttivita,
    solidi: z.array(z.enum(SOLIDI)).min(1),
    tipi: z.array(z.enum(['centrale', 'accidentale'])).min(1).default(['centrale', 'accidentale']),
  })
  .strict();

const ponte = z
  .object({
    tipo: z.literal('ponte'),
    ...baseAttivita,
    strutture: z.array(z.enum(STRUTTURE_PONTE)).min(1).default([...STRUTTURE_PONTE]),
  })
  .strict();

const quotatura = z
  .object({
    tipo: z.literal('quotatura'),
    ...baseAttivita,
    tavole: z.array(z.enum(TAVOLE_QUOTATURA)).min(1).default([...TAVOLE_QUOTATURA]),
  })
  .strict();

const leva = z
  .object({
    tipo: z.literal('leva'),
    ...baseAttivita,
    carrucole: z.boolean().default(true),
  })
  .strict();

const stampa3d = z
  .object({
    tipo: z.literal('stampa-3d'),
    ...baseAttivita,
    griglia: z.number().int().min(4).max(8).default(6),
  })
  .strict();

const reazioneNucleare = z
  .object({
    tipo: z.literal('reazione-nucleare'),
    ...baseAttivita,
    reazione: z.enum(['fissione', 'fusione']),
  })
  .strict();

const motoreTermico = z
  .object({
    tipo: z.literal('motore-termico'),
    ...baseAttivita,
    motori: z.array(z.enum(MOTORI_TERMICI)).min(1).default([...MOTORI_TERMICI]),
  })
  .strict();

// ---------- Giochi di parole ----------

/** Parola per i giochi: dopo aver tolto spazi, accenti e apostrofi deve avere da 3 a 15 lettere. */
const parolaGioco = testo.refine((p) => normalizzaParola(p).length >= 3 && normalizzaParola(p).length <= 15, {
  message: 'la parola, senza spazi né apostrofi, deve avere da 3 a 15 lettere',
});
const voceDefinita = z.object({ parola: parolaGioco, definizione: testo }).strict();
const paroleDiverse = (v: { parola: string }[]) => new Set(v.map((x) => normalizzaParola(x.parola))).size === v.length;

const cruciverba = z
  .object({
    tipo: z.literal('cruciverba'),
    ...baseAttivita,
    parole: z.array(voceDefinita).min(4).max(14).refine(paroleDiverse, { message: 'ci sono parole ripetute' }),
  })
  .strict();

const collega = z
  .object({
    tipo: z.literal('collega'),
    ...baseAttivita,
    coppie: z.array(z.object({ sinistra: testo, destra: testo }).strict()).min(3).max(8),
  })
  .strict();

const crucipuzzle = z
  .object({
    tipo: z.literal('crucipuzzle'),
    ...baseAttivita,
    parole: z.array(z.object({ parola: parolaGioco, definizione: testo.optional() }).strict()).min(4).max(12).refine(paroleDiverse, { message: 'ci sono parole ripetute' }),
    diagonali: z.boolean().default(true),
    rovesciate: z.boolean().default(false),
  })
  .strict();

const indovina = z
  .object({
    tipo: z.literal('indovina'),
    ...baseAttivita,
    parole: z.array(voceDefinita).min(3).max(10),
    errori: z.number().int().min(3).max(10).default(6),
  })
  .strict();

const casaEnergia = z.object({ tipo: z.literal('casa-energia'), ...baseAttivita }).strict();
const visteSolido = z.object({ tipo: z.literal('viste-solido'), ...baseAttivita, sfide: z.boolean().default(true) }).strict();

const progettoDesign = z.object({ tipo: z.literal('progetto-design'), ...baseAttivita }).strict();

const foglioDisegno = z.object({ tipo: z.literal('foglio-disegno'), ...baseAttivita }).strict();

const etichetta = z.object({ tipo: z.literal('etichetta-alimentare'), ...baseAttivita }).strict();
const rilievo = z.object({ tipo: z.literal('rilievo'), ...baseAttivita }).strict();
const solidoRuotato = z
  .object({ tipo: z.literal('solido-ruotato'), ...baseAttivita, solidi: z.array(z.enum(SOLIDI)).min(1).default(['parallelepipedo', 'cubo', 'casetta', 'prisma-esagonale']) })
  .strict();

const centrale = z.object({ tipo: z.literal('centrale'), ...baseAttivita, centrale: z.enum(TIPI_CENTRALE) }).strict();
const coding = z.object({ tipo: z.literal('coding'), ...baseAttivita }).strict();
const iaClassificatore = z.object({ tipo: z.literal('ia-classificatore'), ...baseAttivita }).strict();

const lettering = z.object({ tipo: z.literal('lettering'), ...baseAttivita }).strict();
const tassellazione = z.object({ tipo: z.literal('tassellazione'), ...baseAttivita }).strict();

const lievitazione = z.object({ tipo: z.literal('lievitazione'), ...baseAttivita }).strict();
const trattamentoLatte = z.object({ tipo: z.literal('trattamento-latte'), ...baseAttivita }).strict();
const pescaSostenibile = z.object({ tipo: z.literal('pesca-sostenibile'), ...baseAttivita }).strict();
const curveLivello = z.object({ tipo: z.literal('curve-livello'), ...baseAttivita }).strict();

const mobilita = z.object({ tipo: z.literal('mobilita'), ...baseAttivita }).strict();

const colore = z.object({ tipo: z.literal('colore'), ...baseAttivita }).strict();
const concia = z.object({ tipo: z.literal('concia'), ...baseAttivita }).strict();
const materialiFuturo = z.object({ tipo: z.literal('materiali-futuro'), ...baseAttivita }).strict();

const frantoio = z.object({ tipo: z.literal('frantoio'), ...baseAttivita }).strict();
const pasti = z.object({ tipo: z.literal('pasti'), ...baseAttivita }).strict();
const ombre = z.object({ tipo: z.literal('ombre'), ...baseAttivita }).strict();

const bolletta = z.object({ tipo: z.literal('bolletta'), ...baseAttivita }).strict();
const accumulo = z.object({ tipo: z.literal('accumulo'), ...baseAttivita }).strict();
const sicurezzaRete = z.object({ tipo: z.literal('sicurezza-rete'), ...baseAttivita }).strict();

const unioneAttivita = z.discriminatedUnion('tipo', [smista, memory, laboratorio, circuito, costruzione, solido, assonometria, sviluppo, simmetria, scala, sezioneSolido, pianta, prospettiva, ponte, quotatura, leva, stampa3d, reazioneNucleare, motoreTermico, cruciverba, collega, crucipuzzle, indovina, casaEnergia, visteSolido, progettoDesign, foglioDisegno, etichetta, rilievo, solidoRuotato, centrale, coding, iaClassificatore, lettering, tassellazione, lievitazione, trattamentoLatte, pescaSostenibile, curveLivello, mobilita, colore, concia, materialiFuturo, frantoio, pasti, ombre, bolletta, accumulo, sicurezzaRete], {
  errorMap: (issue, ctx) =>
    issue.code === 'invalid_union_discriminator'
      ? { message: `"tipo" non valido. Tipi possibili: ${issue.options.join(', ')}` }
      : { message: ctx.defaultError },
});

/** Controlli in più per i giochi di parole: tutte le parole devono stare nello schema del cruciverba e nella griglia del crucipuzzle. */
export const schemaAttivita = unioneAttivita.superRefine((a, ctx) => {
  if (a.tipo === 'cruciverba') {
    const sc = creaCruciverba(a.parole.map((p) => p.parola));
    if (sc.escluse.length)
      ctx.addIssue({ code: 'custom', path: ['parole'], message: `queste parole non si incrociano con le altre nello schema: ${sc.escluse.map((i) => a.parole[i].parola).join(', ')}. Cambiale o aggiungine altre con lettere in comune` });
  }
  if (a.tipo === 'crucipuzzle') {
    const g = creaCrucipuzzle(a.parole.map((p) => p.parola), a.titolo, { diagonali: a.diagonali, rovesciate: a.rovesciate });
    if (g.escluse.length) ctx.addIssue({ code: 'custom', path: ['parole'], message: 'troppe parole o parole troppo lunghe per la griglia: togline qualcuna' });
  }
});

export const schemaTappa = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'usa solo lettere minuscole, numeri e trattini, es. "vetro-murano"'),
    titolo: testo,
    sottotitolo: testo.optional(),
    descrizione: testo, // una o due frasi per la scheda sulla mappa
    classe: z.union([z.literal(1), z.literal(2), z.literal(3)], {
      errorMap: () => ({ message: 'deve essere 1, 2 oppure 3 (senza virgolette)' }),
    }),
    area: z.enum(['teoria', 'disegno']),
    ordine: z.number().default(100),
    luogo,
    epoca,
    outfit: testo,
    guida: guida.optional(),
    visibileStudenti: z.boolean(),
    dataSblocco: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'scrivi la data così: "2027-01-31" (anno-mese-giorno)')
      .optional(),
    arrivo: z.object({ dialogo: z.array(battuta).min(1), audio: nomeFile.optional() }).strict(),
    esplorazione: z.array(puntoEsplorazione).default([]),
    attivita: z.array(schemaAttivita).default([]),
    curiosita: z.array(testo).default([]),
    ponti: z.array(z.object({ materia: z.enum(MATERIE), testo }).strict()).default([]),
    glossario: z.array(z.object({ it: testo, en: testo, definizione: testo.optional() }).strict()).default([]),
    timbro: z
      .object({ simbolo: z.enum(SIMBOLI_TIMBRO), colore: testo.optional() })
      .strict()
      .default({ simbolo: 'stella' }),
  })
  .strict()
  .superRefine((t, ctx) => {
    t.attivita.forEach((a, i) => {
      if (a.tipo === 'smista') controllaSmista(a, ctx, ['attivita', i]);
      if (a.tipo === 'circuito-elettrico') controllaCircuito(a, ctx, ['attivita', i]);
      if (a.tipo === 'simmetria') controllaSimmetria(a, ctx, ['attivita', i]);
    });
  });

export type Tappa = z.infer<typeof schemaTappa>;
export type Attivita = z.infer<typeof schemaAttivita>;
export type AttivitaDi<T extends Attivita['tipo']> = Extract<Attivita, { tipo: T }>;

// ---------- Quiz ----------

const baseDomanda = {
  id: testo.optional(),
  domanda: testo,
  immagine: nomeFile.optional(),
  punti: z.number().positive().default(1),
  spiegazione: testo.optional(),
};

const sceltaMultipla = z
  .object({
    tipo: z.literal('scelta-multipla'),
    ...baseDomanda,
    opzioni: z.array(testo).min(2).max(6),
    corretta: z.number().int().min(0, 'conta le opzioni da 0: la prima è 0, la seconda 1…'),
  })
  .strict();

const veroFalso = z.object({ tipo: z.literal('vero-falso'), ...baseDomanda, corretta: z.boolean() }).strict();

const abbinamento = z
  .object({
    tipo: z.literal('abbinamento'),
    ...baseDomanda,
    coppie: z.array(z.object({ sinistra: testo, destra: testo }).strict()).min(2).max(8),
  })
  .strict();

const ordinamento = z
  .object({ tipo: z.literal('ordinamento'), ...baseDomanda, elementi: z.array(testo).min(3).max(8) })
  .strict();

const completamento = z
  .object({
    tipo: z.literal('completamento'),
    ...baseDomanda,
    testo: testo.refine((t) => /\[\[[^\]]+\]\]/.test(t), 'metti almeno una parola da completare tra [[doppie parentesi]]'),
    banca: z.boolean().default(false), // true = mostra le parole tra cui scegliere
    distrattori: z.array(testo).default([]), // parole in più (sbagliate) nella banca
  })
  .strict();

const trascinaImmagine = z
  .object({
    tipo: z.literal('trascina-immagine'),
    ...baseDomanda,
    figura: z.enum(FIGURE).optional(),
    etichette: z.array(z.object({ testo, x: percentuale, y: percentuale }).strict()).min(2).max(8),
  })
  .strict();

export const schemaDomanda = z.discriminatedUnion(
  'tipo',
  [sceltaMultipla, veroFalso, abbinamento, ordinamento, completamento, trascinaImmagine],
  {
    errorMap: (issue, ctx) =>
      issue.code === 'invalid_union_discriminator'
        ? { message: `"tipo" mancante o non valido. Tipi possibili: ${issue.options.join(', ')}` }
        : { message: ctx.defaultError },
  },
);

export const schemaQuiz = z
  .object({
    titolo: testo.optional(),
    soglia: percentuale.default(60), // percentuale minima per superare la prova
    mescola: z.boolean().default(true),
    domande: z.array(schemaDomanda).min(1),
  })
  .strict()
  .superRefine((q, ctx) => {
    q.domande.forEach((d, i) => {
      if (d.tipo === 'scelta-multipla' && d.corretta >= d.opzioni.length)
        ctx.addIssue({
          code: 'custom',
          path: ['domande', i, 'corretta'],
          message: `il numero è troppo grande: ci sono ${d.opzioni.length} opzioni, contate da 0 (la prima è 0)`,
        });
      if (d.tipo === 'trascina-immagine' && !d.figura && !d.immagine)
        ctx.addIssue({
          code: 'custom',
          path: ['domande', i],
          message: 'indica "immagine" (un file) oppure "figura" (uno schema già pronto)',
        });
    });
  });

export type Quiz = z.infer<typeof schemaQuiz>;
export type Domanda = z.infer<typeof schemaDomanda>;
export type DomandaDi<T extends Domanda['tipo']> = Extract<Domanda, { tipo: T }>;

// ---------- Premi ----------

const condizione = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('tappeCompletate'), numero: z.number().int().min(1) }).strict(),
  z.object({ tipo: z.literal('tappa'), tappa: testo }).strict(),
  z.object({ tipo: z.literal('punteggioPieno') }).strict(),
  z.object({ tipo: z.literal('livello'), livello: z.number().int().min(1) }).strict(),
  z.object({ tipo: z.literal('area'), area: z.enum(['teoria', 'disegno']), numero: z.number().int().min(1) }).strict(),
  z.object({ tipo: z.literal('attivitaCompletate'), numero: z.number().int().min(1) }).strict(),
  z.object({ tipo: z.literal('sempre') }).strict(),
]);

export const schemaPremi = z
  .object({
    punti: z
      .object({
        arrivo: z.number().int().min(0),
        esplorazione: z.number().int().min(0),
        teoria: z.number().int().min(0),
        attivita: z.number().int().min(0),
        provaMassimo: z.number().int().min(0),
      })
      .strict(),
    livelli: z.array(z.object({ livello: z.number().int(), nome: testo, xp: z.number().int().min(0) }).strict()).min(1),
    medaglie: z
      .array(z.object({ id: testo, nome: testo, descrizione: testo, simbolo: z.enum(SIMBOLI_TIMBRO), condizione }).strict())
      .default([]),
    accessori: z
      .array(z.object({ id: z.enum(ACCESSORI), nome: testo, descrizione: testo, condizione }).strict())
      .default([]),
  })
  .strict();

export type Premi = z.infer<typeof schemaPremi>;
export type Condizione = z.infer<typeof condizione>;
