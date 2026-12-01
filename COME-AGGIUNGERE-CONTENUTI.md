# Come aggiungere e modificare i contenuti

Questa guida è per docenti che **non programmano**. Tutti i contenuti dell'app stanno nella cartella `content`: per cambiarli non serve toccare il codice. Si può lavorare **direttamente dal sito di GitHub**, dal browser.

---

## 1. Come è fatta una tappa

Ogni tappa è una cartella dentro `content/classe-1`, `content/classe-2` o `content/classe-3`:

```
content/classe-1/vetro-murano/
├── tappa.json      informazioni della tappa, dialogo, attività, curiosità, ponti, glossario
├── teoria.md       la scheda di teoria
├── quiz.json       la prova finale
├── immagini/       sfondo.png, guida-….png, illustrazioni della teoria
└── audio/          (facoltativo) letture registrate
```

Il nome della cartella è l'**id** della tappa: solo lettere minuscole, numeri e trattini (es. `legno-cadore`).

La cartella `content/_modello` contiene una tappa di esempio con **tutti i campi spiegati**: è il punto di partenza.

### Le regole dei file .json

I file `.json` hanno regole precise. L'app vi avvisa se qualcosa non va, ma è utile conoscerle:

- i testi vanno tra **virgolette dritte** `"…"` (attenzione: copiando da Word spesso arrivano quelle curve `“…”`, che non vanno bene);
- tra un campo e l'altro, e tra un elemento e l'altro di un elenco, ci vuole la **virgola**;
- `true`, `false` e i numeri si scrivono **senza virgolette**;
- i numeri decimali usano il **punto**: `45.43`;
- le righe che iniziano con `//` sono **commenti**: l'app li ignora.

---

## 2. Lavorare dal sito di GitHub

