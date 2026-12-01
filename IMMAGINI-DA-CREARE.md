# Immagini da creare

In questo file ci sono **tutte le immagini** che l'app può usare, con una descrizione pronta per ogni scena e ogni guida. Le descrizioni si possono incollare in un generatore di immagini o dare a chi disegna.

Le immagini sono **facoltative**: finché una manca, l'app usa la scena dipinta generica e disegna da sola la guida. Conviene cominciare dalle tappe che spiegate per prime, e spuntare qui le voci man mano che caricate i file.

## Come procedere

1. **Scegliete la tappa** e copiate la descrizione della scena e quella della guida.
2. **Aggiungete lo stile comune** (qui sotto), così tutte le immagini si somigliano.
3. **Generate o disegnate** l'immagine e salvatela con il **nome esatto** indicato (per esempio `sfondo.png`).
4. **Caricatela** nella cartella indicata, con «Add file» → «Upload files» su GitHub (vedi COME-AGGIUNGERE-CONTENUTI.md, paragrafo 8). Non serve ridimensionarla: l'app prepara da sola le versioni per telefono, computer e LIM.
5. **Controllate i punti da esplorare**: aprite la tappa e guardate se i punti luminosi cadono sugli oggetti giusti. Se no, sistemate `x` e `y` nel `tappa.json` della tappa.

### Lo stile comune da aggiungere alle descrizioni

- **Scene:** «Illustrazione digitale dipinta, stile da libro illustrato per ragazzi di 11-14 anni, colori caldi, luce morbida, molti dettagli ma ordinati, inquadratura frontale, formato orizzontale 16:9 (1920 × 1080), nessuna scritta, nessun logo o marchio.»
- **Guide:** «Stesso stile delle scene. Personaggio a figura intera, in piedi, rivolto verso chi guarda, con un'espressione amichevole, su sfondo bianco uniforme, senza ombre a terra, nessuna scritta.»

### Regole da rispettare

- **Le scene sono 16:9.** Tenete gli oggetti nelle posizioni descritte (a sinistra, al centro, a destra, in alto, in basso): lì cadono i punti da esplorare. Lasciate un po' libere le zone in basso a sinistra e in basso a destra, dove compaiono l'avatar e la guida.
- **Le guide hanno lo sfondo bianco**: l'app lo rende trasparente da sola.
- **Nessuna scritta e nessun marchio** nelle immagini: titoli e didascalie li aggiunge l'app.
- **Personaggi storici**: sono rese illustrative «ispirate a», non ritratti (per alcuni, come Euclide, non esistono ritratti).
- **Immagini prese da internet**: solo con licenza libera, scrivendo autore e licenza in CREDITI.md. Se usate un generatore di immagini, controllate che le sue condizioni d'uso permettano di pubblicarle.

## Immagini comuni

Cartella: `public/immagini/comuni/`

- [ ] `copertina.png` – l'immagine della pagina iniziale (orizzontale, circa 16:7, per esempio 1920 × 840): una macchina del tempo fantasiosa di ottone, legno e ingranaggi che attraversa un vortice luminoso; tutto intorno, come finestre su epoche diverse, una fornace di vetrai, un tempio greco, un ponte di pietra, una centrale idroelettrica, un robot e una casa con i pannelli solari; senza personaggi in primo piano e senza scritte.
- [ ] `mappa-mondo.png` – la mappa del mondo illustrata, in stile carta antica dipinta con mari azzurri e terre color pergamena, senza scritte e senza confini politici. Deve essere una proiezione **equirettangolare** che va da 180° Ovest a 180° Est e da 80° Nord a 60° Sud (proporzione circa 2,6 : 1, per esempio 2600 × 1000): così l'app mette i segnaposto al posto giusto. Quasi tutte le tappe sono in Italia, quindi conviene che l'Italia sia ben disegnata.
- [ ] `macchina-del-tempo.png` – la stessa macchina del tempo della copertina, da sola, su sfondo bianco (viene scontornata).
- [ ] `timbro-base.png` – la forma del timbro del passaporto: un cerchio con il bordo dentellato e una cornice interna, come un vecchio timbro postale, su sfondo bianco (viene scontornata e messa in bianco e nero dall'app, che ci disegna sopra il simbolo della tappa).
- [ ] `passaporto.png` – lo sfondo della pagina del passaporto: carta color crema con un leggero motivo geometrico di sicurezza, come le pagine di un passaporto vero, senza scritte, stemmi o simboli di Stato.

## Classe prima (24 tappe)

### 1. Gli strumenti della preistoria — Ghiacciaio del Similaun, Val Senales (Bolzano), Età del rame, circa 3300 a.C.

Cartella: `content/classe-1/preistoria-otzi/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un passo di alta montagna sulle Alpi più di cinquemila anni fa, con neve, rocce e un ghiacciaio sullo sfondo; al centro, appoggiata a una roccia, un'ascia con la lama di rame lucente; a sinistra un piccolo fuoco acceso in un bivacco riparato; a destra una faretra di pelle con frecce dalla punta di selce; in alto il ghiacciaio azzurro.
- [ ] `guida-otzi.png` – un uomo dell'età del rame sui quarantacinque anni, capelli scuri lunghi e barba, berretto di pelliccia, mantello di erba intrecciata sopra vestiti di pelle cuciti, con l'ascia di rame in mano, su sfondo bianco (ispirato alla ricostruzione di Ötzi).

### 2. Il foglio e gli strumenti — Aula di disegno, Una scuola media, Oggi ✱

Cartella: `content/classe-1/foglio-strumenti/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): un'aula luminosa di disegno tecnico; a sinistra, su un banco, un astuccio aperto con matite di durezze diverse e un temperamatite; al centro due squadrette trasparenti, una riga e un compasso su un foglio bianco; a destra un foglio A4 orizzontale con la cornice e il cartiglio disegnati; in alto, appeso al muro, un cartellone con i tipi di linee (continua, tratteggiata, mista).
- [ ] `guida-lucia.png` – Lucia, insegnante di tecnologia sui quarant'anni, capelli castani a caschetto, occhiali rettangolari, maglione e camicia, con una squadra in mano, su sfondo bianco.

### 3. Il vetro — Murano, Venezia, Rinascimento, metà del Quattrocento

Cartella: `content/classe-1/vetro-murano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di una bottega di vetrai di Murano a metà del Quattrocento, calda e luminosa; a sinistra in basso sacchi e ceste di sabbia bianca e di cenere di piante; poco più a destra la grande fornace di mattoni con la bocca arancione del fuoco; al centro-destra, in alto, il banco del vetraio con canne da soffio, pinze e un vaso di vetro appena soffiato; a destra in basso una porta ad arco aperta sulla laguna, con l'acqua e una barca.
- [ ] `guida-barovier.png` – un maestro vetraio veneziano del Quattrocento sui cinquant'anni, capelli corti castano scuro, berretto di panno, veste da lavoro con grembiule di cuoio, con una canna da soffio in mano, su sfondo bianco (ispirato ad Angelo Barovier, di cui non esistono ritratti affidabili).

### 4. Costruzioni con riga e compasso — Alessandria d'Egitto, Età ellenistica, circa 300 a.C. ✱

Cartella: `content/classe-1/riga-compasso-alessandria/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un cortile di Alessandria d'Egitto in età ellenistica, verso il 300 a.C., sotto un cielo azzurro; a sinistra in basso un tavolo di legno con rotoli di papiro, una riga e un compasso; al centro, un po' in alto, il colonnato della grande Biblioteca; al centro in basso un piano coperto di sabbia fine con cerchi, triangoli e un esagono tracciati con un bastoncino; a destra in alto, lontano sul mare, il Faro altissimo sull'isola.
- [ ] `guida-euclide.png` – un matematico greco anziano, capelli ricci grigi e barba, chitone chiaro e mantello (himation), con un compasso e un rotolo di papiro in mano, su sfondo bianco (resa illustrativa: di Euclide non esistono ritratti).

### 5. La carta — Fabriano, Ancona, Medioevo, seconda metà del Duecento

