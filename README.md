# Tecnonauti

App web didattica di **Tecnologia** per la scuola secondaria di primo grado (classi prima, seconda e terza).

Lo studente crea il suo avatar e viaggia nello spazio e nel tempo verso luoghi reali legati agli argomenti: le fornaci di Murano, l'Alessandria di Euclide, la Parigi di Monge, lo studio di Volta… A ogni tappa l'avatar cambia costume, studia la teoria, fa esperimenti interattivi, gioca e affronta una prova finale che gli fa guadagnare un timbro sul passaporto.

> Il nome «Tecnonauti» è provvisorio: si cambia in `configurazione.json` (campo `nomeApp`).

## Che cosa c'è nella Fase 1

- **Avatar** in SVG a livelli (pelle, capelli, occhi, occhiali, abiti) con 5 costumi storici e 5 accessori da sbloccare.
- **Mappa del mondo** illustrata che funziona offline, con filtri per classe e area.
- **Macchina del tempo**, scena d'arrivo con dialogo della guida, **esplorazione** a punti interattivi.
- **Teoria** completa e **versione studio** (punti chiave, definizioni, mappa concettuale, glossario CLIL), stampabili in PDF.
- **Esperimenti e giochi**: Smista, Memory, Laboratorio dei materiali, Circuito elettrico, Costruzioni con riga e compasso, Solido 3D con proiezioni ortogonali e ribaltamento dei piani.
- **Prova finale** con 6 tipi di domanda, riepilogo con codice di controllo, **PDF** da caricare su Classroom e invio facoltativo a un **Foglio Google**.
- **Passaporto** con timbri, livelli, medaglie e accessori. Nessuna classifica tra compagni.
- **Modalità docente** (con PIN) e **modalità LIM**: caratteri grandi, tutte le tappe aperte, animazioni passo passo.
- **Accessibilità**: dimensione del testo, alto contrasto, font Atkinson Hyperlegible e OpenDyslexic, animazioni ridotte, navigazione da tastiera, lettura ad alta voce con frase evidenziata.
- **PWA**: si installa su telefono e computer e funziona anche senza internet.

## Diritti d'autore

**Copyright © 2026 Cinzia Scala e Andrea Giorda. Tutti i diritti riservati.**

L'app si può usare liberamente per studiare e insegnare. Per copiarla, modificarla o ripubblicarla, anche in parte, serve il permesso scritto degli autori. I caratteri e le librerie di terzi mantengono le loro licenze. Tutti i dettagli sono in [LICENZA.md](LICENZA.md).

## Che cosa è cambiato nella Fase 2 (grafica)

