# CAD e stampa 3D

Fino a pochi decenni fa ogni disegno tecnico si faceva a mano, con matite, squadre e compasso, e per costruire un oggetto serviva una fabbrica. Oggi un progettista disegna al **computer** un modello in tre dimensioni e, in poche ore, una **stampante 3D** lo trasforma in un oggetto vero, che si può toccare. In questa tappa scopri come funziona la **fabbricazione digitale**.

## Dal disegno a mano al CAD

:::definizione CAD
Dall'inglese *Computer Aided Design*, «progettazione assistita dal computer»: l'uso di programmi per disegnare e progettare oggetti, edifici, macchine.
:::

Il primo programma di disegno al computer, **Sketchpad**, nacque nel **1963**. Oggi il CAD si usa in tutti gli uffici tecnici.

Rispetto al disegno a mano, il CAD:

- è **preciso**: le misure sono esatte, al millesimo di millimetro;
- si **modifica** facilmente, senza ricominciare da capo;
- permette di **copiare** e riusare parti già disegnate;
- crea in automatico **viste**, **sezioni**, **assonometrie** e **quote**;
- si **condivide** in un attimo con chi deve costruire l'oggetto.

:::chiave
Il computer non sostituisce le regole del disegno tecnico: proiezioni ortogonali, assonometrie, sezioni e quotatura restano le stesse. Il CAD le applica più in fretta e con più precisione.
:::

## Disegnare in 2D e modellare in 3D

Con il CAD si può lavorare:

- in **2D**, disegnando linee, cerchi e archi su un piano, come su un foglio: si ottengono piante, viste e schemi;
- in **3D**, costruendo un **modello solido** dell'oggetto, che si può ruotare e guardare da ogni lato.

Per modellare in 3D si parte spesso da forme semplici, le **primitive** (parallelepipedo, cilindro, sfera, cono), e le si combina con le **operazioni booleane**:

- **unione**: due solidi diventano uno solo;
- **sottrazione**: un solido «scava» l'altro, per esempio per fare un foro;
- **intersezione**: resta solo la parte in comune.

Altri modi: l'**estrusione**, che trasforma una figura piana in un solido «spingendola» in altezza, e la **rivoluzione**, che fa ruotare una figura attorno a un asse (come al tornio).

Dal modello 3D il programma ricava da solo le **proiezioni ortogonali** e le **assonometrie** per la tavola tecnica.

## Dal modello all'oggetto: la fabbricazione digitale

Il file del modello può guidare direttamente le macchine, grazie al **CAM** (*Computer Aided Manufacturing*). Ci sono due grandi famiglie di lavorazioni:

- **sottrattive**: si parte da un blocco e si **toglie** materiale, come fanno le **frese** e i **torni a controllo numerico (CNC)** o le macchine per il **taglio laser**;
- **additive**: si **aggiunge** materiale, strato dopo strato, solo dove serve: è la **stampa 3D**.

:::sapevi
I laboratori in cui chiunque può usare stampanti 3D, taglio laser e frese si chiamano **FabLab** (laboratori di fabbricazione). Ce ne sono in molte città italiane e anche in alcune scuole.
:::

## Come funziona una stampante 3D

Le stampanti 3D più diffuse, anche a scuola, sono quelle a **filamento** (tecnologia FDM):

1. si disegna il **modello 3D** con il CAD e lo si salva in un formato come l'**STL**, che descrive la superficie con tanti piccoli triangoli;
2. un programma, lo **slicer** («affettatore»), taglia il modello in **strati** orizzontali sottilissimi (di solito 0,1-0,3 mm) e scrive le istruzioni per la macchina;
3. la stampante spinge un **filamento** di plastica dentro un **ugello** caldo, a circa 200 °C, che lo fonde;
4. l'ugello si muove avanti e indietro e deposita la plastica fusa, disegnando il primo strato sul **piano di stampa**;
5. finito uno strato, il piano scende (o l'ugello sale) e si stampa il successivo, finché l'oggetto è completo.

La plastica più usata è il **PLA**, ricavato da piante come il mais o la canna da zucchero.

:::attenzione
La stampante non può depositare il materiale nel vuoto: le parti **a sbalzo** (senza niente sotto) hanno bisogno di **supporti** provvisori, da togliere alla fine. Un buon progettista disegna l'oggetto in modo da usarne il meno possibile.
:::

Per risparmiare materiale e tempo, l'interno degli oggetti di solito non è pieno: lo slicer lo riempie con una struttura leggera a nido d'ape o a griglia (il **riempimento**).

## Altri tipi di stampa 3D

- **A resina** (SLA): un raggio laser o una luce ultravioletta indurisce, strato dopo strato, una resina liquida. È molto precisa: si usa per i gioielli e i modelli dentali.
- **A polvere** (SLS): un laser fonde una polvere di plastica o di **metallo**. Si usa per pezzi di aerei, auto da corsa, protesi in titanio.
- **Edilizia**: grandi stampanti depositano **calcestruzzo** o **terra cruda** per costruire muri e intere case.

## Dove si usa la stampa 3D

- **Prototipi**: si prova un oggetto prima di produrlo in serie.
- **Medicina**: protesi, apparecchi per i denti, modelli degli organi per preparare gli interventi.
- **Ricambi**: pezzi introvabili o fuori produzione.
- **Industria aerospaziale**: pezzi leggerissimi; anche sulla Stazione spaziale internazionale c'è una stampante 3D.
- **Architettura** ed **edilizia**: plastici e vere costruzioni.
- **Scuola** e **FabLab**: per imparare progettando e costruendo.

## La casa stampata in terra cruda

A **Massa Lombarda**, in provincia di Ravenna, un'azienda italiana costruisce stampanti 3D gigantesche, ispirate alla vespa vasaio, un insetto che costruisce il nido impastando terra. Nel **2018** ha stampato **Gaia**, una delle prime case al mondo realizzate con una stampante 3D usando **terra cruda**, paglia e calce presi sul posto.

Nel **2021**, con lo stesso metodo, è stato costruito **TECLA**, un'abitazione a cupola fatta di terra stampata. Sono esempi di **bioedilizia**: la costruzione usa materiali naturali, consuma poca energia e, alla fine della sua vita, può tornare alla terra.

## Mappa concettuale

:::mappa
- Fabbricazione digitale
  - CAD
    - Disegno 2D
    - Modellazione 3D
      - Primitive e operazioni booleane
      - Estrusione e rivoluzione
  - CAM e macchine
    - Sottrattive: fresa, tornio CNC, taglio laser
    - Additive: stampa 3D
  - Stampante a filamento
    - Modello, STL, slicer, strati
    - Ugello caldo e PLA
    - Supporti e riempimento
  - Altre stampe: resina, polvere, edilizia
  - Usi: prototipi, medicina, ricambi, spazio, case
:::