Cartella: `content/classe-1/carta-fabriano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): l'interno di una cartiera medievale lungo un fiume; a sinistra la ruota ad acqua e i magli, al centro il tino con la forma, a destra fogli stesi ad asciugare e una cesta di stracci.
- [ ] `guida-bartolo.png` – Mastro Bartolo, cartaio del Duecento (personaggio inventato), su sfondo bianco.

### 6. Il legno — Arsenale di Venezia, Venezia, Rinascimento, metà del Cinquecento

Cartella: `content/classe-1/legno-arsenale/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): l'Arsenale di Venezia nel Cinquecento; a sinistra un grande tronco tagliato con gli anelli in vista, al centro lo scheletro di una galea sullo scalo, a destra in basso tavole impilate a stagionare, in fondo a destra zattere di tronchi che arrivano sull'acqua.
- [ ] `guida-zuane.png` – Mastro Zuane, maestro d'ascia veneziano (personaggio inventato), su sfondo bianco.

### 7. I metalli — Populonia, Piombino, Età etrusca, V secolo a.C.

Cartella: `content/classe-1/metalli-populonia/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la spiaggia del golfo di Baratti in età etrusca, con l'isola d'Elba all'orizzonte; a sinistra ceste di pietre rossastre (ematite), al centro un piccolo forno di argilla che fuma, a destra in basso un'incudine con martelli, a destra in alto una mensola con oggetti di bronzo.
- [ ] `guida-larth.png` – Larth, fabbro etrusco (personaggio inventato), su sfondo bianco.

### 8. I poligoni regolari — Alhambra, Granada, Regno di Granada, metà del Trecento ✱

Cartella: `content/classe-1/poligoni-alhambra/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una sala dell'Alhambra con pareti di mosaici geometrici; a sinistra un tavolo con una tavoletta, riga e compasso, al centro in alto una grande stella a otto punte, in basso al centro un pavimento a ottagoni e quadrati, a destra uno scorcio del cortile dei Leoni con la fontana.
- [ ] `guida-ibrahim.png` – Ibrahim, maestro dei mosaici del Trecento (personaggio inventato), su sfondo bianco.

### 9. Le fibre tessili — Como, Metà dell'Ottocento

Cartella: `content/classe-1/fibre-como/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una filanda di Como a metà Ottocento, con le finestre sul lago; a sinistra in basso bacinelle d'acqua calda fumante con i bozzoli bianchi, al centro matasse di filo di seta appese, al centro a destra un telaio di legno con l'ordito teso, in alto a destra (come un oggetto «venuto dal futuro») una maglietta colorata appesa con l'etichetta in vista.
- [ ] `guida-teresa.png` – Teresa, giovane filandiera dell'Ottocento con grembiule e capelli raccolti (personaggio inventato), su sfondo bianco.

### 10. La ceramica — Faenza, Ravenna, Rinascimento, fine del Quattrocento

Cartella: `content/classe-1/ceramica-faenza/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una bottega di maiolicaro a Faenza alla fine del Quattrocento; in basso a sinistra una vasca di argilla grigia, al centro un tornio a pedale con un vaso in lavorazione, al centro a destra un forno di mattoni con la bocca accesa, a destra su una mensola piatti e albarelli dipinti di blu, giallo e verde su fondo bianco.
- [ ] `guida-nicolo.png` – Mastro Nicolò, maiolicaro rinascimentale con grembiule sporco d'argilla (personaggio inventato), su sfondo bianco.

### 11. Simmetrie e decorazioni — Basilica di San Vitale, Ravenna, Età bizantina, VI secolo ✱

Cartella: `content/classe-1/simmetrie-ravenna/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): l'interno della basilica di San Vitale a Ravenna con i mosaici d'oro; a sinistra un rosone colorato, al centro in alto due pavoni affrontati e simmetrici, in basso al centro una cornice a greca, a destra un tavolo con ciotole di tessere colorate e una tavoletta con una griglia.
- [ ] `guida-teodoro.png` – Teodoro, mosaicista bizantino con tunica e mantello (personaggio inventato), su sfondo bianco.

### 12. Misure e scale — Osservatorio di Parigi, Parigi, Fine del Settecento, 1799 ✱

Cartella: `content/classe-1/misure-parigi/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una sala dell'Osservatorio di Parigi nel 1799; a sinistra una teca con il regolo di platino del metro, in basso al centro un tavolo con strumenti di misura (righelli, compassi, una bilancia), al centro a destra una grande carta della Francia appesa con il meridiano tracciato, a destra in basso un foglio con il disegno quotato di un tavolo.
- [ ] `guida-delambre.png` – Jean-Baptiste Delambre a cinquant'anni, abito di fine Settecento, su sfondo bianco.

### 13. Le curve policentriche — Piazza del Campidoglio, Roma, Rinascimento, circa 1538 ✱

Cartella: `content/classe-1/curve-campidoglio/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la piazza del Campidoglio a Roma intorno al 1538, ancora in costruzione; al centro il grande ovale tracciato sul terreno con corde e picchetti e la statua equestre di Marco Aurelio, sullo sfondo il palazzo Senatorio con ponteggi di legno, a sinistra un tavolo con compassi e fogli di progetto, a destra un capitello con la voluta a spirale appoggiato a terra.
- [ ] `guida-michelangelo.png` – Michelangelo Buonarroti a sessant'anni circa, barba e capelli ricci scuri e brizzolati, naso schiacciato, veste da lavoro scura, con un grande compasso in mano, su sfondo bianco.

### 14. Le proprietà dei materiali — Corte Vecchia, Milano, Rinascimento, circa 1495

Cartella: `content/classe-1/proprieta-leonardo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una sala della Corte Vecchia di Milano intorno al 1495, trasformata in bottega; al centro un cesto appeso a un filo di ferro sotto un imbuto da cui cade sabbia, a sinistra un'incudine con un martello, a destra un crogiolo su un piccolo fuoco, in alto a destra un quaderno aperto pieno di disegni su un leggio, modelli di macchine di legno sullo sfondo.
- [ ] `guida-leonardo.png` – Leonardo da Vinci a poco più di quarant'anni, capelli lunghi castani e barba curata, veste rosata lunga fino alle ginocchia, con un quaderno in mano, su sfondo bianco.

### 15. Il ciclo di vita dei materiali — Distretto tessile, Prato, Oggi

Cartella: `content/classe-1/ciclo-prato/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): l'interno luminoso di un lanificio di Prato oggi; a sinistra montagne di vecchi maglioni divise per colore (rossi, blu, grigi, verdi), al centro una grande macchina sfilacciatrice, a destra scaffali con matasse di lana colorata, in alto un cartello illustrato con cinque frecce che formano un cerchio.
- [ ] `guida-marta.png` – Marta, tecnica di un lanificio, sui trent'anni, capelli scuri a caschetto, occhiali tondi, camice da laboratorio sopra un maglione colorato, con una matassa di lana in mano, su sfondo bianco.

### 16. I rifiuti e il riciclo — Centro di raccolta, Capannori (Lucca), Dal 2007 a oggi

Cartella: `content/classe-1/rifiuti-capannori/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): un centro di raccolta comunale in campagna, vicino a Lucca, in una giornata di sole; a sinistra una fila di bidoni colorati (marrone, blu, giallo, verde, grigio), al centro un cassone pieno di vecchi elettrodomestici e telefoni, a destra un camion della raccolta, in alto un cartello con un simbolo di riciclo, sullo sfondo colline e campi.
- [ ] `guida-luca.png` – Luca, operatore del centro di raccolta, sui quarant'anni, capelli corti scuri e barba corta, tuta da lavoro con le bande catarifrangenti e guanti, su sfondo bianco.

### 17. La gomma — La prima fabbrica di gomma, Milano, 1872

