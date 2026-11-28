/**
 * TECNONAUTI – raccolta dei risultati delle prove in un Foglio Google.
 *
 * Come si usa: segui la guida CONFIGURA-RISULTATI.md (passo passo).
 * In breve: Foglio Google → Estensioni → Apps Script → incolla questo codice →
 * scrivi qui sotto la stessa CHIAVE_CONTROLLO di configurazione.json →
 * Esegui "prepara" una volta → Esegui il deployment come "App web".
 */

// Deve essere IDENTICA a "chiaveControllo" in configurazione.json.
var CHIAVE_CONTROLLO = 'cambia-questa-frase-segreta';

var FOGLIO_RISULTATI = 'Risultati';
var FOGLIO_CLASSI = 'Per classe';
var FOGLIO_TAPPE = 'Per tappa';
var INTESTAZIONI = [
  'Ricevuto il', 'Data della prova', 'Classe', 'Cognome', 'Nome', 'Tappa (id)', 'Tappa',
  'Punteggio', 'Totale', 'Percentuale', 'Superata', 'Punti per domanda', 'Risposte date',
  'Codice di controllo', 'Controllo'
];

/** Da eseguire una volta: crea i fogli con le intestazioni e i riepiloghi. */
function prepara() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var r = ss.getSheetByName(FOGLIO_RISULTATI) || ss.insertSheet(FOGLIO_RISULTATI, 0);
  if (r.getLastRow() === 0) {
    r.appendRow(INTESTAZIONI);
    r.getRange(1, 1, 1, INTESTAZIONI.length).setFontWeight('bold').setBackground('#f2d9a2');
    r.setFrozenRows(1);
  }
  var c = ss.getSheetByName(FOGLIO_CLASSI) || ss.insertSheet(FOGLIO_CLASSI);
  c.clear();
  c.getRange('A1').setFormula(
    '=QUERY(' + FOGLIO_RISULTATI + '!A1:O, "select C, D, E, G, J, K, B, O where C is not null order by C, D, E, B", 1)'
  );
  var t = ss.getSheetByName(FOGLIO_TAPPE) || ss.insertSheet(FOGLIO_TAPPE);
  t.clear();
  t.getRange('A1').setFormula(
    '=QUERY(' + FOGLIO_RISULTATI + '!A1:O, "select G, C, count(D), avg(J), min(J), max(J) where G is not null group by G, C order by G, C ' +
    "label count(D) 'Prove consegnate', avg(J) 'Media %', min(J) 'Minimo %', max(J) 'Massimo %'\", 1)"
  );
  return 'Fogli pronti';
}

/** Riceve un risultato dall'app. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var foglio = ss.getSheetByName(FOGLIO_RISULTATI);
    if (!foglio) { prepara(); foglio = ss.getSheetByName(FOGLIO_RISULTATI); }

    // niente doppioni: se il codice è già presente, non si aggiunge una nuova riga
    var ultima = foglio.getLastRow();
    if (ultima > 1) {
      var codici = foglio.getRange(2, 14, ultima - 1, 1).getValues();
      for (var i = 0; i < codici.length; i++) {
        if (codici[i][0] === d.codice) return risposta({ ok: true, doppione: true });
      }
    }

    var atteso = codiceControllo(d);
    foglio.appendRow([
      new Date(),
      d.data ? new Date(d.data) : '',
      testo(d.classe).toUpperCase(),
      testo(d.cognome),
      testo(d.nome),
      testo(d.tappa),
      testo(d.titoloTappa),
      Number(d.punteggio) || 0,
      Number(d.totale) || 0,
      Number(d.percentuale) || 0,
      d.superata ? 'sì' : 'no',
      testo(d.punti),
      testo(d.risposte),
      testo(d.codice),
      atteso === d.codice ? 'OK' : 'DA VERIFICARE'
    ]);
    return risposta({ ok: true });
  } catch (err) {
    return risposta({ ok: false, errore: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return risposta({ ok: true, messaggio: 'Lo script dei risultati di Tecnonauti è attivo.' });
}

function testo(v) {
  // evita che un testo venga interpretato come formula
  var s = v === undefined || v === null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s.slice(0, 5000);
}

function risposta(oggetto) {
  return ContentService.createTextOutput(JSON.stringify(oggetto)).setMimeType(ContentService.MimeType.JSON);
}

// ----- Codice di controllo: stessa formula usata dall'app (src/quiz/valutazione.ts) -----

function codiceControllo(d) {
  var firma = [d.tappa, d.data, String(d.nome).trim(), String(d.cognome).trim(), String(d.classe).trim(),
    d.punteggio, d.totale, d.percentuale, d.punti].join('|') + '|' + CHIAVE_CONTROLLO;
  var h = cyrb53(firma).toString(16).toUpperCase();
  while (h.length < 14) h = '0' + h;
  return 'TN-' + h.slice(0, 4) + '-' + h.slice(4, 8) + '-' + h.slice(8, 12);
}

function cyrb53(str, seme) {
  seme = seme || 0;
  var h1 = 0xdeadbeef ^ seme, h2 = 0x41c6ce57 ^ seme;
  for (var i = 0; i < str.length; i++) {
    var ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
