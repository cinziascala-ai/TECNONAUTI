// Validazione dei file dei contenuti con messaggi chiari in italiano.
// Queste funzioni non dipendono da Vite: le usano l'app, i test e lo script "npm run controlla".
import { parse, parseTree, findNodeAtLocation, printParseErrorCode, type ParseError, type Node } from 'jsonc-parser';
import type { z } from 'zod';
import { schemaPremi, schemaQuiz, schemaTappa, type Premi, type Quiz, type Tappa } from './schemi';
import { OUTFIT } from './elenchi';
import { analizzaTeoria, type Teoria } from './teoria';

export interface ErroreContenuto {
  file: string;
  riga?: number;
  messaggio: string;
  gravita: 'errore' | 'avviso';
}

export interface Esito<T> {
  dati?: T;
  errori: ErroreContenuto[];
}

/** Numero di riga (da 1) di una posizione nel testo. */
export function rigaDi(testo: string, offset: number): number {
  let riga = 1;
  for (let i = 0; i < offset && i < testo.length; i++) if (testo.charCodeAt(i) === 10) riga++;
  return riga;
}

const MESSAGGI_JSON: Record<string, string> = {
  InvalidSymbol: 'c\'è un simbolo che non va bene qui',
  InvalidNumberFormat: 'il numero è scritto male (usa il punto per i decimali, es. 45.43)',
  PropertyNameExpected: 'manca il nome di un campo tra virgolette (forse c\'è una virgola di troppo prima?)',
  ValueExpected: 'manca un valore (forse c\'è una virgola di troppo?)',
  ColonExpected: 'mancano i due punti ":" dopo il nome del campo',
  CommaExpected: 'manca una virgola "," tra due elementi',
  CloseBraceExpected: 'manca una parentesi graffa di chiusura "}"',
  CloseBracketExpected: 'manca una parentesi quadra di chiusura "]"',
  EndOfFileExpected: 'c\'è del testo in più dopo la fine del file (forse una parentesi chiusa di troppo?)',
  InvalidCommentToken: 'commento scritto male (usa // all\'inizio della riga)',
  UnexpectedEndOfComment: 'un commento /* … */ non è chiuso',
  UnexpectedEndOfString: 'manca la virgoletta " di chiusura di un testo',
  UnexpectedEndOfNumber: 'numero incompleto',
  InvalidUnicode: 'carattere speciale scritto male',
  InvalidEscapeCharacter: 'barra rovesciata \\ usata male (per andare a capo non serve)',
  InvalidCharacter: 'c\'è un carattere non valido (forse un "a capo" dentro un testo tra virgolette?)',
};

/** Legge un file JSON (sono ammessi i commenti // e le virgole finali). */
export function leggiJson(testo: string, file: string): Esito<{ valore: unknown; albero?: Node }> {
  const erroriParse: ParseError[] = [];
  const valore = parse(testo, erroriParse, { allowTrailingComma: true, disallowComments: false });
  if (erroriParse.length) {
    const errori = erroriParse.slice(0, 3).map((e): ErroreContenuto => {
      const carattere = testo.substr(e.offset, 1);
      let messaggio = MESSAGGI_JSON[printParseErrorCode(e.error)] ?? 'errore di scrittura';
      if (/[“”‘’«»]/.test(carattere) || /[“”]/.test(testo.slice(Math.max(0, e.offset - 20), e.offset + 20)))
        messaggio += '. Attenzione: usa le virgolette dritte " e non quelle curve “ ” (succede copiando da Word)';
      return { file, riga: rigaDi(testo, e.offset), messaggio, gravita: 'errore' };
    });
    return { errori };
  }
  return { dati: { valore, albero: parseTree(testo, [], { allowTrailingComma: true }) }, errori: [] };
}

const TIPI: Record<string, string> = {
  string: 'un testo tra virgolette',
  number: 'un numero',
  boolean: 'true oppure false (senza virgolette)',
  array: 'un elenco tra parentesi quadre [ ]',
  object: 'un gruppo di campi tra parentesi graffe { }',
  undefined: 'mancante',
  null: 'vuoto (null)',
};

/** Descrive un percorso come "attivita n.2 › oggetti n.4 › categoria". */
export function descriviPercorso(percorso: (string | number)[]): string {
  if (!percorso.length) return 'file';
  return percorso.map((p) => (typeof p === 'number' ? `n.${p + 1}` : p)).join(' › ').replace(/ › n\./g, ' n.');
}