Cartella: `content/classe-1/gomma-milano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di una piccola fabbrica di gomma a Milano nel 1872, con mattoni a vista e finestroni; a sinistra pani di gomma grezza color crema accatastati; al centro una grande caldaia di ferro per la vulcanizzazione, con un po' di vapore; a destra rotoli di tubi e cinghie di gomma scura; in alto una ruota di bicicletta d'epoca appesa al muro; operai al lavoro ai rulli.
- [ ] `guida-pirelli.png` – un giovane ingegnere milanese dell'Ottocento sui venticinque anni, capelli scuri corti e barba, giacca scura, panciotto e cravattino, con un tubo di gomma arrotolato in mano, su sfondo bianco (ispirato a Giovanni Battista Pirelli, senza marchi).

### 18. I mestieri della tecnologia — Un salone dell'orientamento, Verona, Oggi

Cartella: `content/classe-1/mestieri-tecnologia/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): un grande padiglione luminoso di un salone dell'orientamento, pieno di ragazzi; a sinistra uno stand con un piccolo braccio robotico; al centro un cartellone colorato con tre icone (un campo, una fabbrica, un computer); a destra uno stand con banchi, libri e fogli di scuole superiori; in alto un gruppo di ricercatori in camice attorno a un tavolo con un prototipo; persone di età e provenienze diverse.
- [ ] `guida-giorgia.png` – Giorgia, giovane ingegnera meccatronica sui trent'anni, capelli ricci scuri, maglietta e giacca da lavoro con un badge senza scritte, con un tablet in mano, su sfondo bianco.

### 19. Pietra e marmo — Cave di marmo delle Alpi Apuane, Carrara, 1505

Cartella: `content/classe-1/pietra-carrara/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): le montagne bianche di marmo delle Alpi Apuane nel primo Cinquecento; a sinistra le pareti di una cava a gradoni; al centro cavatori con cunei e mazze davanti al fronte di cava; a destra, in basso, un grande blocco bianco su una slitta di legno trattenuta da funi su un pendio; in alto a destra una piccola bottega di scultore con una statua sbozzata.
- [ ] `guida-michelangelo.png` – uno scultore del Rinascimento sui trent'anni, capelli neri ricci e barba corta, abito da lavoro di panno scuro impolverato di marmo, con uno scalpello e un mazzuolo in mano, su sfondo bianco (ispirato a Michelangelo Buonarroti).

### 20. Lettering e caratteri — Stamperia ducale, Parma, 1790 ✱

Cartella: `content/classe-1/lettering-bodoni/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): una stamperia della fine del Settecento in un palazzo con soffitti alti; a sinistra mobili con tante cassette di legno piene di piccole lettere di metallo; al centro un torchio di legno con un tipografo al lavoro; a destra un tavolo da disegno con fogli, righe e pennini; in alto a destra un grande foglio stampato appeso ad asciugare, con lettere eleganti non leggibili.
- [ ] `guida-bodoni.png` – un tipografo del Settecento sui cinquant'anni, parrucca bianca raccolta dietro la nuca, giacca color vinaccia e panciotto, con una piccola lettera di metallo tra le dita, su sfondo bianco (ispirato a Giambattista Bodoni).

### 21. Tassellazioni e moduli — Cattedrale di Anagni, Anagni, 1231 ✱

Cartella: `content/classe-1/tassellazioni-anagni/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): la cripta medievale di una cattedrale con volte basse e colonne, illuminata da candele; in primo piano un pavimento a mosaico geometrico di marmo rosso, verde e bianco con triangoli, quadrati e una grande ruota centrale; a destra una zona del pavimento a ottagoni e quadrati ancora in costruzione, con pezzi di marmo tagliati sparsi su un panno.
- [ ] `guida-cosma.png` – un maestro marmoraro del Duecento sui quarant'anni, capelli corti scuri e barba, tunica di lana marrone con grembiule di cuoio, un piccolo martello e un tassello di marmo rosso in mano, su sfondo bianco (ispirato ai Cosmati).

### 22. Il colore e i pigmenti — Bottega di un vendecolori, Venezia, 1560 ✱

Cartella: `content/classe-1/colore-venezia/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di una bottega veneziana del Cinquecento affacciata su un canale; a sinistra una finestra ad arco da cui entra un fascio di luce; al centro un banco con ciotole di polveri colorate (gialle, rosse, verdi, blu); a destra un cavalletto con un quadro a metà e, in basso, un mortaio con una pietra azzurra di lapislazzuli; sugli scaffali vasetti e sacchetti.
- [ ] `guida-vettor.png` – un bottegaio veneziano del Rinascimento sui cinquant'anni, capelli corti grigi e barba, berretto di panno, grembiule macchiato di colori, con un pestello in mano, su sfondo bianco (personaggio inventato).

### 23. Il cuoio e la concia — Distretto conciario, Santa Croce sull'Arno, Oggi

Cartella: `content/classe-1/cuoio-santa-croce/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno luminoso di una conceria toscana di oggi; a sinistra in basso una pila di pelli grezze salate su un bancale; al centro grandi botti di legno rotanti con l'acqua che gocciola; a destra pelli tinte di molti colori appese ad asciugare; in alto a destra, oltre una grande vetrata, le vasche rotonde di un depuratore.
- [ ] `guida-simone.png` – un tecnico di conceria sui trentacinque anni, capelli rasati scuri e barba corta, grembiule impermeabile blu, guanti di gomma e stivali, con un pezzo di cuoio in mano, su sfondo bianco (personaggio inventato).

### 24. I materiali del futuro — Laboratorio di ricerca sui materiali, Trento, Oggi

Cartella: `content/classe-1/materiali-trento/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un laboratorio di ricerca moderno con grandi finestre che si aprono sulle montagne del Trentino; a sinistra una lavagna luminosa con schede di materiali; al centro su un banco il telaio nero di una bici in fibra di carbonio; a destra un filo metallico che si raddrizza sopra una tazza di acqua calda e un grande microscopio; su un piedistallo un blocchetto azzurro trasparente di aerogel.
- [ ] `guida-valentina.png` – una ricercatrice sui trent'anni, capelli biondo scuro raccolti, occhiali tondi, camice bianco e guanti blu, con un blocchetto azzurro di aerogel in mano, su sfondo bianco (personaggio inventato).

## Classe seconda (28 tappe)

### 1. Le proiezioni ortogonali — Parigi, Fine del Settecento ✱

Cartella: `content/classe-2/proiezioni-monge/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): Parigi nel 1795, in una giornata chiara; a sinistra un cantiere con impalcature di legno, blocchi di pietra squadrati e un disegno tecnico appoggiato su un cavalletto; al centro in alto un edificio neoclassico con grandi finestre, la scuola dove insegna Monge; a destra lo spigolo di un palazzo in pietra visto di fronte e di lato; in basso, da un lato all'altro, la Senna con un ponte e alcune barche.
- [ ] `guida-monge.png` – un matematico francese della fine del Settecento sui cinquant'anni, capelli corti grigio chiaro, marsina scura, panciotto e fazzoletto al collo, con un foglio di disegno arrotolato e una squadra in mano, su sfondo bianco (ispirato a Gaspard Monge).

### 2. L'agricoltura — Abbazia di Chiaravalle, Milano, Medioevo, Duecento

Cartella: `content/classe-2/agricoltura-chiaravalle/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): campagna lombarda nel Duecento; in basso a sinistra un prato verde coperto da un velo d'acqua che scorre (marcita), al centro un aratro di legno con i buoi, a destra campi coltivati a strisce di colori diversi, in alto a destra l'abbazia di Chiaravalle in mattoni con il campanile.
- [ ] `guida-anselmo.png` – fra' Anselmo, monaco cistercense con l'abito bianco (personaggio inventato), su sfondo bianco.

### 3. Gli alimenti e la loro conservazione — Massy, Parigi, Età napoleonica, 1810

