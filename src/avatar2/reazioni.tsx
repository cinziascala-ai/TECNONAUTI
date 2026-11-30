// Reazioni dell'avatar durante giochi e prove: gioia, stupore, concentrazione.
import { useSyncExternalStore } from 'react';
import { Avatar } from '../avatar/Avatar';
import { useProfilo } from '../stato/profilo';
import type { Espressione } from './corpo';

let corrente: { espr: Espressione | null; n: number } = { espr: null, n: 0 };
let timer = 0;
const ascoltatori = new Set<() => void>();

/** Fa reagire l'avatar per qualche secondo (gioia per una risposta giusta, stupore per un errore…). */
export function reagisci(espr: Espressione, durata = 1800) {
  corrente = { espr, n: corrente.n + 1 };
  ascoltatori.forEach((f) => f());
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    corrente = { espr: null, n: corrente.n };
    ascoltatori.forEach((f) => f());
  }, durata);
}

function useReazione() {
  return useSyncExternalStore(
    (f) => {
      ascoltatori.add(f);
      return () => ascoltatori.delete(f);
    },
    () => corrente,
  );
}

/** Ritratto dell'avatar che cambia espressione con le reazioni. */
export function AvatarReattivo({ outfit, riposo = 'sorriso' }: { outfit?: string; riposo?: Espressione }) {
  const avatar = useProfilo((s) => s.avatar);
  const r = useReazione();
  const espr = r.espr ?? riposo;
  return (
    <div className={`avatar-reattivo ${r.espr ? `reazione-${r.espr}` : ''}`} aria-hidden="true" key={r.espr ? r.n : 'riposo'}>
      <Avatar avatar={avatar} outfit={outfit} busto espressione={espr} />
    </div>
  );
}
