# Robotica e automazione

Il cancello che si apre da solo, la lavatrice che sceglie quanta acqua usare, l'aspirapolvere che gira per casa evitando i mobili, i bracci meccanici che montano le automobili, i rover su Marte: sono tutti esempi di **automazione** e di **robotica**. In questa tappa scopriamo come una macchina percepisce, decide e agisce, quali robot esistono e che cos'è l'intelligenza artificiale.

## L'automazione

:::definizione Automazione
Uso di macchine e di sistemi di controllo per svolgere un lavoro senza l'intervento continuo dell'uomo.
:::

Ogni sistema automatico ha un **sistema di controllo**, che può essere:

- **ad anello aperto**: esegue le istruzioni senza controllare il risultato. Un tostapane con il timer tosta per il tempo stabilito, anche se il pane brucia.
- **ad anello chiuso** (con **retroazione**, in inglese *feedback*): misura il risultato e si corregge da solo. Il **termostato** misura la temperatura: se fa freddo accende la caldaia, quando la stanza è calda la spegne.

:::chiave
Con la retroazione il sistema controlla continuamente il risultato e corregge il proprio comportamento.
:::

## Che cos'è un robot

Un **robot** è una macchina **programmabile** che può:

1. **percepire** l'ambiente con i **sensori**;
2. **elaborare** le informazioni e **decidere** con un **controllore**;
3. **agire** sull'ambiente con gli **attuatori**.

Molti robot sono anche **autonomi**: lavorano da soli per molto tempo, adattandosi a ciò che succede intorno a loro.

:::sapevi
La parola **robot** fu inventata nel 1920 dallo scrittore ceco Karel Čapek: nella sua commedia *R.U.R.* i robot erano lavoratori artificiali. Viene dalla parola ceca *robota*, «lavoro faticoso».
:::

## Sensori, controllore, attuatori

**Sensori**: trasformano una grandezza fisica in un segnale elettrico.

| Sensore | Che cosa misura |
|---|---|
| Fotoresistenza, fotodiodo | la luce |
| Termistore | la temperatura |
| Sensore a ultrasuoni, a infrarossi | la distanza da un ostacolo |
| Pulsante, finecorsa | il contatto |
| Accelerometro, giroscopio | il movimento e l'inclinazione |
| Telecamera, microfono | immagini e suoni |

**Controllore**: è il «cervello» del robot. Di solito è un **microcontrollore** (un piccolo computer su un solo chip) o un computer di bordo, che esegue un **programma**: legge i sensori, decide e comanda gli attuatori.

**Attuatori**: trasformano i comandi in azioni.

- **motori elettrici** per le ruote;
- **servomotori**, che ruotano esattamente dell'angolo richiesto, per le articolazioni;
- **pistoni** idraulici o pneumatici, per forze grandi;
- **pinze** e ventose per afferrare;
- **LED**, display e altoparlanti per comunicare.

:::esempio
Un robot aspirapolvere: il **sensore** di contatto sente l'urto contro il mobile, il **controllore** decide di girare a destra, i **motori** delle ruote eseguono la curva. Poi il ciclo ricomincia.
:::

## Programmare un robot

Il programma di un robot usa le stesse strutture di ogni algoritmo:

- **sequenza**: «avanza di 20 cm, gira a destra di 90°, avanza di 20 cm»;
- **ripetizione**: «ripeti 4 volte: avanza, gira» (il robot disegna un quadrato);
- **selezione**: «se il sensore vede un ostacolo a meno di 10 cm, fermati e gira; altrimenti avanza».

A scuola si programmano piccoli robot con linguaggi a blocchi, come Scratch, o con schede come **Arduino**, nata a Ivrea nel 2005.

## I tipi di robot

- **Robot industriali**: bracci meccanici che saldano, verniciano, assemblano e spostano pezzi nelle fabbriche, senza stancarsi e con grande precisione. Ogni movimento indipendente di un braccio si chiama **grado di libertà**: il braccio umano, dalla spalla al polso, ne ha sette.
- **Robot di servizio**: aspirapolvere, tosaerba, robot che consegnano pacchi o accompagnano le persone.
- **Robot medici**: aiutano i chirurghi a fare operazioni precise con piccoli tagli; esoscheletri che aiutano a camminare.
- **Robot per l'esplorazione**: **rover** su Marte, robot sottomarini, robot che entrano nei luoghi pericolosi (incendi, crolli, centrali).
- **Droni**: robot volanti per fotografie, controllo dei campi, soccorsi.
- **Robot umanoidi**: hanno una forma simile alla nostra. A Genova è stato sviluppato **iCub**, un robot grande come un bambino che serve a studiare come si impara a muoversi e a riconoscere gli oggetti.

## L'intelligenza artificiale

L'**intelligenza artificiale** (IA) è l'insieme delle tecniche che permettono a un computer di svolgere compiti che sembrano richiedere intelligenza: riconoscere immagini e voci, tradurre, giocare, rispondere a domande, guidare un'auto.

Con l'**apprendimento automatico** (*machine learning*) il computer non segue solo regole scritte da un programmatore, ma **impara da moltissimi esempi**: dopo aver visto migliaia di foto di gatti, riconosce un gatto in una foto nuova.

:::attenzione
L'intelligenza artificiale può sbagliare: può inventare informazioni false, ripetere i pregiudizi presenti negli esempi da cui ha imparato, essere usata per ingannare. Bisogna sempre controllare le sue risposte e usarla in modo responsabile.
:::

:::ponte educazione-civica
Robot e intelligenza artificiale cambiano il lavoro: alcune mansioni ripetitive scompaiono, ne nascono di nuove. Per questo è importante imparare a capire e a usare le tecnologie, e decidere insieme le regole per usarle in modo giusto.
:::

## Mappa concettuale

:::mappa
- Robotica e automazione
  - Automazione
    - Anello aperto
    - Anello chiuso e retroazione
  - Robot
    - Sensori: percepire
    - Controllore: decidere
    - Attuatori: agire
  - Programmazione
    - Sequenza, ripetizione, selezione
  - Tipi
    - Industriali
    - Di servizio e medici
    - Esplorazione e droni
    - Umanoidi
  - Intelligenza artificiale
    - Apprendimento automatico
    - Rischi ed etica
:::
