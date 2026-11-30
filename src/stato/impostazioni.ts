import { z } from 'zod';
import { creaNegozio } from './archivio';

const schema = z.object({
  dimensioneTesto: z.number().min(0.85).max(1.8).catch(1),
  altoContrasto: z.boolean().catch(false),
  font: z.enum(['predefinito', 'atkinson', 'opendyslexic']).catch('predefinito'),
  narrazioneAutomatica: z.boolean().catch(false),
  voce: z.string().nullable().catch(null),
  velocita: z.number().min(0.5).max(1.8).catch(1),
  animazioniRidotte: z.boolean().catch(false),
  parallasse: z.boolean().catch(true),
  qualita: z.enum(['auto', 'alta', 'media', 'bassa']).catch('auto'),
  effettiSonori: z.boolean().catch(true),
  volumeEffetti: z.number().min(0).max(1).catch(0.6),
  musica: z.boolean().catch(false),
  volumeMusica: z.number().min(0).max(1).catch(0.4),
});

export type Impostazioni = z.infer<typeof schema>;

export const IMPOSTAZIONI_PREDEFINITE: Impostazioni = {
  dimensioneTesto: 1,
  altoContrasto: false,
  font: 'predefinito',
  narrazioneAutomatica: false,
  voce: null,
  velocita: 1,
  animazioniRidotte: false,
  parallasse: true,
  qualita: 'auto',
  effettiSonori: true,
  volumeEffetti: 0.6,
  musica: false,
  volumeMusica: 0.4,
};

export const useImpostazioni = creaNegozio('impostazioni', schema, IMPOSTAZIONI_PREDEFINITE);

export function cambiaImpostazioni(parziale: Partial<Impostazioni>) {
  useImpostazioni.setState(parziale);
}