- **Stile semi-realistico caldo**: pittura digitale con luci e ombre morbide, pulsanti e schede in rilievo, piccole animazioni al passaggio del mouse e al tocco.
- **Avatar semi-realistico**: 8 toni della pelle, 10 acconciature, 13 colori di capelli, 9 di occhi, lentiggini, fascia o cerchietto; espressioni (sorriso, stupore, concentrazione, gioia) che cambiano nei dialoghi, nei giochi e nelle prove; respiro, battito delle ciglia, saluto, salto di gioia, camminata sulla mappa; 5 costumi ridisegnati con materiali (lino, velluto, cuoio, tessuto tecnico).
- **Scene a livelli** con effetto profondità ed effetti d'ambiente per ogni tappa; macchina del tempo con vortice di luce.
- **Esperimenti più realistici**: elettroni visibili nei fili, vasca con simulazione fisica, solidi 3D in legno o metallo con le proiezioni come ombre, compasso e matita che tracciano con segno di grafite, matita libera con la penna.
- **Premi**: schermata con coriandoli, medaglie e timbri che brillano, barra dei progressi animata.
- **Suoni** sintetizzati e **musica** per epoca (spenta all'inizio), regolabili nelle impostazioni.
- **Tablet, notebook e Chromebook**: teoria accanto alle attività sui tablet in orizzontale, pizzica per ingrandire i disegni, aree da toccare di almeno 44 px, frecce della tastiera nelle animazioni passo passo, qualità grafica che si abbassa da sola sui dispositivi lenti.

## Le tappe

| Classe | Teoria | Disegno |
|---|---|---|
| 1ª | Gli strumenti della preistoria (Ötzi), Il vetro (Murano), La carta (Fabriano), Il legno (Arsenale di Venezia), I metalli (Populonia), Le fibre tessili (Como), La ceramica (Faenza), Le proprietà dei materiali (Leonardo), Il ciclo di vita dei materiali e le 5R (Prato), I rifiuti e il riciclo (Capannori), La gomma (Milano, 1872), I mestieri della tecnologia, Pietra e marmo (Carrara), Il cuoio e la concia (Santa Croce sull'Arno), I materiali del futuro (Trento) | Il foglio e gli strumenti, Costruzioni con riga e compasso (Alessandria), I poligoni regolari (Alhambra), Simmetrie e decorazioni (Ravenna), Misure e scale (Parigi), Le curve policentriche (Campidoglio), Lettering e caratteri (Bodoni), Tassellazioni e moduli (Anagni), Il colore e i pigmenti (Venezia) |
| 2ª | L'agricoltura (Chiaravalle), Gli alimenti e la loro conservazione (Appert), Le materie plastiche (Natta), Costruire (Pantheon), L'allevamento (Tratturo Magno), La casa e gli impianti (Pompei), L'acqua e gli acquedotti (Frontino), La città e il territorio (Pienza), Strutture e ponti (Rialto), La casa ecologica (Bolzano), Le lavorazioni meccaniche (Lumezzane), La sicurezza a casa e a scuola, Leggere l'etichetta (Parma), Costruire contro i terremoti (Messina), Il pane e i cereali (Altamura), Il latte e il formaggio (Parmigiano Reggiano), Pesca e acquacoltura (Mazara del Vallo), L'olio d'oliva (Gallipoli), L'alimentazione equilibrata (Pioppi) | Le proiezioni ortogonali (Monge), Le sezioni dei solidi (Apollonio), Disegnare la casa in pianta (Palladio), La quotatura (Milano, 1921), I solidi composti (Piero della Francesca), Solidi ruotati e inclinati, Il rilievo dal vero, Carte e curve di livello (Firenze), Ombre e chiaroscuro (Bergamo) |
| 3ª | L'elettricità (Volta), Magnetismo e motori (Pacinotti), L'energia (Larderello), Le telecomunicazioni (Marconi), I combustibili fossili (Cortemaggiore), Il computer (Olivetti), Motori e trasporti (Barsanti), Robotica e automazione (Genova), Le macchine semplici (Archimede), Le energie rinnovabili (Trezzo sull'Adda), L'energia nucleare (Fermi), Internet e le reti (Pisa), L'esplorazione spaziale (San Marco 1), Le centrali elettriche (Santa Radegonda), La centrale idroelettrica (Entracque), Energia dal vento (Trapani), Energia dal sole (Priolo Gargallo), Energia dai rifiuti (Brescia), Il coding (Ivrea), L'intelligenza artificiale (Torino), La mobilità sostenibile (Torino), Risparmiare energia (Palermo), Batterie e accumulo dell'energia (Presenzano), Sicurezza in rete (Cagliari) | Le assonometrie (Farish), Lo sviluppo dei solidi (Dürer), La prospettiva (Brunelleschi), CAD e stampa 3D (Massa Lombarda), Il design (Munari) |

Per nascondere una tappa agli studenti (per esempio finché non la si spiega in classe) basta mettere `"visibileStudenti": false` nel suo `tappa.json`: il docente continua a vederla in modalità docente (vedi COME-AGGIUNGERE-CONTENUTI.md).

## Le guide

| Guida | Per chi | Che cosa spiega |
|---|---|---|
| [COME-AGGIUNGERE-CONTENUTI.md](COME-AGGIUNGERE-CONTENUTI.md) | docenti | creare e modificare tappe, quiz, immagini, audio; mostrare o nascondere una tappa |
| [CONFIGURA-RISULTATI.md](CONFIGURA-RISULTATI.md) | docenti | ricevere i risultati delle prove in un Foglio Google |
| [DEPLOY.md](DEPLOY.md) | docenti | pubblicare l'app su GitHub Pages e invitare un collega |
| [DA-VERIFICARE.md](DA-VERIFICARE.md) | docenti | dati e affermazioni dei contenuti da controllare |
| [IMMAGINI-DA-CREARE.md](IMMAGINI-DA-CREARE.md) | docenti | le descrizioni di tutte le scene e le guide da disegnare o generare |
| [CREDITI.md](CREDITI.md) | tutti | licenze di caratteri, librerie e immagini |

## Provare l'app sul proprio computer

Serve [Node.js](https://nodejs.org) (versione LTS). Poi, nella cartella del progetto:

```powershell
npm install
```

```powershell
npm run dev
```

Si apre l'indirizzo **http://localhost:5173**: è l'app, che si aggiorna da sola quando modifichi un file.

Altri comandi utili:

| Comando | A che cosa serve |
|---|---|
| `npm run controlla` | controlla tutti i file dei contenuti e scrive gli errori in italiano |
| `npm test` | esegue i test automatici |
| `npm run build` | costruisce il sito finale nella cartella `dist` |
| `npm run preview` | mostra il sito finale costruito (per provare anche la modalità offline) |
| `npm run immagini` | prepara di nuovo le immagini (lo fanno già `dev` e `build`) |

## Dove si trova che cosa

```
configurazione.json         nome dell'app, PIN di prova, indirizzo dello script dei risultati
testi-interfaccia.json      tutte le scritte dell'interfaccia
content/                    i contenuti (tappe, teoria, quiz, immagini, audio, premi)
  _modello/                 tappa modello commentata, da copiare
  classe-1/, classe-2/, classe-3/
  premi.json                livelli, medaglie, accessori
public/immagini/comuni/     illustrazioni comuni (copertina, mappa, macchina del tempo…)
riferimenti/outfit/         figurini dei costumi: NON vengono pubblicati
apps-script/Codice.gs       script per il Foglio Google dei risultati
scripts/                    preparazione delle immagini e controllo dei contenuti
src/                        il codice dell'app
tests/                      test automatici
```

## Da sapere

- **Il PIN del docente non è una protezione sicura**: si sceglie nei segreti del repository, così non compare nei file (vedi DEPLOY.md), ma chi sa leggere il codice di una pagina web può trovarlo nel sito; separa in modo pratico l'area docente da quella degli studenti. Allo stesso modo, i contenuti delle tappe nascoste sono comunque scaricati dal sito.
- **I progressi restano sul dispositivo** dello studente (nel browser). Cambiando browser o cancellando i dati del sito si perdono.
- **Nessun account e nessun dato inviato** se il docente non attiva il Foglio Google. Con il Foglio attivo, si inviano solo nome, cognome, classe, tappa, punteggio e risposte. Prima di usarlo, verificate l'uso con la scuola (vedi CONFIGURA-RISULTATI.md).
- Le illustrazioni mancanti sono sostituite da **segnaposto** nello stesso stile: l'app funziona anche senza immagini.

## Tecnologie

Vite, React, TypeScript, zod (validazione), three.js (3D, caricato solo quando serve), jsPDF, vite-plugin-pwa. Sito statico, pubblicato con GitHub Actions su GitHub Pages.
