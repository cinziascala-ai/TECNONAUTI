// Piccoli "hook" condivisi dalle pagine.
import { useMemo } from 'react';
import { catalogo, premi, visibilePerStudenti, type VoceTappa } from '../contenuti/carica';
import { calcolaRiepilogo } from '../premi/premi';
import { useProgressi } from './progressi';
import { useSessione } from './sessione';

/** true se è attiva la modalità docente (o LIM). */
export function useDocente(): boolean {
  return useSessione((s) => s.docente);
}

export function useLim(): boolean {
  return useSessione((s) => s.docente && s.lim);
}

/** Tappe che l'utente può vedere (il docente le vede tutte). */
export function useTappeVisibili(): VoceTappa[] {
  const docente = useDocente();
  return useMemo(() => catalogo.filter((v) => docente || (v.tappa ? visibilePerStudenti(v.tappa) : false)), [docente]);
}

export function useRiepilogoPremi() {
  const progressi = useProgressi();
  return useMemo(() => calcolaRiepilogo(progressi, catalogo, premi), [progressi]);
}