Cartella: `content/classe-2/alimentazione-appert/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il laboratorio di Appert nel 1810; a sinistra grandi pentoloni con bottiglie di vetro tappate immerse nell'acqua bollente, in basso al centro un cesto con verdure, frutta, pane e uova, al centro a destra un pezzo di pane con la muffa su un tavolo, in basso a destra (come un oggetto «venuto dal futuro») una scatola moderna con l'etichetta.
- [ ] `guida-appert.png` – Nicolas Appert, circa sessant'anni, abito dei primi dell'Ottocento con grembiule da cuoco, su sfondo bianco.

### 4. Le materie plastiche — Politecnico di Milano, Milano, Anni Cinquanta, 1954

Cartella: `content/classe-2/plastiche-natta/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un laboratorio di chimica degli anni Cinquanta; a sinistra un grande modellino di molecola a palline e bastoncini, in basso al centro un barile di petrolio, al centro a destra una pressa per lo stampaggio, in basso a destra contenitori e bottiglie di plastica colorata con il triangolo del riciclo.
- [ ] `guida-natta.png` – Giulio Natta a circa cinquant'anni, con il camice e gli occhiali, su sfondo bianco.

### 5. Costruire: materiali e strutture — Pantheon, Roma, Età imperiale romana, II secolo d.C.

Cartella: `content/classe-2/costruire-pantheon/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il cantiere del Pantheon nel II secolo d.C.; in basso a sinistra mucchi di pietre, mattoni e sacchi di pozzolana, al centro a sinistra il pronao con le colonne di granito, al centro in alto la cupola in costruzione con le impalcature di legno, a destra un arco di mattoni sopra una porta.
- [ ] `guida-quinto.png` – Quinto, capomastro romano con tunica (personaggio inventato), su sfondo bianco.

### 6. L'allevamento — Tratturo Magno, Foggia, Metà del Quattrocento

Cartella: `content/classe-2/allevamento-tratturo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il Tratturo Magno in autunno, una larga pista erbosa tra colline; a sinistra in basso un grande gregge di pecore con un cane pastore, al centro un pastore che munge una pecora vicino a un paiolo per il formaggio, a destra in basso un mucchio di lana tosata, in alto a destra (come una visione del futuro) una stalla moderna con le mucche.
- [ ] `guida-matteo.png` – Matteo, pastore abruzzese del Quattrocento con mantello di lana e bastone (personaggio inventato), su sfondo bianco.

### 7. La casa e gli impianti — Pompei, Napoli, Età imperiale romana, 79 d.C.

Cartella: `content/classe-2/impianti-pompei/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): una strada di Pompei nel 79 d.C. con il Vesuvio sullo sfondo; a sinistra una fontana pubblica di pietra con l'acqua che scorre, in basso al centro un tratto di marciapiede aperto con i tubi di piombo, al centro a destra l'ingresso di una casa con una lucerna a olio accesa, a destra in basso un braciere di bronzo.
- [ ] `guida-aulo.png` – Aulo, artigiano romano del piombo con tunica corta e attrezzi (personaggio inventato), su sfondo bianco.

### 8. Le sezioni dei solidi — Perga, Antalya, Età ellenistica, circa 200 a.C. ✱

Cartella: `content/classe-2/sezioni-apollonio/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il cortile di una casa greca a Perga, circa 200 a.C.; a sinistra un tavolo di marmo con coni di legno tagliati in modi diversi, al centro un prisma di legno, a destra in basso una colonna spezzata che mostra la sezione circolare, in alto a destra rotoli di papiro con disegni di curve.
- [ ] `guida-apollonio.png` – Apollonio di Perga, matematico greco anziano con barba e chitone, su sfondo bianco (non esistono ritratti autentici).

### 9. Disegnare la casa in pianta — Villa La Rotonda, Vicenza, Rinascimento, 1570 ✱

Cartella: `content/classe-2/pianta-palladio/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): lo studio di Palladio a Vicenza nel 1570, con dalla finestra la Villa La Rotonda sulla collina; a sinistra uno scaffale con i Quattro libri, al centro in basso un tavolo con una grande pianta simmetrica disegnata, al centro a destra fogli appesi con simboli di porte e finestre, a destra in basso un metro pieghevole di legno e una squadra.
- [ ] `guida-palladio.png` – Andrea Palladio a circa sessant'anni, barba grigia, abito scuro del Cinquecento, su sfondo bianco.

### 10. L'acqua e gli acquedotti — Acquedotto Claudio, Roma, Impero romano, 97 d.C.

Cartella: `content/classe-2/acqua-frontino/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la campagna romana nel 97 d.C.; al centro una lunga fila di alti archi di pietra e mattoni dell'acquedotto che attraversa la pianura; a sinistra, lontano, le montagne con una sorgente; in basso a destra una vasca di pietra dove l'acqua si deposita; a destra, più vicina, una fontana pubblica con una bocca di bronzo da cui esce l'acqua; cielo limpido.
- [ ] `guida-frontino.png` – Sesto Giulio Frontino, senatore romano sui sessant'anni, capelli corti grigi, senza barba, toga bianca con una striscia porpora, con una tavoletta per scrivere in mano, su sfondo bianco.

### 11. La città e il territorio — Piazza Pio II, Pienza (Siena), Rinascimento, 1459

Cartella: `content/classe-2/citta-pienza/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la piazza di Pienza nel 1459, in costruzione; al centro la facciata chiara del duomo con i ponteggi di legno, a sinistra il pozzo di pietra con le colonnine e il palazzo Piccolomini, a destra il palazzo comunale con il loggiato, in alto a destra uno scorcio delle colline della Val d'Orcia con i cipressi; muratori e scalpellini al lavoro.
- [ ] `guida-rossellino.png` – Bernardo Rossellino, architetto fiorentino sui cinquant'anni, capelli corti castani, senza barba, lunga veste rossa e berretto, con un grande foglio di progetto arrotolato sotto il braccio, su sfondo bianco.

### 12. Strutture e ponti — Ponte di Rialto, Venezia, Fine del Cinquecento, 1588-1591

Cartella: `content/classe-2/ponti-rialto/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il Canal Grande a Venezia nel 1588; al centro l'arco di pietra bianca del nuovo Ponte di Rialto in costruzione, con le centine di legno sotto l'arco; a sinistra operai che piantano pali di legno nel fango con un battipalo; a destra il vecchio ponte di legno con la parte centrale mobile; in alto una gru di legno a ruota che solleva un blocco di pietra; gondole e barche sull'acqua.
- [ ] `guida-antonio.png` – Antonio da Ponte, anziano architetto veneziano del Cinquecento, capelli corti bianchi e barba bianca, lunga veste scura con il colletto, con un rotolo di progetto in mano, su sfondo bianco.

### 13. La quotatura — Ufficio tecnico di un'officina meccanica, Milano, 1921 ✱

Cartella: `content/classe-2/quotatura-uni/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): l'ufficio tecnico di un'officina meccanica di Milano nel 1921, una grande sala con finestroni; file di tavoli da disegno inclinati con fogli bianchi e righe; al centro un disegno tecnico con linee di quota e frecce; a sinistra su un tavolo un pezzo di ferro tornito; a destra un calibro e squadre appesi al muro; in alto uno scaffale con grossi libri rilegati.
- [ ] `guida-ernesto.png` – Ernesto, capo disegnatore degli anni Venti, sui cinquant'anni, capelli corti pettinati all'indietro, baffi, occhiali tondi, camicia con le maniche arrotolate e gilet, una matita dietro l'orecchio, su sfondo bianco.

### 14. La casa ecologica — Quartiere di case a basso consumo, Bolzano, Dagli anni Duemila a oggi

Cartella: `content/classe-2/casa-bolzano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un quartiere di Bolzano d'inverno, con la neve e le montagne sullo sfondo; a sinistra una vecchia casa con i muri grigi accanto a una persona che tiene una termocamera; al centro un cantiere dove si incollano pannelli isolanti gialli sulla parete; a destra una casa moderna con il tetto coperto di pannelli solari; in basso a destra, vicino alla porta, una targhetta colorata con le classi energetiche.
- [ ] `guida-sara.png` – Sara, certificatrice energetica sui trentacinque anni, capelli ramati raccolti, giacca imbottita e sciarpa, con una termocamera in mano, su sfondo bianco.

### 15. Le lavorazioni meccaniche — Officina meccanica, Lumezzane (Brescia), Oggi