1. Entrate nel repository su [github.com](https://github.com) con il vostro account.
2. Aprite le cartelle cliccandoci sopra (per esempio `content` → `classe-1` → `vetro-murano`).
3. **Per modificare un file**: apritelo e cliccate sulla **matita** (✏️ «Edit this file») in alto a destra.
4. Fate le modifiche nel riquadro.
5. Cliccate il pulsante verde **«Commit changes…»**, scrivete una breve descrizione (es. «Aggiunta curiosità sul vetro») e confermate con **«Commit changes»**.
6. Dopo circa **2 minuti** il sito pubblicato si aggiorna da solo. Per vedere lo stato andate nella scheda **Actions**: un pallino verde ✓ vuol dire che è tutto a posto.

> Se l'app è installata su un telefono, per vedere le novità può essere necessario chiuderla e riaprirla.

---

## 3. Creare una tappa nuova

Dal sito di GitHub non si può copiare una cartella intera, ma si possono creare i file uno alla volta:

1. Aprite `content/_modello/tappa.json`, cliccate sull'icona **«Copy raw file»** (due quadratini) per copiare tutto il testo.
2. Andate nella cartella della classe (es. `content/classe-1`) e scegliete **«Add file» → «Create new file»**.
3. Nel nome del file scrivete `nome-della-tappa/tappa.json`: scrivendo la barra `/` GitHub crea la cartella.
4. Incollate il testo e modificatelo: **cambiate `"id"`** mettendo lo stesso nome della cartella, e la `"classe"`.
5. Fate **Commit changes**.
6. Ripetete con `teoria.md` e `quiz.json` (copiandoli da `_modello`).

Consiglio: tenete `"visibileStudenti": false` finché la tappa non è pronta. Voi la vedrete comunque in modalità docente.

### I campi principali di tappa.json

| Campo | Che cosa è |
|---|---|
| `titolo`, `sottotitolo`, `descrizione` | i testi della scheda sulla mappa |
| `classe` | 1, 2 o 3 |
| `area` | `"teoria"` oppure `"disegno"` |
| `luogo` | nome, paese, latitudine (`lat`) e longitudine (`lon`) per il segnaposto sulla mappa |
| `epoca` | `etichetta` (testo) e `anno` (numero; avanti Cristo con il meno, es. `-300`) |
| `outfit` | il costume dell'avatar: `contemporaneo-laboratorio`, `rinascimento`, `grecia-antica`, `settecento`, `ottocento` |
| `guida` | il personaggio guida (facoltativo); `storico: true` mostra la nota «il dialogo è una ricostruzione» |
| `arrivo.dialogo` | le battute del dialogo; `chi` è `narratore`, `guida` o `avatar`; `{nome}` diventa il nome dell'avatar |
| `esplorazione` | i punti da toccare nella scena (vedi sotto) |
| `attivita` | esperimenti e giochi (vedi il paragrafo 6) |
| `curiosita` | i box «Lo sapevi?» |
| `ponti` | collegamenti con le altre materie |
| `glossario` | le parole italiano–inglese |
| `timbro` | il simbolo del timbro: `vetro`, `compasso`, `cubo`, `fulmine`, `ingranaggio`, `foglia`, `casa`, `stella`, `carta`, `legno`, `martello`, `poligono`, `spiga`, `barattolo`, `molecola`, `arco`, `assi`, `sole`, `onda`, `calamita`, `sviluppo`, `filo`, `vaso`, `simmetria`, `metro`, `pecora`, `rubinetto`, `sezione`, `pianta`, `petrolio`, `chip`, `motore`, `robot`, `prospettiva`, `ovale`, `ciclo`, `molla`, `bidone`, `acquedotto`, `citta`, `ponte`, `quota`, `leva`, `eolica`, `atomo`, `rete`, `stampante`, `pneumatico`, `termometro`, `tornio`, `cartello`, `blocchi`, `razzo`, `lampada`, `selce`, `squadra`, `casco`, `etichetta`, `sismografo`, `rilievo`, `rotazione`, `ciminiera`, `diga`, `mulino`, `pannello`, `fiamma`, `codice`, `cervello`, `scalpello`, `pennino`, `tassello`, `pagnotta`, `pesce`, `formaggio`, `livello`, `bicicletta`, `tavolozza`, `scarpa`, `grafene`, `oliva`, `piatto`, `ombra`, `presa`, `batteria`, `lucchetto` |

### I punti da esplorare

Ogni punto ha una posizione `x` e `y` in **percentuale** sulla scena (`x`: 0 = bordo sinistro, 100 = bordo destro; `y`: 0 = in alto, 100 = in basso) e apre un **capitolo** della teoria.

Il capitolo si indica con il suo titolo (quello con `##` in teoria.md) scritto **in minuscolo, senza accenti, con i trattini** al posto di spazi e apostrofi:

- `## Le proprietà del vetro` → `"le-proprieta-del-vetro"`
- `## Murano: l'isola dei vetrai` → `"murano-l-isola-dei-vetrai"`

Se sbagliate, l'area docente vi indica quali capitoli esistono.

Quando inserirete il vostro `sfondo.png`, sistemate `x` e `y` dei punti sugli oggetti del disegno.

---

## 4. Scrivere la teoria (teoria.md)

`teoria.md` è un testo semplice con poche regole (Markdown):

| Scrivo | Ottengo |
|---|---|
| `# Titolo` | il titolo della scheda |
| `## Capitolo` | un nuovo capitolo |
| `### Paragrafo` | un sottotitolo |
| `**parola**` | **parola** in grassetto |
| `*parola*` | *parola* in corsivo |
| `- punto` | un elenco puntato |
| `1. punto` | un elenco numerato |
| `![descrizione](foto.png)` | un'immagine della cartella `immagini/` |

### I blocchi speciali

Si aprono con `:::nome` e si chiudono con una riga che contiene **solo** `:::`.

```
:::chiave
Il vetro è un solido amorfo.
:::
```

| Blocco | Che cosa diventa |
|---|---|
| `:::chiave` | box «Punto chiave» (entra nella versione studio) |
| `:::definizione Parola` | definizione della parola (entra nella versione studio) |
| `:::mappa` | mappa concettuale disegnata dall'app (entra nella versione studio) |
| `:::sapevi` | box «Lo sapevi?» |
| `:::ponte storia` | box di collegamento con una materia |
| `:::attenzione` | avvertenza (sicurezza) |
| `:::esempio` | esempio pratico |

Materie per i ponti: `storia`, `geografia`, `scienze`, `matematica`, `arte`, `italiano`, `inglese`, `musica`, `educazione-civica`, `educazione-fisica`.

### La mappa concettuale

Si scrive come un elenco in cui i sotto-argomenti sono **rientrati di due spazi**. In cima ci deve essere **un solo** argomento principale:

```
:::mappa
- Il legno
  - Proprietà
    - Leggero
    - Isolante
  - Lavorazioni
:::
```

### La versione studio

Il pulsante «Versione studio» costruisce da solo la sintesi: elenco dei capitoli, tutti i **punti chiave**, tutte le **definizioni**, le **mappe** e il **glossario**. Per avere una buona versione studio basta usare bene i blocchi `:::chiave`, `:::definizione` e `:::mappa`.

---

## 5. Scrivere la prova finale (quiz.json)

In `content/_modello/quiz.json` c'è un esempio di ogni tipo di domanda. In sintesi:

| Tipo | Campi |
|---|---|
| `scelta-multipla` | `opzioni` (elenco) e `corretta` = numero dell'opzione giusta **contando da 0** |
| `vero-falso` | `corretta`: `true` o `false` |
| `abbinamento` | `coppie`: elenco di `{ "sinistra": "…", "destra": "…" }` scritte giuste (l'app le mescola) |
| `ordinamento` | `elementi`: scritti **nell'ordine giusto** (l'app li mescola) |
| `completamento` | `testo` con le parole da indovinare tra `[[…]]`; `[[vetro\|cristallo]]` accetta due risposte; `banca: true` mostra le parole da scegliere; `distrattori` aggiunge parole sbagliate |
| `trascina-immagine` | `immagine` (un file) oppure `figura`; `etichette` con `testo`, `x`, `y` (posizione giusta in percentuale) |

Per tutte le domande: `domanda` (obbligatoria), `spiegazione` (mostrata dopo la risposta), `punti` (predefinito 1), `immagine`.

In cima al file: `soglia` (percentuale minima per avere il timbro, es. 60) e `mescola` (`true` per mescolare l'ordine delle domande).

### Le figure pronte per «trascina sull'immagine»

| `figura` | Che cosa mostra |
|---|---|
| `triedro` | i tre piani delle proiezioni |
| `pila-volta` | la pila di Volta |
| `circuito-semplice` | pila, lampadina, interruttore, resistore |
| `fornace` | la fornace del vetraio |
| `compasso` | il compasso |

---

## 6. Esperimenti e giochi

Ogni attività è un componente riutilizzabile: **cambiando solo il testo nel file** si ottiene un gioco nuovo. Ogni attività ha sempre `tipo`, `ruolo` (`"esperimento"` o `"gioco"`), `titolo` e `consegna`.

| Tipo | Campi propri | Esempio d'uso |
|---|---|---|
| `smista` | `categorie` (id, nome, colore) e `oggetti` (nome, categoria, icona, spiegazione) | raccolta differenziata, materiali naturali/artificiali, fonti rinnovabili/non rinnovabili |
| `memory` | `coppie` (`a`, `b`), da 2 a 12 | termine–definizione, strumento–uso |
| `laboratorio-materiali` | `prove` (`galleggia`, `conduce`, `magnetico`) e `materiali` con `true`/`false` per ogni prova | confronto tra materiali |
| `circuito-elettrico` | `componenti` (pila, lampadina, interruttore, prova), `materialiProva`, `sfide` | serie, parallelo, conduttori |
| `costruzione-geometrica` | `costruzioni`: `asse-segmento`, `bisettrice-angolo`, `triangolo-equilatero`, `quadrato-lato`, `pentagono-regolare`, `esagono-regolare`, `ottagono-regolare` e le curve policentriche `ovale-asse-maggiore`, `ovale-asse-minore`, `ovolo`, `spirale-due-centri` (queste solo passo passo, senza «prova tu»); `provaTu` | disegno geometrico |
| `solido-3d` | `solidi`: `cubo`, `parallelepipedo`, `prisma-triangolare`, `prisma-esagonale`, `piramide-quadrata`, `cilindro`, `cono`, `casetta`; `ribaltamento` | proiezioni ortogonali |
| `assonometria` | `solidi` (come sopra); `viste`: `isometrica`, `cavaliera`, `monometrica` (se manca, tutte e tre) | assonometrie passo passo con assi, parallelepipedo d'ingombro, spigoli in vista e nascosti |
| `sviluppo-solido` | `solidi` (come sopra) | il solido si apre fino allo sviluppo piano e si richiude |
| `simmetria` | `sfide`: ognuna con `trasformazione` (`assiale-verticale`, `assiale-orizzontale`, `centrale`, `rotazione`, `traslazione`), `colonne`, `righe`, `celle` già posate (`[colonna, riga]`, contando da 0), `passo` per la traslazione, `testo` e `colore` facoltativi; `libera` | completare figure simmetriche, fregi, rosoni |
| `scala` | `oggetti` (nome, `larghezza` e `profondita` reali in cm), `scale` (es. `"1:20"`, `"2:1"`), `sfide` con `testo`, `scala` e `reale` (cm: si chiede la misura sul disegno in mm) oppure `disegno` (mm: si chiede la misura reale in cm) | scale di riduzione e ingrandimento |
| `sezione-solido` | `solidi` (come per `solido-3d`) | un piano orizzontale, verticale o inclinato taglia il solido; la sezione si vede in vera forma |
| `pianta` | `scale` (`1:50`, `1:100`, `1:200`); `sfide` con `testo`, `stanza` (`soggiorno`, `cucina`, `corridoio`, `camera`, `cameretta`, `bagno`) e `misura` (`orizzontale`, `verticale` in m, oppure `area` in m²) | lettura della pianta di un appartamento d'esempio in scala, con righello |
| `prospettiva` | `solidi` (come per `solido-3d`); `tipi`: `centrale`, `accidentale` (se manca, tutti e due) | prospettiva passo passo con LT, LO, punto di vista e punti di fuga |
| `ponte` | `strutture`: `trave`, `reticolare`, `arco`, `sospeso`, `strallato` (se manca, tutte) | il banco dei ponti: si sposta un carico e si vedono le parti compresse (blu) e tese (rosse) e la deformazione |
| `quotatura` | `tavole`: `piastra`, `squadra`, `perno` (se manca, tutte) | caccia all'errore: quote giuste e sbagliate su disegni tecnici; trovato l'errore, la quota si corregge e compare la regola |
| `leva` | `carrucole`: `true` o `false` (se manca, `true`) | cinque sfide di equilibrio della leva (P × bP = R × bR), leva libera con i tre generi e, se attive, le carrucole (fissa, mobile, paranco) |
| `stampa-3d` | `griglia`: lato del piano di stampa, da 4 a 8 caselle (se manca, 6) | si costruisce un oggetto a cubetti e lo si vede stampare strato per strato, con i supporti sotto le parti a sbalzo |
| `reazione-nucleare` | `reazione`: `fissione` (reattore con uranio-235 e 238, moderatore e barre di controllo) oppure `fusione` (plasma di deuterio e trizio, temperatura e campo magnetico) | simulazione della reazione a catena o della fusione |
| `motore-termico` | `motori`: `due-tempi`, `quattro-tempi-benzina`, `quattro-tempi-diesel` (se manca, tutti) | motore in sezione animato: pistone, biella, albero, valvole o luci, candela o iniettore, fase per fase |
| `cruciverba` | `parole`: da 4 a 14 voci `{ "parola": "...", "definizione": "..." }` | cruciverba: lo schema si costruisce da solo; il controllo dei contenuti avvisa se una parola non si incrocia con le altre |
| `collega` | `coppie`: da 3 a 8 voci `{ "sinistra": "parola", "destra": "definizione" }` | si collega ogni parola alla sua definizione tracciando una linea |
| `crucipuzzle` | `parole`: da 4 a 12 voci `{ "parola": "...", "definizione": "..." }` (definizione facoltativa); `diagonali` (se manca, `true`); `rovesciate` (se manca, `false`) | parole nascoste in una griglia di lettere |
| `indovina` | `parole`: da 3 a 10 voci `{ "parola": "...", "definizione": "..." }`; `errori` permessi per parola, da 3 a 10 (se manca, 6) | indovinare la parola lettera per lettera dalla definizione; a ogni parola indovinata parte un razzo |
| `casa-energia` | nessun campo in più | «migliora la casa»: interventi di isolamento, impianti e rinnovabili, con consumi, bolletta e classe energetica (si completa arrivando in classe B) |
| `viste-solido` | `sfide`: `true` o `false` (se manca, `true`) | solido a blocchetti con le tre proiezioni ortogonali (P.V., P.L., P.O.) e gli spigoli nascosti; nelle sfide si ricostruisce il solido dalle viste |
| `progetto-design` | nessun campo in più | «progetta un oggetto»: una lampada da scrivania per tre clienti, con sicurezza, ergonomia, sostenibilità e costo |
| `foglio-disegno` | nessun campo in più | «squadra il foglio»: formati UNI, squadratura con il cartiglio e angoli con le squadrette |
| `etichetta-alimentare` | nessun campo in più | «leggere l'etichetta»: quattro prodotti con l'etichetta completa e sei domande per confrontarli |
| `rilievo` | nessun campo in più | «misura e disegna»: rilievo di un'aula con il metro, schizzo quotato e disegno in scala 1:50 |
| `solido-ruotato` | `solidi` (come per `solido-3d`) | «ruota il solido»: le tre viste di un solido ruotato e inclinato, con tre sfide |
| `centrale` | `centrale`: `termoelettrica`, `idroelettrica`, `eolica`, `solare` oppure `rifiuti` | «la centrale»: la catena delle trasformazioni, i parametri da regolare e una sfida per ogni tipo |
| `coding` | nessun campo in più | «programma il robot»: coding a blocchi (avanti, gira, ripeti) in quattro labirinti |
| `ia-classificatore` | nessun campo in più | «allena la tua IA»: si scelgono gli esempi, si mette alla prova l'IA e si scopre il pregiudizio nei dati |
| `lettering` | nessun campo in più | «stampatello tecnico»: si costruiscono le lettere E, N, A, S sulla griglia di 4 × 6 quadretti e si scrive il proprio nome |
| `tassellazione` | nessun campo in più | «tassellazioni»: quali poligoni regolari coprono il piano e un modulo da inventare con «rosicchia e sposta» |
| `lievitazione` | nessun campo in più | «la lievitazione»: lievito, temperatura e tempo per far raddoppiare l'impasto, con due sfide |
| `trattamento-latte` | nessun campo in più | «il trattamento del latte»: temperatura e tempo per il latte fresco pastorizzato e per il latte UHT |
| `pesca-sostenibile` | nessun campo in più | «pesca sostenibile»: vent'anni di pesca scegliendo la quota e la rete, senza far crollare la popolazione |
| `curve-livello` | nessun campo in più | «curve di livello»: trovare la cima, confrontare due sentieri e costruire il profilo di una sezione |
| `mobilita` | nessun campo in più | «la settimana della famiglia»: si sceglie il mezzo per ogni spostamento, riducendo la CO₂ senza perdere tempo e muovendosi di più |
| `colore` | nessun campo in più | «mescolare i colori»: si ottengono i colori richiesti prima con le luci (rosso, verde, blu), poi con gli inchiostri (ciano, magenta, giallo) |
| `concia` | nessun campo in più | «dalla pelle al cuoio»: si mettono in ordine le fasi della conceria e si sceglie la concia vegetale o al cromo per ogni prodotto |
| `materiali-futuro` | nessun campo in più | «il materiale giusto»: per quattro progetti si sceglie il materiale che soddisfa tutti i requisiti |
| `frantoio` | nessun campo in più | «al frantoio»: si sceglie quando raccogliere le olive, quanto aspettare e a che temperatura gramolare, per avere tanto olio extravergine oppure un olio di alta qualità |
| `pasti` | nessun campo in più | «la giornata a tavola»: si scelgono i cinque pasti di una giornata rispettando energia, nutrienti, frutta e verdura |
| `ombre` | nessun campo in più | «dove cade l'ombra?»: si tocca il terreno dove finisce l'ombra di un palo o di un cubo, con il sole e con una lampada |
| `bolletta` | nessun campo in più | «la bolletta di casa»: si riducono i kWh di un anno scegliendo elettrodomestici, lampadine e abitudini, guardando anche quanto costa cambiare |
| `accumulo` | nessun campo in più | «il sole anche di sera»: si scelgono pannelli, batteria e orario della lavatrice per coprire i consumi di una giornata con l'energia del sole |
| `sicurezza-rete` | nessun campo in più | «difenditi in rete»: si inventa una password robusta e si riconoscono i messaggi truffa |

Colori per `smista`: `verde`, `blu`, `giallo`, `grigio`, `marrone`, `rosso`, `bianco`, `viola`, `arancione`, `azzurro`.

Nelle sfide del circuito, i morsetti si chiamano con l'id del componente: `P.+` e `P.-` per la pila, `L1.a` e `L1.b` per una lampadina, e così via. Il campo `soluzione` (facoltativo) è l'elenco dei fili: in modalità LIM il pulsante «Mostra la soluzione» li aggiunge uno alla volta.

---

## 7. Aggiungere una curiosità, un ponte o una parola del glossario

In `tappa.json` aggiungete un elemento all'elenco giusto, **ricordando la virgola** dopo l'elemento precedente:

```json
"curiosita": [
  "Prima curiosità.",
  "Nuova curiosità!"
],
```

---

## 8. Immagini

### Dove vanno

| Immagine | Cartella | Nome |
|---|---|---|
| copertina, mappa, macchina del tempo, timbro, passaporto | `public/immagini/comuni/` | `copertina.png`, `mappa-mondo.png`, `macchina-del-tempo.png`, `timbro-base.png`, `passaporto.png` |
| scena della tappa | `content/<classe>/<tappa>/immagini/` | `sfondo.png` |
| personaggio guida | `content/<classe>/<tappa>/immagini/` | `guida-<cognome>.png` (es. `guida-volta.png`), oppure il nome scritto in `guida.immagine` |
| illustrazioni della teoria | `content/<classe>/<tappa>/immagini/` | qualunque nome, richiamato in teoria.md con `![descrizione](nome.png)` |

### Come caricarle da GitHub

1. Aprite la cartella `immagini` della tappa.
2. **«Add file» → «Upload files»** e trascinate le immagini.
3. **Commit changes**.

Se la cartella `immagini` non esiste ancora (GitHub non mostra le cartelle vuote), createla così: dalla cartella della tappa scegliete «Add file» → «Create new file», scrivete come nome `immagini/LEGGIMI.md`, una parola qualsiasi nel testo, e fate Commit. Poi caricate le immagini nella cartella appena creata.

### Che cosa fa l'app

- Crea da sola le versioni leggere (WebP) per telefono, computer e LIM: **non serve ridimensionare**.
- Le figure con lo **sfondo bianco** (`guida-…`, `macchina-del-tempo`, `timbro-base`) vengono **scontornate** da sole. Per scontornare un'altra immagine aggiungete `-scontorna` al nome (es. `vaso-scontorna.png`).
- Finché un'immagine manca, l'app mostra un **segnaposto** nello stesso stile.
- Le immagini non devono contenere scritte: titoli e didascalie li aggiunge l'app.
- Scrivete sempre una **descrizione** tra le parentesi quadre `![…]`: serve a chi usa un lettore di schermo.

### La scena della tappa: un'immagine sola o tre livelli

La scena si vede in **formato 16:9** (orizzontale, per esempio 1920 × 1080 px). Usate sempre questa proporzione: così i punti da esplorare cadono sugli oggetti giusti su ogni schermo.

Avete due possibilità:

| Che cosa caricate in `immagini/` | Risultato |
|---|---|
| `sfondo.png` | la scena è un'immagine unica |
| `sfondo-fondo.png` e `sfondo-medio.png` (e, se volete, `sfondo-primo-piano.png`) | **effetto profondità (parallasse)**: i livelli si muovono un po' quando si sposta il mouse o si inclina il tablet |

Per i tre livelli:

- `sfondo-fondo.png` è la parte più lontana (cielo, pareti, paesaggio) e copre tutta l'immagine;
- `sfondo-medio.png` contiene gli oggetti a metà distanza (la fornace, un tavolo, un edificio) su **sfondo trasparente**;
- `sfondo-primo-piano.png` (facoltativo) contiene gli elementi più vicini (una trave, una pianta) su **sfondo trasparente**. Lasciate libera la parte in basso a sinistra e a destra: lì stanno l'avatar e la guida.

Se ci sono i livelli, l'app usa quelli; altrimenti `sfondo.png`; altrimenti la scena disegnata dall'app.

Gli **effetti d'ambiente** (scintille della fornace, pulviscolo e riflessi del mare, raggi di luce, fiamme dei lumi e scintille elettriche) si scelgono da soli in base al simbolo del timbro della tappa (`vetro`, `compasso`, `cubo`, `fulmine`). Gli studenti possono spegnere l'effetto profondità nelle impostazioni; con «Riduci animazioni» si spengono anche gli effetti.

### La mappa del mondo

Se caricate `mappa-mondo.png`, l'app la usa al posto della mappa disegnata. I segnaposto vengono posizionati in base a latitudine e longitudine, supponendo che la mappa copra da 180° Ovest a 180° Est e da 80° Nord a 60° Sud (valori modificabili in `configurazione.json`, `mappaImmagine`). Se la vostra mappa è disegnata liberamente, indicate la posizione a mano in ogni tappa con `"mappa": { "x": 52, "y": 30 }` dentro `luogo` (percentuali).

### Immagini prese da internet

Solo con **licenza libera** (es. Creative Commons, pubblico dominio), e scrivendo autore e licenza in `CREDITI.md`.

---

## 9. Audio registrati

Se in una tappa c'è un file audio, l'app lo usa al posto della voce sintetica. Mettete i file nella cartella `audio/` della tappa con questi nomi:

| File | Che cosa legge |
|---|---|
| `dialogo-1.mp3`, `dialogo-2.mp3`, … | una battuta del dialogo d'arrivo ciascuno, in ordine |
| `sezione-<id-del-capitolo>.mp3` | un capitolo della teoria (es. `sezione-le-materie-prime.mp3`) |

Formati: mp3, m4a, ogg, wav.

---

## 10. Mostrare o nascondere una tappa agli studenti

In `tappa.json`:

| Scrivo | Risultato |
|---|---|
| `"visibileStudenti": true` | gli studenti la vedono |
| `"visibileStudenti": false` | è nascosta (il docente la vede sempre) |
| `"visibileStudenti": false` e `"dataSblocco": "2027-02-15"` | compare da sola dal 15 febbraio 2027 |

Ricordate: è una separazione pratica, non una protezione. Chi è esperto può comunque leggere i contenuti dal codice del sito.

---

## 11. Premi, livelli e accessori

Sono in `content/premi.json`. Per ogni medaglia o accessorio si sceglie una **condizione**:

| Condizione | Significato |
|---|---|
| `{ "tipo": "sempre" }` | disponibile da subito |
| `{ "tipo": "tappeCompletate", "numero": 3 }` | dopo 3 timbri |
| `{ "tipo": "tappa", "tappa": "classe-1/vetro-murano" }` | dopo il timbro di quella tappa |
| `{ "tipo": "punteggioPieno" }` | dopo una prova con il 100% |
| `{ "tipo": "livello", "livello": 3 }` | al livello 3 |
| `{ "tipo": "area", "area": "disegno", "numero": 1 }` | dopo una tappa di disegno |
| `{ "tipo": "attivitaCompletate", "numero": 4 }` | dopo 4 esperimenti o giochi |

Nuovi costumi e accessori richiedono un disegno nel codice: si aggiungeranno nelle prossime fasi.

---

## 12. Nome dell'app e testi dell'interfaccia

- `configurazione.json`: nome dell'app, sottotitolo, PIN di prova, indirizzo dello script dei risultati (il **PIN docente** vero si sceglie nei segreti del repository: vedi DEPLOY.md).
- `testi-interfaccia.json`: tutte le scritte di pulsanti e pagine. Cambiate solo il testo tra virgolette a destra dei due punti; le parole tra graffe come `{nome}` vanno lasciate.

---

## 13. Se qualcosa è scritto male

L'app **non si blocca**: la tappa con un errore compare come «Tappa in manutenzione» e le altre funzionano.

Per sapere che cosa correggere:

- **Area docente → «Controlla tutti i contenuti»**: elenca file, riga e problema, per esempio
  `content/classe-1/vetro-murano/tappa.json, riga 12: manca una virgola "," tra due elementi`.
- Oppure nella scheda **Actions** di GitHub: gli errori compaiono come avvisi gialli.
- Sul vostro computer: `npm run controlla`.

Gli errori più comuni: virgola mancante o in più, virgolette curve copiate da Word, `true` scritto tra virgolette, un blocco `:::` non chiuso, l'id che non corrisponde al nome della cartella.
