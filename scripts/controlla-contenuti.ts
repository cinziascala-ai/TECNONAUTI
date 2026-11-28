// Controlla tutti i file della cartella "content" e scrive gli errori in italiano.
// Uso: npm run controlla
// Con "--github" gli errori compaiono come avvisi nella pagina di GitHub Actions
// (senza bloccare la pubblicazione: la tappa con errori mostrerà "in manutenzione").
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { controllaCoerenza, formattaErrore, validaPremi, validaQuiz, validaTappa, validaTeoria, type ErroreContenuto } from '../src/contenuti/valida';

const radice = join(import.meta.dirname, '..');
const content = join(radice, 'content');
const github = process.argv.includes('--github');
const errori: ErroreContenuto[] = [];

function leggi(percorso: string): string | undefined {
  return existsSync(percorso) ? readFileSync(percorso, 'utf8') : undefined;
}

const premi = leggi(join(content, 'premi.json'));
if (premi !== undefined) errori.push(...validaPremi(premi, 'content/premi.json').errori);

let tappe = 0;
for (const classe of readdirSync(content).filter((c) => c.startsWith('classe-'))) {
  for (const nome of readdirSync(join(content, classe))) {
    const chiave = `${classe}/${nome}`;
    const cartella = join(content, classe, nome);
    const fileTappa = `content/${chiave}/tappa.json`;
    const testoTappa = leggi(join(cartella, 'tappa.json'));
    if (testoTappa === undefined) {
      errori.push({ file: `content/${chiave}`, messaggio: 'manca il file tappa.json', gravita: 'errore' });
      continue;
    }
    tappe++;
    const t = validaTappa(testoTappa, fileTappa, chiave);
    errori.push(...t.errori);
    const testoTeoria = leggi(join(cartella, 'teoria.md'));
    if (testoTeoria === undefined) errori.push({ file: `content/${chiave}`, messaggio: 'manca il file teoria.md', gravita: 'avviso' });
    else {
      const teo = validaTeoria(testoTeoria, `content/${chiave}/teoria.md`);
      errori.push(...teo.errori);
      if (t.dati && teo.dati) errori.push(...controllaCoerenza(t.dati, teo.dati, fileTappa));
    }
    const testoQuiz = leggi(join(cartella, 'quiz.json'));
    if (testoQuiz === undefined) errori.push({ file: `content/${chiave}`, messaggio: 'manca il file quiz.json', gravita: 'avviso' });
    else errori.push(...validaQuiz(testoQuiz, `content/${chiave}/quiz.json`).errori);
  }
}

if (!errori.length) {
  console.log(`✔ Ho controllato ${tappe} tappe: tutti i file sono scritti correttamente.`);
} else {
  console.log(`Ho controllato ${tappe} tappe e trovato ${errori.length} problemi:\n`);
  for (const e of errori) {
    console.log(`${e.gravita === 'errore' ? '✖ ERRORE' : '⚠ avviso'}  ${formattaErrore(e)}`);
    if (github) console.log(`::warning file=${e.file}${e.riga ? `,line=${e.riga}` : ''}::${e.messaggio.replace(/\n/g, ' ')}`);
  }
  if (!github && errori.some((e) => e.gravita === 'errore')) process.exitCode = 1;
}