Cartella: `content/classe-2/lavorazioni-lumezzane/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un'officina meccanica moderna in una valle stretta tra le montagne, con grandi finestre; a sinistra un tornio con un pezzo che gira e i trucioli lucenti; al centro una pressa che stampa cucchiai; a destra un piccolo forno di fonderia con l'ottone fuso arancione; in alto a destra, appesi al muro, occhiali, cuffie e guanti di protezione; su un bancone file di rubinetti e posate.
- [ ] `guida-marco.png` – Marco, tornitore sui quarant'anni, capelli corti castani e barba corta, tuta da lavoro blu, occhiali di protezione sulla fronte, con un calibro in mano, su sfondo bianco.

### 16. La sicurezza a casa e a scuola — Scuola centrale dei Vigili del fuoco, Roma, Oggi

Cartella: `content/classe-2/sicurezza-scuola/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): il corridoio luminoso di una scuola media durante una prova di evacuazione; a sinistra in alto un cartello verde con l'omino che corre verso una porta; al centro, sul muro, una piantina di evacuazione incorniciata; a destra un quadro elettrico grigio chiuso e un estintore rosso appeso con il suo cartello; in alto a destra una cassetta bianca con la croce verde; in fondo una fila ordinata di ragazzi che esce.
- [ ] `guida-anna.png` – Anna, vigile del fuoco sui trent'anni, capelli scuri raccolti, divisa blu con le bande catarifrangenti e il casco sotto il braccio, sorridente, su sfondo bianco (senza stemmi o scritte ufficiali).

### 17. I solidi composti — Casa di Piero della Francesca, Sansepolcro (Arezzo), Rinascimento, circa 1480 ✱

Cartella: `content/classe-2/solidi-piero/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): uno studio del Rinascimento a Sansepolcro, con una finestra che dà sulle colline toscane; a sinistra, su un tavolo di legno, blocchi geometrici di legno chiaro messi insieme (un cubo, un cilindro, un prisma); al centro un leggio con un foglio che mostra tre viste di un solido; a destra un libro aperto con disegni di poliedri; in alto un modello di poliedro appeso a un filo.
- [ ] `guida-piero.png` – Piero della Francesca anziano, capelli corti grigi, senza barba, veste rossa del Quattrocento con il cappuccio a cercine, con un compasso e un foglio in mano, su sfondo bianco.

### 18. Solidi ruotati e inclinati — Scuola politecnica, Parigi, Circa 1800 ✱

Cartella: `content/classe-2/solidi-ruotati/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): una grande aula della Scuola politecnica di Parigi intorno al 1800, con lunghi tavoli di legno e alte finestre; al centro, sulla cattedra, un parallelepipedo di legno girato di sbieco; a sinistra un tavolo da disegno inclinato con squadre e compassi; a destra fogli appesi con proiezioni di solidi e linee di richiamo; in alto il ritratto di un professore in abiti di fine Settecento.
- [ ] `guida-etienne.png` – Étienne, giovane studente francese intorno al 1800, capelli castani corti, giacca a coda di rondine scura con i bottoni dorati, gilet e fazzoletto al collo, con un rotolo di disegni in mano, su sfondo bianco.

### 19. Leggere l'etichetta — Un supermercato, Parma, Oggi

Cartella: `content/classe-2/etichetta-parma/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza marchi né scritte leggibili): il corridoio luminoso di un supermercato; a sinistra uno scaffale di biscotti con una confezione in primo piano girata sul retro; al centro un ingrandimento stilizzato di una tabella di valori nutrizionali; a destra il banco frigo con yogurt e latte; in alto una forma di formaggio stagionato con un bollino tondo generico.
- [ ] `guida-chiara.png` – Chiara, tecnologa alimentare sui trent'anni, capelli lunghi scuri, occhiali tondi, camice bianco e cuffietta in mano, con una confezione di biscotti, su sfondo bianco.

### 20. Il rilievo dal vero — La tua aula, Una scuola media, Oggi ✱

Cartella: `content/classe-2/rilievo-aula/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili): un'aula di scuola media luminosa, con i banchi in file; a sinistra un metro a nastro giallo steso sul pavimento lungo il muro; al centro, su un banco, un blocco con uno schizzo a matita della pianta dell'aula pieno di numeri; a destra la porta socchiusa e due finestre; in alto, appeso alla lavagna, un foglio con la pianta disegnata in scala.
- [ ] `guida-paolo.png` – Paolo, geometra sui cinquant'anni, capelli corti grigi e barba corta, camicia a quadri e gilet da lavoro con tante tasche, un metro a nastro alla cintura e un blocco in mano, su sfondo bianco.

### 21. Costruire contro i terremoti — Messina, La ricostruzione, 1909

Cartella: `content/classe-2/terremoti-messina/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte, con un tono sereno di ricostruzione e senza vittime): Messina nel 1909, una giornata di sole sullo Stretto; al centro un cantiere con una casetta in costruzione dall'ossatura di travi di legno; a sinistra, su un tavolo, un sismografo d'epoca con il rullo di carta; a destra il resto di un muro di pietra con una crepa, già puntellato; in alto il mare dello Stretto e la costa della Calabria; file ordinate di baracche di legno.
- [ ] `guida-giovanni.png` – Giovanni, ingegnere di inizio Novecento sui quarant'anni, capelli scuri corti e barba, camicia bianca con le maniche arrotolate e gilet, con un rotolo di progetti sotto il braccio, su sfondo bianco.

### 22. Il pane e i cereali — Un forno del centro storico, Altamura, Oggi

Cartella: `content/classe-2/pane-altamura/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di un forno tradizionale in un centro storico del Sud Italia, con muri di pietra chiara; a sinistra sacchi di semola gialla; sul muro mazzi di spighe di grano; al centro un grande tavolo di legno con l'impasto che riposa sotto un telo; a destra la bocca accesa di un forno a legna con pagnotte dorate alte a forma di cappello.
- [ ] `guida-nunzio.png` – un fornaio sui sessant'anni, capelli corti grigi e barba, maglietta bianca, grembiule infarinato e una pala da forno di legno in mano, su sfondo bianco (personaggio inventato).

### 23. Carte e curve di livello — Istituto Geografico Militare, Firenze, Oggi ✱

Cartella: `content/classe-2/curve-igm/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): una sala di un palazzo storico fiorentino trasformata in laboratorio di cartografia; a sinistra grandi cassettiere di legno con carte geografiche che spuntano dai cassetti; al centro uno schermo con una montagna disegnata a curve di livello colorate; a destra un plastico in rilievo di una catena di colline su un tavolo; in alto a destra un tavolo da disegno inclinato con righe, squadre e una striscia di carta per i profili.
- [ ] `guida-irene.png` – una cartografa sui quarant'anni, capelli scuri a caschetto, occhiali tondi, maglione verde scuro e una carta topografica arrotolata sotto il braccio, su sfondo bianco (personaggio inventato).

### 24. Il latte e il formaggio — Caseificio del Parmigiano Reggiano, Bibbiano (Reggio Emilia), Oggi

Cartella: `content/classe-2/latte-parmigiano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un caseificio emiliano luminoso con le piastrelle bianche; a sinistra un bidone d'acciaio del latte; al centro-sinistra un impianto di tubi d'acciaio con un termometro; al centro una fila di caldaie di rame a forma di campana rovesciata con il latte che fuma; a destra, attraverso una porta, un magazzino altissimo con migliaia di forme di formaggio dorate sugli scaffali di legno.
- [ ] `guida-ivano.png` – un casaro sui cinquant'anni, testa rasata, camice e grembiule bianchi, stivali di gomma bianchi, con un lungo attrezzo per rompere la cagliata in mano, su sfondo bianco (personaggio inventato).

### 25. Pesca e acquacoltura — Porto peschereccio, Mazara del Vallo, Oggi

