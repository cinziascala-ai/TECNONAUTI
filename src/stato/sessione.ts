// Modalità docente e LIM: durano finché il browser resta aperto (sessionStorage).
import { z } from 'zod';
import { creaNegozio } from './archivio';

const schema = z.object({
  docente: z.boolean().catch(false),
  lim: z.boolean().catch(false),
});

export const useSessione = creaNegozio('sessione', schema, { docente: false, lim: false }, 'session');

export function entraDocente() {
  useSessione.setState({ docente: true });
}

export function esciDocente() {
  useSessione.setState({ docente: false, lim: false });
}

export function impostaLim(lim: boolean) {
  useSessione.setState({ lim });
}
