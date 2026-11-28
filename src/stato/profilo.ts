// Avatar e dati dello studente (salvati solo su questo dispositivo).
import { z } from 'zod';
import { ACCESSORI } from '../contenuti/elenchi';
import { creaNegozio } from './archivio';

export const PELLI = ['#f6d7c3', '#eebd9a', '#d9a077', '#b97a51', '#8d5636', '#5e3a26'] as const;
export const COLORI_CAPELLI = ['#2b211d', '#5a3a26', '#8a5a34', '#c38a4c', '#e2c27b', '#a8432f', '#8c8c8c', '#3d5a80'] as const;
export const FORME_CAPELLI = ['corti', 'ricci', 'lunghi', 'raccolti', 'caschetto', 'rasati'] as const;
export const FORME_OCCHI = ['tondi', 'mandorla', 'sorridenti'] as const;
export const COLORI_OCCHI = ['#3b2a20', '#6b4a2e', '#4f7a4a', '#4a6f96', '#7a7a7a'] as const;
export const OCCHIALI = ['nessuno', 'tondi', 'rettangolari'] as const;
export const TAGLI = ['pantaloni', 'veste'] as const;

const schemaAvatar = z.object({
  nome: z.string().max(24).catch(''),
  pelle: z.string().catch(PELLI[1]),
  capelliForma: z.enum(FORME_CAPELLI).catch('corti'),
  capelliColore: z.string().catch(COLORI_CAPELLI[1]),
  occhiForma: z.enum(FORME_OCCHI).catch('tondi'),
  occhiColore: z.string().catch(COLORI_OCCHI[0]),
  occhiali: z.enum(OCCHIALI).catch('nessuno'),
  taglio: z.enum(TAGLI).catch('pantaloni'),
  accessori: z.array(z.enum(ACCESSORI)).catch([]),
});
export type DatiAvatar = z.infer<typeof schemaAvatar>;

const schemaProfilo = z.object({
  creato: z.boolean().catch(false),
  avatar: schemaAvatar.catch(() => AVATAR_PREDEFINITO),
  studente: z
    .object({
      nome: z.string().max(40).catch(''),
      cognome: z.string().max(40).catch(''),
      classe: z.string().max(10).catch(''),
    })
    .catch({ nome: '', cognome: '', classe: '' }),
});
export type Profilo = z.infer<typeof schemaProfilo>;

export const AVATAR_PREDEFINITO: DatiAvatar = {
  nome: '',
  pelle: PELLI[1],
  capelliForma: 'corti',
  capelliColore: COLORI_CAPELLI[1],
  occhiForma: 'tondi',
  occhiColore: COLORI_OCCHI[0],
  occhiali: 'nessuno',
  taglio: 'pantaloni',
  accessori: [],
};

export const useProfilo = creaNegozio<Profilo>('profilo', schemaProfilo, {
  creato: false,
  avatar: AVATAR_PREDEFINITO,
  studente: { nome: '', cognome: '', classe: '' },
});

export function salvaAvatar(avatar: DatiAvatar) {
  useProfilo.setState({ avatar, creato: true });
}

export function salvaStudente(studente: Profilo['studente']) {
  useProfilo.setState({ studente });
}