Cartella: `content/classe-2/pesca-mazara/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un porto peschereccio siciliano all'alba con il cielo rosa; a sinistra un peschereccio colorato con le reti arrotolate a poppa; al centro il mare aperto con i gabbiani; a destra, al largo, alcune gabbie circolari di un allevamento di pesci; in primo piano, sulla banchina, casse di gamberi rossi e pesci coperti di ghiaccio.
- [ ] `guida-giusi.png` – una biologa marina sui trent'anni, capelli neri lunghi legati sotto un berretto, giacca impermeabile gialla e un tablet in mano, su sfondo bianco (personaggio inventato).

### 26. Ombre e chiaroscuro — Scuola serale di disegno, Bergamo, 1890 ✱

Cartella: `content/classe-2/ombre-bergamo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un'aula di una scuola serale di disegno di fine Ottocento, di sera; a sinistra una finestra alta con la luce arancione del tramonto sulla città alta di una città lombarda; al centro una lampada a petrolio accesa su un banco; sulla parete tavole disegnate con ombre geometriche di solidi; a destra un cubo e una sfera di gesso bianco su un tavolino, con le loro ombre; artigiani in grembiule chini sui fogli.
- [ ] `guida-fiorenzo.png` – un insegnante di disegno di fine Ottocento sui sessant'anni, capelli corti grigi, barba ben curata, occhiali tondi, giacca scura con panciotto e un fiocco al collo, con una riga e una matita in mano, su sfondo bianco (personaggio inventato).

### 27. L'olio d'oliva — Frantoio, Gallipoli, Oggi

Cartella: `content/classe-2/olio-gallipoli/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di un frantoio moderno del Salento, con un grande portone aperto da cui si vedono olivi secolari e un mare azzurro; a sinistra cassette piene di olive verdi e nere; al centro le macchine d'acciaio del frangitore e della gramola; a destra un tavolo con bottiglie e bicchierini per l'assaggio e, fuori, un mucchio scuro di sansa.
- [ ] `guida-rocco.png` – un frantoiano sui cinquant'anni, capelli corti scuri, viso abbronzato, camicia a quadri con le maniche arrotolate e grembiule verde, con una bottiglia di olio verde in mano, su sfondo bianco (personaggio inventato).

### 28. L'alimentazione equilibrata — Pioppi, Pollica, Oggi

Cartella: `content/classe-2/alimentazione-pioppi/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un piccolo paese di pescatori del Cilento in una giornata di sole; a sinistra un cesto di verdure dell'orto su un muretto; al centro, sotto un pergolato di vite, una lunga tavola apparecchiata con pane, olio, legumi, insalata, pesce azzurro e frutta, con una bilancia da cucina; a destra la spiaggia con le barche colorate tirate a riva e, sulle colline, gli olivi.
- [ ] `guida-carmela.png` – una dietista sui quarant'anni, capelli neri ricci, camice bianco aperto su una maglia colorata, con un cestino di frutta in mano, su sfondo bianco (personaggio inventato).

## Classe terza (29 tappe)

### 1. L'elettricità — Como, 1800, l'invenzione della pila

Cartella: `content/classe-3/elettricita-volta/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): lo studio di uno scienziato a Como all'inizio dell'Ottocento, con pareti di legno e scaffali di strumenti; a sinistra, un po' in alto, una pila di dischi di metallo alternati a dischetti di cartone su un tavolo; accanto, appena più a destra e più in basso, una bottiglia di Leida di vetro; sopra il tavolo, a sinistra in alto, un rotolo di filo di rame appeso; a destra in alto una finestra aperta sul lago di Como, con le montagne.
- [ ] `guida-volta.png` – uno scienziato italiano del primo Ottocento sui cinquantacinque anni, capelli ricci grigi, frac scuro, panciotto e cravatta bianca, con una piccola pila di dischi di metallo in mano, su sfondo bianco (ispirato ad Alessandro Volta).

### 2. Magnetismo e motori elettrici — Università di Pisa, Pisa, Metà dell'Ottocento, 1860

Cartella: `content/classe-3/magnetismo-pacinotti/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il gabinetto di fisica dell'Università di Pisa verso il 1860; a sinistra in basso una calamita a ferro di cavallo con la limatura di ferro su un foglio, al centro a sinistra una bussola su un tavolo, al centro a destra la «macchinetta» di Pacinotti (un anello di ferro avvolto di filo di rame tra due calamite, con una manovella), a destra in alto una grande bobina di filo di rame.
- [ ] `guida-pacinotti.png` – Antonio Pacinotti a circa vent'anni, abito scuro dell'Ottocento, su sfondo bianco.

### 3. L'energia e le sue fonti — Larderello, Pomarance, Inizio del Novecento, 1904

Cartella: `content/classe-3/energia-larderello/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la valle di Larderello nel 1904; a sinistra getti di vapore bianco che escono dal terreno (soffioni), al centro in basso un capannone con una dinamo e cinque lampadine accese, in alto a destra il cielo con il sole, a destra in basso un mucchio di carbone vicino a una vecchia caldaia.
- [ ] `guida-ginori-conti.png` – Piero Ginori Conti a circa trent'anni, con baffi e abito elegante d'inizio Novecento, su sfondo bianco.

### 4. Le telecomunicazioni — Villa Griffone, Sasso Marconi, Fine dell'Ottocento, 1895

Cartella: `content/classe-3/telecomunicazioni-marconi/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la soffitta di Villa Griffone nel 1895; a sinistra un tavolo con un tasto del telegrafo, al centro in alto un'antenna che esce dalla finestra verso le colline bolognesi, al centro a destra il ricevitore di Marconi con bobine e batterie, in alto a destra (come un oggetto «venuto dal futuro») uno smartphone appoggiato su una mensola.
- [ ] `guida-marconi.png` – Guglielmo Marconi a ventun anni, abito di fine Ottocento, su sfondo bianco.

### 5. Le assonometrie — Università di Cambridge, Cambridge, Primo Ottocento, 1822 ✱

Cartella: `content/classe-3/assonometrie-farish/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un'aula universitaria di Cambridge nel 1822; a sinistra un tavolo con modellini di macchine in legno e ottone, al centro in alto un grande foglio appeso con il disegno isometrico di una macchina, a destra in basso un tavolo da disegno con squadre e matite, a destra in alto una finestra gotica sul cortile.
- [ ] `guida-farish.png` – William Farish, circa sessant'anni, abito scuro dei primi dell'Ottocento con la toga accademica, su sfondo bianco.

### 6. Lo sviluppo dei solidi — Norimberga, Rinascimento, 1525 ✱

Cartella: `content/classe-3/sviluppo-durer/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la bottega di Dürer a Norimberga nel 1525; a sinistra un leggio con un grande libro aperto su una pagina con lo sviluppo di un cubo, in basso al centro un cubo di carta mezzo aperto su un tavolo, al centro a destra una botte e un imbuto di latta, in basso a destra forbici, colla e fogli ritagliati.
- [ ] `guida-durer.png` – Albrecht Dürer a circa cinquant'anni, capelli lunghi e barba, abito tedesco del primo Cinquecento, su sfondo bianco.

### 7. I combustibili fossili — Cortemaggiore, Piacenza, Dopoguerra, 1949

Cartella: `content/classe-3/fossili-cortemaggiore/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la campagna di Cortemaggiore nel 1949; a sinistra in basso una cassetta con una «carota» di roccia estratta dal pozzo, al centro una grande torre di trivellazione di acciaio con una fiamma di gas, a destra all'orizzonte le ciminiere di una raffineria, in alto a destra un cielo un po' velato di fumo.
- [ ] `guida-mattei.png` – Enrico Mattei a circa quarant'anni, in giacca e cravatta con l'elmetto da cantiere in mano, su sfondo bianco.

### 8. Il computer — Ivrea, Torino, Anni Sessanta, 1965

Cartella: `content/classe-3/computer-olivetti/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un laboratorio dell'Olivetti a Ivrea nel 1965, con grandi vetrate sul verde; a sinistra su una scrivania una macchina simile a una grande calcolatrice da tavolo con il rotolo di carta, al centro in alto una lavagna con colonne di 0 e 1, a destra in basso schede magnetiche su un tavolo, in alto a destra (come un oggetto «venuto dal futuro») un computer portatile di oggi.
- [ ] `guida-perotto.png` – Pier Giorgio Perotto a circa trentacinque anni, camicia, cravatta e occhiali, su sfondo bianco.

### 9. Motori e trasporti — Firenze, Metà dell'Ottocento, 1853

