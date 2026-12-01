// Elenchi di valori ammessi nei file dei contenuti.
// Quando si aggiunge un nuovo outfit, accessorio, solido o costruzione nel codice,
// va aggiunto anche qui: così la validazione lo riconosce.

export const OUTFIT = [
  'contemporaneo-laboratorio',
  'rinascimento',
  'grecia-antica',
  'settecento',
  'ottocento',
] as const;
export type IdOutfit = (typeof OUTFIT)[number];
export const OUTFIT_PREDEFINITO: IdOutfit = 'contemporaneo-laboratorio';

export const ACCESSORI = ['occhiali-protettivi', 'casco', 'zaino', 'cappello-esploratore', 'compasso-oro'] as const;
export type IdAccessorio = (typeof ACCESSORI)[number];

export const MATERIE = [
  'storia',
  'geografia',
  'scienze',
  'matematica',
  'arte',
  'italiano',
  'inglese',
  'musica',
  'educazione-civica',
  'educazione-fisica',
] as const;
export type Materia = (typeof MATERIE)[number];

export const NOMI_MATERIE: Record<Materia, string> = {
  storia: 'Storia',
  geografia: 'Geografia',
  scienze: 'Scienze',
  matematica: 'Matematica',
  arte: 'Arte e immagine',
  italiano: 'Italiano',
  inglese: 'Inglese',
  musica: 'Musica',
  'educazione-civica': 'Educazione civica',
  'educazione-fisica': 'Educazione fisica',
};

export const SOLIDI = [
  'cubo',
  'parallelepipedo',
  'prisma-triangolare',
  'prisma-esagonale',
  'piramide-quadrata',
  'cilindro',
  'cono',
  'casetta',
] as const;
export type IdSolido = (typeof SOLIDI)[number];

export const COSTRUZIONI = [
  'asse-segmento',
  'triangolo-equilatero',
  'esagono-regolare',
  'bisettrice-angolo',
  'quadrato-lato',
  'pentagono-regolare',
  'ovale-asse-maggiore',
  'ovale-asse-minore',
  'ovolo',
  'spirale-due-centri',
  'ottagono-regolare',
] as const;
export type IdCostruzione = (typeof COSTRUZIONI)[number];

export const VISTE_ASSONOMETRIA = ['isometrica', 'cavaliera', 'monometrica'] as const;

export const STANZE = ['soggiorno', 'cucina', 'corridoio', 'camera', 'cameretta', 'bagno'] as const;

export const TRASFORMAZIONI =['assiale-verticale', 'assiale-orizzontale', 'centrale', 'rotazione', 'traslazione'] as const;

export const FIGURE = ['triedro', 'pila-volta', 'circuito-semplice', 'fornace', 'compasso'] as const;
export type IdFigura = (typeof FIGURE)[number];

export const SIMBOLI_TIMBRO = [
  'vetro',
  'compasso',
  'cubo',
  'fulmine',
  'ingranaggio',
  'foglia',
  'casa',
  'stella',
  'carta',
  'legno',
  'martello',
  'poligono',
  'spiga',
  'barattolo',
  'molecola',
  'arco',
  'assi',
  'sole',
  'onda',
  'calamita',
  'sviluppo',
  'filo',
  'vaso',
  'simmetria',
  'metro',
  'pecora',
  'rubinetto',
  'sezione',
  'pianta',
  'petrolio',
  'chip',
  'motore',
  'robot',
  'prospettiva',
  'ovale',
  'ciclo',
  'molla',
  'bidone',
  'acquedotto',
  'citta',
  'ponte',
  'quota',
  'leva',
  'eolica',
  'atomo',
  'rete',
  'stampante',
  'pneumatico',
  'termometro',
  'tornio',
  'cartello',
  'blocchi',
  'razzo',
  'lampada',
  'selce',
  'squadra',
  'casco',
  'etichetta',
  'sismografo',
  'rilievo',
  'rotazione',
  'ciminiera',
  'diga',
  'mulino',
  'pannello',
  'fiamma',
  'codice',
  'cervello',
  'scalpello',
  'pennino',
  'tassello',
  'pagnotta',
  'pesce',
  'formaggio',
  'livello',
  'bicicletta',
  'presa',
  'batteria',
  'lucchetto',
  'oliva',
  'piatto',
  'ombra',
  'tavolozza',
  'scarpa',
  'grafene',
] as const;
export type SimboloTimbro = (typeof SIMBOLI_TIMBRO)[number];

export const BLOCCHI_TEORIA = ['chiave', 'definizione', 'mappa', 'sapevi', 'ponte', 'attenzione', 'esempio'] as const;
export type TipoBlocco = (typeof BLOCCHI_TEORIA)[number];

export const STRUTTURE_PONTE = ['trave', 'reticolare', 'arco', 'sospeso', 'strallato'] as const;
export const TAVOLE_QUOTATURA = ['piastra', 'squadra', 'perno'] as const;
export const MOTORI_TERMICI = ['due-tempi', 'quattro-tempi-benzina', 'quattro-tempi-diesel'] as const;
export const TIPI_CENTRALE = ['termoelettrica', 'idroelettrica', 'eolica', 'solare', 'rifiuti'] as const;
