# Ricevere i risultati delle prove in un Foglio Google

Questa funzione è **facoltativa**. Senza configurarla, gli studenti possono sempre **scaricare il PDF** del riepilogo e caricarlo su Google Classroom.

Configurandola, alla fine di ogni prova compare anche il pulsante **«Invia al docente»**: il risultato arriva come una riga in un vostro Foglio Google, con un riepilogo per classe e uno per tappa.

Tempo necessario: circa 15 minuti, una volta sola.

> **Prima di cominciare: privacy.** Il foglio riceve nome, cognome, classe, tappa, data, punteggio e risposte date. Non ci sono account né altri dati personali. Si tratta comunque di dati degli studenti: **verificate con la scuola** (dirigente, animatore digitale o responsabile della protezione dei dati) che questo uso sia consentito, usate preferibilmente l'**account Google della scuola** e informate studenti e famiglie. Se avete dubbi, usate solo il PDF.

---

## Passo 1 – Creare il Foglio

1. Andate su [sheets.google.com](https://sheets.google.com) con l'account della scuola.
2. Create un **foglio vuoto** e chiamatelo, per esempio, «Risultati Tecnonauti».

## Passo 2 – Incollare lo script

1. Nel foglio aprite il menu **Estensioni → Apps Script**. Si apre una nuova scheda.
2. Cancellate il testo che c'è nel riquadro (`function myFunction() {…}`).
3. Nel repository dell'app aprite il file `apps-script/Codice.gs`, copiate **tutto** il testo e incollatelo nel riquadro.
4. In alto nel testo c'è la riga:
   ```
   var CHIAVE_CONTROLLO = 'cambia-questa-frase-segreta';
   ```
   Sostituite la frase tra apici con una frase inventata da voi (es. `'la-fornace-di-murano-2027'`). **Scrivete la stessa frase** nel segreto `CHIAVE_CONTROLLO` del repository (vedi DEPLOY.md, «Scegliere il PIN docente e la chiave di controllo»).
5. Cliccate l'icona del **dischetto** (Salva).

## Passo 3 – Preparare i fogli

1. In alto, accanto a «Esegui», scegliete la funzione **`prepara`**.
2. Cliccate **Esegui**.
3. Google chiede l'autorizzazione: **Rivedi autorizzazioni** → scegliete il vostro account. Se compare «Google non ha verificato questa app», cliccate **Avanzate** → **Vai a … (non sicuro)**: lo script è vostro e lavora solo su questo foglio. Poi **Consenti**.
4. Tornando al foglio troverete tre schede: **Risultati**, **Per classe**, **Per tappa**.

## Passo 4 – Pubblicare lo script come «app web»

1. Nella scheda di Apps Script cliccate **Esegui il deployment → Nuovo deployment**.
2. Cliccate l'ingranaggio accanto a «Seleziona tipo» e scegliete **App web**.
3. Compilate così:
   - **Descrizione**: «Risultati Tecnonauti»;
   - **Esegui come**: **Me** (il vostro account);
   - **Chi ha accesso**: **Chiunque**.
4. Cliccate **Esegui il deployment** e copiate l'**URL dell'app web** (finisce con `/exec`).

> «Chiunque» è necessario perché gli studenti non accedono con un account. Significa che chi conosce questo indirizzo può **aggiungere** righe al foglio, non leggerlo: il foglio resta visibile solo a voi.

Per controllare che funzioni, incollate l'URL nel browser: deve comparire il messaggio «Lo script dei risultati di Tecnonauti è attivo».

## Passo 5 – Collegare l'app

1. Nel repository aprite `configurazione.json` e cliccate la matita.
2. Incollate l'URL tra le virgolette di `"urlScriptRisultati"`:
   ```json
   "urlScriptRisultati": "https://script.google.com/macros/s/……/exec",
   ```
3. Controllate che il segreto `CHIAVE_CONTROLLO` sia uguale alla frase scritta nello script.
4. **Commit changes**. Dopo un paio di minuti, alla fine delle prove comparirà il pulsante «Invia al docente».

Se `urlScriptRisultati` è vuoto, il pulsante non compare.

---

## Che cosa trovate nel foglio

**Risultati** – una riga per ogni prova consegnata: data, classe, cognome, nome, tappa, punteggio, percentuale, prova superata sì/no, punti per ogni domanda, risposte date, codice di controllo e la colonna **Controllo**.

**Per classe** – i risultati ordinati per classe, cognome e nome.

**Per tappa** – per ogni tappa e classe: numero di prove, media, minimo e massimo.

Le schede «Per classe» e «Per tappa» si aggiornano da sole. Non scrivete dentro di esse: modificate solo «Risultati».

### La colonna «Controllo»

- **OK**: il codice di controllo corrisponde ai dati ricevuti.
- **DA VERIFICARE**: i dati non corrispondono al codice (per esempio sono stati modificati) oppure la chiave dello script è diversa da quella dell'app. Confrontate con il PDF dello studente.

Il codice di controllo serve ad accorgersi di modifiche fatte a mano: **non è una protezione sicura**, perché la chiave è scritta anche nell'app pubblicata.

### Doppioni

Se uno studente preme due volte «Invia», il foglio registra la prova una volta sola (riconosce il codice di controllo). Se lo studente è offline, l'app tiene il risultato in memoria e lo invia appena torna la connessione.

---

## Modificare lo script in seguito

Se cambiate il testo dello script (per esempio la chiave), dovete pubblicare una nuova versione **senza cambiare indirizzo**:

**Esegui il deployment → Gestisci deployment** → matita ✏️ → in «Versione» scegliete **Nuova versione** → **Esegui il deployment**.

## Se qualcosa non funziona

| Problema | Soluzione |
|---|---|
| Il pulsante «Invia al docente» non compare | `urlScriptRisultati` è vuoto o non inizia con `https://script.google.com/` |
| Lo studente vede «Invio non riuscito» | controllate che l'accesso sia «Chiunque»; aprite l'URL nel browser per verificare che lo script sia attivo |
| Arrivano righe con «DA VERIFICARE» | la chiave in `configurazione.json` e quella nello script sono diverse |
| Le schede di riepilogo sono vuote o con errore | eseguite di nuovo la funzione `prepara` |