Cartella: `content/classe-3/motori-barsanti/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un'officina-laboratorio a Firenze nel 1853, con la cupola del Duomo dalla finestra; a sinistra un cilindro di metallo con un pistone e una ruota, in basso al centro una vecchia macchina a vapore in disuso, al centro a destra un tavolo con un plico sigillato con la ceralacca, in basso a destra (come una visione del futuro) un tram elettrico moderno.
- [ ] `guida-barsanti.png` – Eugenio Barsanti, giovane sacerdote dell'Ottocento con la tonaca nera, su sfondo bianco.

### 10. Robotica e automazione — Laboratorio di robotica, Genova, Oggi

Cartella: `content/classe-3/robotica-genova/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un moderno laboratorio di robotica con grandi vetrate sul mare e sulle colline; a sinistra un piccolo robot umanoide che cerca di afferrare una pallina rossa, al centro in basso un tavolo con sensori, cavi e schede elettroniche, al centro a destra un braccio robotico industriale arancione, a destra uno schermo con un programma a blocchi colorati.
- [ ] `guida-sara.png` – Sara, giovane ingegnera robotica con camice e occhiali (personaggio inventato), su sfondo bianco.

### 11. La prospettiva — Battistero di San Giovanni, Firenze, Primo Quattrocento, circa 1415 ✱

Cartella: `content/classe-3/prospettiva-brunelleschi/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la piazza tra il Duomo e il Battistero di Firenze intorno al 1415; a sinistra un uomo che tiene una piccola tavola dipinta e uno specchio, al centro il Battistero ottagonale di marmo bianco e verde, in basso a destra un pavimento a scacchi che fugge in profondità, a destra l'angolo di una casa medievale.
- [ ] `guida-brunelleschi.png` – Filippo Brunelleschi a circa quarant'anni, quasi calvo, con il lucco (la veste lunga fiorentina), su sfondo bianco.

### 12. Le macchine semplici — Porto di Siracusa, Siracusa, Età ellenistica, circa 240 a.C.

Cartella: `content/classe-3/macchine-archimede/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): il porto di Siracusa intorno al 240 a.C., mare azzurro e luce mediterranea; al centro una grande nave greca tirata a secco sulla spiaggia, con un sistema di funi e carrucole di legno legato a un palo; a sinistra una lunga trave usata come leva sopra un masso; a destra una rampa di legno inclinata con un carico; sullo sfondo le mura e i templi della città.
- [ ] `guida-archimede.png` – Archimede, anziano scienziato greco, capelli ricci grigi e barba, tunica e mantello chiari, con un compasso in una mano e una tavoletta nell'altra, su sfondo bianco.

### 13. Le energie rinnovabili — Centrale idroelettrica Taccani, Trezzo sull'Adda (Milano), Inizio del Novecento, 1906

Cartella: `content/classe-3/rinnovabili-trezzo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): la centrale idroelettrica sull'Adda nel 1906, un edificio di pietra chiara con grandi finestre ad arco e torrette, sotto i ruderi di un castello medievale su un'ansa del fiume; a sinistra, attraverso una finestra, le grandi turbine e gli alternatori verdi; il fiume che scorre in primo piano; in alto a destra il sole tra le nuvole; alberi mossi dal vento sulla riva.
- [ ] `guida-giuseppe.png` – Giuseppe, ingegnere di inizio Novecento sui quarant'anni, capelli corti scuri e barba curata, camicia bianca, gilet e cravatta, con un taccuino in mano, su sfondo bianco.

### 14. L'energia nucleare — Istituto di Fisica di via Panisperna, Roma, Anni Trenta, 1934

Cartella: `content/classe-3/nucleare-panisperna/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte): un laboratorio di fisica degli anni Trenta a Roma, con banchi di legno, strumenti di ottone e vetro e un lungo corridoio; a sinistra una piccola sorgente di neutroni dentro un blocco di paraffina; al centro un contatore Geiger con il quadrante; a destra, fuori dalla finestra, una fontana con i pesci rossi in un giardino; in alto una lavagna con lo schema di un atomo.
- [ ] `guida-fermi.png` – Enrico Fermi a trentatré anni, capelli scuri corti un po' radi sulla fronte, senza barba, camice da laboratorio grigio sopra giacca e cravatta, sorridente, con un piccolo cilindro metallico in mano, su sfondo bianco.

### 15. Internet e le reti — Centro di calcolo del CNR, Pisa, 30 aprile 1986

Cartella: `content/classe-3/internet-pisa/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): il centro di calcolo di un istituto di ricerca a Pisa nel 1986; a sinistra file di grandi armadi di computer con nastri magnetici; al centro un terminale con lo schermo verde e una tastiera, circondato da ricercatori che guardano; a destra, dalla finestra, un'antenna parabolica rivolta al cielo; in basso a destra un cartello con il disegno di un lucchetto.
- [ ] `guida-giulia.png` – Giulia, ricercatrice informatica degli anni Ottanta sui trent'anni, capelli lunghi castani, occhiali tondi, maglione colorato e camice aperto, con un floppy disk in mano, su sfondo bianco.

### 16. CAD e stampa 3D — Laboratorio di stampa 3D, Massa Lombarda (Ravenna), Oggi ✱

Cartella: `content/classe-3/cad-stampa3d/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un laboratorio luminoso in mezzo ai campi della Romagna, oggi; a sinistra un computer con un modello 3D colorato sullo schermo; al centro, su un tavolo, una piccola stampante 3D che stampa un oggetto arancione; a destra, all'aperto, una grande stampante a traliccio che deposita strati di terra cruda formando il muro curvo di una casetta; in alto uno scaffale con oggetti stampati.
- [ ] `guida-nico.png` – Nico, giovane maker sui venticinque anni, capelli ricci scuri, occhiali rettangolari, maglietta e grembiule da laboratorio, con un oggetto stampato in 3D in mano, su sfondo bianco.

### 17. L'esplorazione spaziale — Base di lancio di Wallops Island, Virginia, 15 dicembre 1964

Cartella: `content/classe-3/spazio-sanmarco/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né bandiere né marchi): una base di lancio sulla costa nel 1964, in una giornata limpida d'inverno; al centro un razzo bianco e sottile sulla rampa; a sinistra, su un tavolo, un piccolo satellite sferico con le antenne; in alto a destra il cielo azzurro con il disegno leggero di un'orbita; a destra una sala di controllo con pannelli di strumenti e lucine.
- [ ] `guida-broglio.png` – un ingegnere italiano degli anni Sessanta sui cinquant'anni, capelli corti grigi, occhiali, camicia bianca e cravatta sotto una giacca, con un taccuino in mano, su sfondo bianco (ispirato a Luigi Broglio, senza divise né stemmi).

### 18. Il design — Lo studio di un designer, Milano, Anni Cinquanta, 1954 ✱

Cartella: `content/classe-3/design-munari/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): lo studio luminoso di un designer milanese negli anni Cinquanta; a sinistra un grande tavolo con schizzi, matite e modellini di cartone; al centro una sedia di legno moderna con un disegno delle misure del corpo appeso al muro dietro; a destra una lampada a forma di sfera fatta di maglia elastica bianca; sopra uno scaffale un piccolo premio dorato a forma di compasso; sculture leggere appese al soffitto che girano con l'aria.
- [ ] `guida-munari.png` – un artista e designer milanese degli anni Cinquanta sui quarantacinque anni, capelli corti castani pettinati all'indietro, sorriso ironico, maglione a collo alto e giacca, con un filo di ferro piegato in mano, su sfondo bianco (ispirato a Bruno Munari).

### 19. Le centrali elettriche — Centrale di Santa Radegonda, Milano, 1883

