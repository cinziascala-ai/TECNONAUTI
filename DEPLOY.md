# Pubblicare l'app su GitHub Pages e lavorare con un collega

L'app è un sito «statico»: GitHub la pubblica gratuitamente con **GitHub Pages**. Ogni volta che si modifica un file nel repository, un'automazione (**GitHub Actions**) controlla i contenuti, esegue i test, ricostruisce il sito e lo pubblica. Non serve nessun server.

---

## 1. Creare l'account e il repository

1. Create un account su [github.com](https://github.com) (se possibile con l'email della scuola).
2. In alto a destra: **+ → New repository**.
3. Nome: per esempio `tecnonauti`. Visibilità: **Public** (GitHub Pages gratuito richiede un repository pubblico; il sito sarà comunque pubblico).
4. **Non** aggiungete README, .gitignore o licenza: il progetto li ha già.
5. Cliccate **Create repository** e lasciate aperta la pagina: c'è l'indirizzo del repository, tipo `https://github.com/vostro-nome/tecnonauti.git`.

## 2. Caricare il progetto (la prima volta)

Il progetto sul vostro computer è già un repository Git con tutta la storia delle modifiche. Aprite PowerShell nella cartella del progetto e scrivete, uno alla volta (sostituite l'indirizzo con il vostro):

```powershell
git remote add origin https://github.com/vostro-nome/tecnonauti.git
```

```powershell
git push -u origin main
```

La prima volta si apre una finestra per accedere a GitHub: accedete con il browser e autorizzate.

> In alternativa potete usare **GitHub Desktop** ([desktop.github.com](https://desktop.github.com)): «File → Add local repository», scegliete la cartella del progetto e poi «Publish repository».

## 3. Attivare GitHub Pages

1. Nel repository: **Settings → Pages**.
2. In «Build and deployment», alla voce **Source** scegliete **GitHub Actions**.
3. Andate nella scheda **Actions**: l'automazione «Pubblica su GitHub Pages» parte da sola (se non parte, apritela e cliccate **Run workflow**).
4. Dopo 2–3 minuti, il pallino diventa verde ✓. L'indirizzo del sito è:

   **`https://vostro-nome.github.io/tecnonauti/`**

   Lo trovate anche in **Settings → Pages**.

Questo è l'indirizzo da dare agli studenti (per esempio in uno stream di Classroom).

### Aggiungere l'app alla schermata Home

Una volta installata, l'app si apre come un'applicazione vera e funziona anche senza internet.

| Dispositivo | Come si fa |
|---|---|
| **iPad e iPhone** (Safari) | aprite l'indirizzo con **Safari** → toccate il pulsante **Condividi** (il quadrato con la freccia verso l'alto) → **Aggiungi alla schermata Home** → **Aggiungi** |
| **Tablet e telefoni Android** (Chrome) | aprite l'indirizzo con Chrome → menu **⋮** in alto a destra → **Installa app** (oppure «Aggiungi a schermata Home») |
| **Chromebook e computer** (Chrome o Edge) | nella barra dell'indirizzo compare l'icona **Installa** (un monitor con la freccia): cliccatela; oppure menu ⋮ → **Installa Tecnonauti** |

Dalle **Impostazioni** dell'app compare anche un pulsante «Installa l'app» quando il browser lo permette.

Note per iPad e Safari:

- l'**effetto profondità** con l'inclinazione del tablet chiede un permesso: nella scena compare il pulsante «📱 Effetto profondità»; se non lo concedete, la scena si muove da sola, piano;
- la **lettura ad alta voce** usa le voci installate sull'iPad: se non c'è una voce italiana, aggiungetela da *Impostazioni → Accessibilità → Contenuti letti → Voci → Italiano*.

### Scegliere il PIN docente e la chiave di controllo

Il repository è pubblico: per questo il PIN vero **non si scrive** in `configurazione.json` (lì resta un PIN di prova, valido solo sul vostro computer), ma nei **segreti** del repository, che nessun visitatore può leggere.

1. Nel repository: **Settings → Secrets and variables → Actions**.
2. **New repository secret** → Name: `PIN_DOCENTE` → Secret: il PIN che volete (meglio 6 cifre o più) → **Add secret**.
3. Di nuovo **New repository secret** → Name: `CHIAVE_CONTROLLO` → Secret: una frase inventata, per esempio `la-fornace-di-murano-2027` → **Add secret**.
4. **Actions** → l'ultima esecuzione → **Re-run all jobs**: dopo 2-3 minuti il sito usa il nuovo PIN.

Per cambiare il PIN in futuro: stessa pagina, matita accanto a `PIN_DOCENTE`, poi di nuovo **Re-run all jobs**. Se un segreto manca, il sito usa il valore di `configurazione.json`.

## 4. Invitare il collega

1. Nel repository: **Settings → Collaborators** (può chiedere di nuovo la password).
2. **Add people** → scrivete il nome utente GitHub o l'email del collega → **Add to repository**.
3. Il collega riceve un'email: deve cliccare **Accetta l'invito**.

Da quel momento il collega può modificare i contenuti dal sito di GitHub, come spiegato in [COME-AGGIUNGERE-CONTENUTI.md](COME-AGGIUNGERE-CONTENUTI.md). Ogni modifica viene pubblicata da sola.

### Consigli per lavorare in due

- Prima di modificare, accordatevi su chi lavora su quale tappa: due persone sullo stesso file nello stesso momento possono creare conflitti.
- Nella descrizione del «commit» scrivete che cosa avete fatto («Quiz del legno: aggiunte 3 domande»). La scheda **History** di ogni file mostra chi ha cambiato che cosa.
- Una modifica sbagliata si può sempre annullare: aprite la storia del file, trovate la versione precedente e copiatene il testo.

## 5. Lavorare dal computer (facoltativo)

Chi preferisce lavorare sul proprio computer:

```powershell
git clone https://github.com/vostro-nome/tecnonauti.git
```

```powershell
cd tecnonauti
```

```powershell
npm install
```

```powershell
npm run dev
```

Dopo le modifiche, per pubblicarle:

```powershell
git add -A
```

```powershell
git commit -m "Descrizione della modifica"
```

```powershell
git push
```

Prima di ricominciare a lavorare, scaricate le modifiche del collega:

```powershell
git pull
```

## 6. Se la pubblicazione non riesce

Nella scheda **Actions** una croce rossa ✗ indica un problema. Cliccateci sopra per leggere i dettagli:

- **errori nei contenuti** (file scritti male) compaiono come avvisi gialli e **non bloccano** la pubblicazione: la tappa interessata comparirà «in manutenzione»;
- se fallisce il passaggio **«Esegui i test»** o **«Costruisci il sito»**, probabilmente è stato modificato un file di codice: annullate l'ultima modifica oppure chiedete aiuto.

## 7. Configurazione

Il file `configurazione.json` contiene:

| Campo | Che cosa è |
|---|---|
| `nomeApp`, `nomeBreve`, `sottotitolo`, `descrizione` | nome e descrizione dell'app (anche per l'icona installata) |
| `pinDocente` | PIN di prova per l'area docente sul vostro computer; sul sito pubblicato vale il segreto `PIN_DOCENTE` (vedi sezione 3) |
| `urlScriptRisultati` | indirizzo dello script Google (vedi CONFIGURA-RISULTATI.md); vuoto = funzione spenta |
| `chiaveControllo` | frase di prova per il codice di controllo; sul sito pubblicato vale il segreto `CHIAVE_CONTROLLO` (vedi sezione 3) |
| `mappaImmagine` | i confini geografici della vostra `mappa-mondo.png` |
| `coloreTema`, `coloreSfondo` | colori dell'app installata |

Con i segreti, il PIN e la chiave non si leggono nel repository. Restano però dentro il sito pubblicato, e chi sa esaminare il codice di una pagina web può trovarli: servono a separare in modo pratico, non a proteggere dati riservati.
