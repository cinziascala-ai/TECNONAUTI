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
};

export const useImpostazioni = creaNegozio('impostazioni', schema, IMPOSTAZIONI_PREDEFINITE);

export function cambiaImpostazioni(parziale: Partial<Impostazioni>) {
  useImpostazioni.setState(parziale);
}