export function messaggioZod(issue: z.ZodIssue): string {
  const campo = descriviPercorso(issue.path);
  const nomeCampo = issue.path.length ? `"${campo}"` : 'il file';
  switch (issue.code) {
    case 'invalid_type':
      if (issue.received === 'undefined') return `manca il campo obbligatorio ${nomeCampo}`;
      return `${nomeCampo} deve essere ${TIPI[issue.expected] ?? issue.expected} (adesso è ${TIPI[issue.received] ?? issue.received})`;
    case 'invalid_literal':
      return `${nomeCampo} deve valere ${JSON.stringify(issue.expected)}`;
    case 'invalid_enum_value':
      return `"${String(issue.received)}" non è un valore ammesso per ${nomeCampo}. Valori possibili: ${issue.options.join(', ')}`;
    case 'unrecognized_keys':
      return `campo sconosciuto ${issue.keys.map((k) => `"${k}"`).join(', ')}${issue.path.length ? ` in ${nomeCampo}` : ''}: controlla che sia scritto bene`;
    case 'too_small':
      if (issue.type === 'string') return `${nomeCampo} non può essere vuoto`;
      if (issue.type === 'array') return `${nomeCampo} deve contenere almeno ${issue.minimum} elementi`;
      return `${nomeCampo} deve essere almeno ${issue.minimum}`;
    case 'too_big':
      if (issue.type === 'array') return `${nomeCampo} può contenere al massimo ${issue.maximum} elementi`;
      if (issue.type === 'string') return `${nomeCampo} è troppo lungo`;
      return `${nomeCampo} può valere al massimo ${issue.maximum}`;
    case 'invalid_union_discriminator':
      return `${nomeCampo}: "tipo" non valido. Tipi possibili: ${issue.options.join(', ')}`;
    case 'invalid_union':
      return `${nomeCampo}: ${issue.message.startsWith('Invalid') ? 'valore non valido' : issue.message}`;
    case 'invalid_string':
    case 'custom':
    default:
      return `${nomeCampo}: ${issue.message}`;
  }
}

function rigaPercorso(testo: string, albero: Node | undefined, percorso: (string | number)[]): number | undefined {
  if (!albero) return undefined;
  for (let n = percorso.length; n >= 0; n--) {
    const nodo = findNodeAtLocation(albero, percorso.slice(0, n));
    if (nodo) {
      // per un campo, indica la riga del nome del campo
      const offset = nodo.parent?.type === 'property' ? nodo.parent.offset : nodo.offset;
      return rigaDi(testo, offset);
    }
  }
  return 1;
}

function validaConSchema<S extends z.ZodTypeAny>(schema: S, testo: string, file: string): Esito<z.infer<S>> {
  const letto = leggiJson(testo, file);
  if (!letto.dati) return { errori: letto.errori };
  const r = schema.safeParse(letto.dati.valore);
  if (r.success) return { dati: r.data, errori: [] };
  const visti = new Set<string>();
  const errori: ErroreContenuto[] = [];
  for (const issue of r.error.issues) {
    const messaggio = messaggioZod(issue);
    if (visti.has(messaggio)) continue;
    visti.add(messaggio);
    let percorso = issue.path;
    if (issue.code === 'unrecognized_keys' && issue.keys.length) percorso = [...issue.path, issue.keys[0]];
    errori.push({ file, riga: rigaPercorso(testo, letto.dati.albero, percorso), messaggio, gravita: 'errore' });
  }
  return { errori: errori.slice(0, 12) };
}

/** Valida tappa.json. "cartella" è es. "classe-1/vetro-murano". */
export function validaTappa(testo: string, file: string, cartella?: string): Esito<Tappa> {
  const esito = validaConSchema(schemaTappa, testo, file);
  if (!esito.dati || !cartella) return esito;
  const t = esito.dati;
  const [classeCartella, nomeCartella] = cartella.split('/');
  const avvisi: ErroreContenuto[] = [];
  const letto = leggiJson(testo, file).dati;
  const riga = (p: (string | number)[]) => rigaPercorso(testo, letto?.albero, p);
  if (nomeCartella && t.id !== nomeCartella)
    avvisi.push({ file, riga: riga(['id']), gravita: 'errore', messaggio: `"id" deve essere uguale al nome della cartella: "${nomeCartella}"` });
  if (classeCartella?.startsWith('classe-') && `classe-${t.classe}` !== classeCartella)
    avvisi.push({ file, riga: riga(['classe']), gravita: 'errore', messaggio: `"classe" vale ${t.classe} ma la tappa è nella cartella "${classeCartella}"` });
  if (!(OUTFIT as readonly string[]).includes(t.outfit))
    avvisi.push({
      file,
      riga: riga(['outfit']),
      gravita: 'avviso',
      messaggio: `l'outfit "${t.outfit}" non esiste ancora: verrà usato quello predefinito. Outfit disponibili: ${OUTFIT.join(', ')}`,
    });
  if (avvisi.some((a) => a.gravita === 'errore')) return { errori: avvisi };
  return { dati: t, errori: avvisi };
}

export function validaQuiz(testo: string, file: string): Esito<Quiz> {
  return validaConSchema(schemaQuiz, testo, file);
}

export function validaPremi(testo: string, file: string): Esito<Premi> {
  return validaConSchema(schemaPremi, testo, file);
}

export function validaTeoria(testo: string, file: string): Esito<Teoria> {
  const { teoria, errori } = analizzaTeoria(testo);
  return { dati: teoria, errori: errori.map((e) => ({ file, ...e })) };
}

/** Controlli incrociati tra tappa.json e teoria.md (es. i punti da esplorare puntano a capitoli esistenti). */
export function controllaCoerenza(tappa: Tappa, teoria: Teoria, fileTappa: string): ErroreContenuto[] {
  const sezioni = new Set(teoria.sezioni.map((s) => s.id));
  return tappa.esplorazione
    .filter((p) => !sezioni.has(p.sezione))
    .map((p) => ({
      file: fileTappa,
      gravita: 'avviso' as const,
      messaggio: `il punto da esplorare "${p.etichetta}" apre il capitolo "${p.sezione}", che non c'è in teoria.md. Capitoli disponibili: ${[...sezioni].join(', ')}`,
    }));
}

export function formattaErrore(e: ErroreContenuto): string {
  return `${e.file}${e.riga ? `, riga ${e.riga}` : ''}: ${e.messaggio}`;
}
