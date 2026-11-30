// Registro degli outfit: nome, descrizione e colori.
// I disegni a livelli sono in src/avatar2/outfit2.tsx. Per aggiungere un outfit:
//  1. aggiungi l'id in src/contenuti/elenchi.ts (OUTFIT)
//  2. aggiungi qui nome, descrizione e colori
//  3. aggiungi il disegno in src/avatar2/outfit2.tsx
// Cambiando i colori qui si ricolora tutto l'outfit.
import type { IdOutfit } from '../contenuti/elenchi';

export interface Colori {
  principale: string;
  secondario: string;
  accento: string;
  gambe: string;
  scarpe: string;
}
export interface DatiOutfit {
  nome: string;
  descrizione: string;
  colori: Colori;
}

export const REGISTRO_OUTFIT: Record<IdOutfit, DatiOutfit> = {
  'contemporaneo-laboratorio': {
    nome: 'Laboratorio di oggi',
    descrizione: 'Camice bianco, maglietta e scarpe comode.',
    colori: { principale: '#fbfbf7', secondario: '#5b7fa3', accento: '#c8643b', gambe: '#3f5f86', scarpe: '#e9e2d0' },
  },
  'rinascimento': {
    nome: 'Rinascimento',
    descrizione: 'Farsetto o gamurra, calze colorate e berretto di velluto.',
    colori: { principale: '#a8432f', secondario: '#d9a441', accento: '#3d5a80', gambe: '#3d5a80', scarpe: '#5a3a26' },
  },
  'grecia-antica': {
    nome: 'Grecia antica',
    descrizione: 'Chitone di lino con cintura, mantello e sandali (Alessandria ellenistica).',
    colori: { principale: '#f3ead6', secondario: '#3f6690', accento: '#c98d1e', gambe: '#f3ead6', scarpe: '#8a5a34' },
  },
  'settecento': {
    nome: 'Settecento',
    descrizione: 'Marsina con panciotto, calze bianche e tricorno; oppure abito con ampia gonna.',
    colori: { principale: '#3f6690', secondario: '#f2d9a2', accento: '#fbfbf7', gambe: '#fbfbf7', scarpe: '#2b211d' },
  },
  'ottocento': {
    nome: 'Inizio Ottocento',
    descrizione: 'Redingote, gilet, cravatta bianca e cilindro; oppure abito a vita alta.',
    colori: { principale: '#4a5d3f', secondario: '#e8d8b0', accento: '#fbfbf7', gambe: '#d8ccb0', scarpe: '#2b211d' },
  },
};

export function disegnoOutfit(id: string | undefined): DatiOutfit {
  return REGISTRO_OUTFIT[(id ?? '') as IdOutfit] ?? REGISTRO_OUTFIT['contemporaneo-laboratorio'];
}