Cartella: `content/classe-3/centrali-milano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno di una centrale elettrica del 1883 in un edificio storico di Milano; a sinistra caldaie di mattoni con le bocche del fuoco aperte e mucchi di carbone; al centro grandi dinamo con le cinghie di trasmissione; a destra cavi che escono da una finestra verso i tetti della città e le guglie di una cattedrale gotica; in basso a destra il fumo grigio di un camino.
- [ ] `guida-colombo.png` – un ingegnere milanese dell'Ottocento sui cinquant'anni, capelli corti brizzolati e barba curata, redingote scura, panciotto e cravatta, con un taccuino in mano, su sfondo bianco (ispirato a Giuseppe Colombo).

### 20. La centrale idroelettrica — Centrale idroelettrica di Entracque, Entracque, Oggi

Cartella: `content/classe-3/idroelettrica-entracque/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): una valle delle Alpi con le cime innevate; in alto a sinistra un lago azzurro chiuso da un'alta diga ad arco di cemento; al centro grossi tubi d'acciaio che scendono lungo il pendio; in basso a destra l'ingresso di una caverna illuminata con una turbina e un secondo lago più piccolo.
- [ ] `guida-elena.png` – una tecnica di centrale sui trentacinque anni, capelli castani raccolti, casco bianco in mano, giacca da lavoro blu con bande riflettenti, su sfondo bianco (personaggio inventato).

### 21. Energia dal vento — Saline di Trapani e Paceco, Trapani, Oggi

Cartella: `content/classe-3/eolica-trapani/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): le saline di una costa siciliana al tramonto, con vasche d'acqua rosa e bianche e cumuli di sale; a sinistra un vecchio mulino a vento di pietra con le pale di legno; sulle colline lontane, al centro, una fila di aerogeneratori bianchi; a destra il mare aperto con altre pale all'orizzonte.
- [ ] `guida-rosalia.png` – un'ingegnera sui trent'anni, capelli neri ricci, occhiali tondi, giubbotto da lavoro arancione con casco sotto il braccio e un tablet in mano, su sfondo bianco (personaggio inventato).

### 22. Energia dal sole — Centrale solare Archimede, Priolo Gargallo, Oggi

Cartella: `content/classe-3/solare-priolo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): una pianura assolata della Sicilia orientale con il mare sullo sfondo; a sinistra lunghe file di specchi curvi parabolici con un tubo luminoso al centro; a destra un campo di pannelli fotovoltaici blu scuro; in alto un sole forte in un cielo limpido; sullo sfondo, a destra, il tetto di una casa con alcuni pannelli e un collettore solare.
- [ ] `guida-giorgio.png` – un tecnico degli impianti solari sui quarant'anni, capelli rasati e barba corta, polo azzurra, cappellino da sole e guanti da lavoro alla cintura, su sfondo bianco (personaggio inventato).

### 23. Energia dai rifiuti — Termovalorizzatore di Brescia, Brescia, Oggi

Cartella: `content/classe-3/rifiuti-brescia/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): l'interno e l'esterno di un moderno termovalorizzatore; a sinistra una grande fossa piena di sacchi di rifiuti con una benna gialla appesa a un carroponte; al centro la bocca di un forno con fiamme arancioni e i tubi di una caldaia; in alto a destra un camino alto e sottile con un fumo quasi invisibile; in basso a destra grossi tubi isolati che si allontanano verso i palazzi di una città.
- [ ] `guida-matteo.png` – un ingegnere ambientale sui trent'anni, capelli corti castano chiaro, occhiali rettangolari, gilet ad alta visibilità sopra una camicia e casco bianco, su sfondo bianco (personaggio inventato).

### 24. Il coding — Laboratorio di programmazione, Ivrea, Oggi

Cartella: `content/classe-3/coding-ivrea/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un laboratorio luminoso dentro un edificio industriale del Novecento con grandi vetrate e mattoni rossi; a sinistra una lavagna con un diagramma di flusso disegnato a gesso; al centro, sul pavimento a scacchi, un piccolo robot su ruote; a destra scrivanie con schermi pieni di blocchi colorati e righe di codice; in basso a destra un secondo robot fermo contro un muretto di cartone.
- [ ] `guida-marta.png` – una programmatrice sui trent'anni, capelli rossi a caschetto, occhiali rettangolari, felpa grigia con le maniche arrotolate e un computer portatile sotto il braccio, su sfondo bianco (personaggio inventato).

### 25. L'intelligenza artificiale — Laboratorio di intelligenza artificiale, Torino, Oggi

Cartella: `content/classe-3/ia-torino/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un laboratorio di ricerca moderno con grandi finestre sui tetti di una città e sulle montagne lontane; a sinistra uno schermo grande con grafici a punti colorati; al centro un nastro trasportatore su cui scorrono mele, limoni e arance sotto una piccola telecamera; a destra armadi di server con lucine blu; in basso a destra una mela verde isolata sotto una lampada.
- [ ] `guida-davide.png` – un ricercatore sui trentacinque anni, capelli neri ricci e barba corta, maglione blu sopra una camicia, badge al collo e un tablet in mano, su sfondo bianco (personaggio inventato).

### 26. La mobilità sostenibile — Lingotto, Torino, Oggi

Cartella: `content/classe-3/mobilita-torino/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un viale di una grande città del Nord Italia con le montagne innevate sullo sfondo e il lungo edificio di una vecchia fabbrica di automobili con una pista sul tetto; in basso a sinistra una coda di automobili; al centro un tram arancione e un autobus elettrico; a destra una colonnina di ricarica con un'auto elettrica collegata e una stazione di biciclette in condivisione accanto a una pista ciclabile.
- [ ] `guida-federica.png` – un'ingegnera dei trasporti sui quarant'anni, capelli castani lunghi, occhiali rettangolari, giacca blu e casco da bici sotto il braccio, su sfondo bianco (personaggio inventato).

### 27. Risparmiare energia — Un appartamento in città, Palermo, Oggi

Cartella: `content/classe-3/bolletta-palermo/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): la cucina e il soggiorno di un appartamento luminoso di una città del Sud Italia, con una finestra sui tetti e sul mare; a sinistra una lampada accesa; al centro un tavolo con un foglio di bolletta; più a destra un frigorifero con l'etichetta colorata delle classi energetiche e una lavatrice; in basso a destra un televisore con una ciabatta elettrica e il suo interruttore; vicino alla porta la cassetta del contatore.
- [ ] `guida-salvatore.png` – un consulente per il risparmio energetico sui quarantacinque anni, capelli corti neri, barba corta, occhiali rettangolari, camicia azzurra e gilet blu, con un tablet in mano, su sfondo bianco (personaggio inventato).

### 28. Batterie e accumulo dell'energia — Centrale di pompaggio, Presenzano, Oggi

Cartella: `content/classe-3/accumulo-presenzano/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte né marchi): un paesaggio di colline e montagne del Centro-Sud Italia a mezzogiorno; a sinistra un paese con i tetti coperti di pannelli solari; in basso al centro una casa con un armadietto bianco della batteria accanto al muro; in alto a destra, in cima a un monte, un lago artificiale con la diga e grandi tubi d'acciaio che scendono fino a un secondo lago e a un edificio della centrale ai piedi del monte; in basso a destra un serbatoio cilindrico bianco per l'idrogeno.
- [ ] `guida-beatrice.png` – un'ingegnera elettrica sui trent'anni, capelli castani a caschetto, casco bianco e giubbotto ad alta visibilità sopra una felpa blu, con un tablet in mano, su sfondo bianco (personaggio inventato).

### 29. Sicurezza in rete — Una scuola media, Cagliari, Oggi

Cartella: `content/classe-3/sicurezza-cagliari/immagini/`

- [ ] `sfondo.png` – la scena (16:9, senza scritte leggibili né marchi): un'aula luminosa di una scuola media di oggi in una città sul mare, con una finestra da cui si vedono palme e il golfo; a sinistra uno zaino aperto con un telefono; al centro uno schermo con un grande lucchetto disegnato; in alto, sulla lavagna interattiva, un fumetto di messaggio con un punto esclamativo rosso; a destra un cartellone colorato fatto dalla classe con disegni di cuori e di scudi.
- [ ] `guida-elisa.png` – un'esperta di sicurezza informatica sui trentacinque anni, capelli lunghi neri, occhiali rettangolari, felpa grigia con il cappuccio e badge al collo, con un portatile sotto il braccio, su sfondo bianco (personaggio inventato).

✱ = tappa di disegno.
