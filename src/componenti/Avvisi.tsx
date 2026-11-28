// Messaggi brevi in basso ("toast") e annuncio dei nuovi premi.
import { useEffect, useSyncExternalStore } from 'react';
import { premi } from '../contenuti/carica';
import { T, fmt } from '../config';
import { segnaPremiVisti, useProgressi } from '../stato/progressi';
import { useRiepilogoPremi } from '../stato/usi';
import { Icona } from './Icone';

type Messaggio = { id: number; testo: string; icona?: string };
let messaggi: Messaggio[] = [];
let prossimoId = 1;
const ascoltatori = new Set<() => void>();
const notifica = () => ascoltatori.forEach((f) => f());

export function mostraAvviso(testo: string, icona = 'stella') {
  const id = prossimoId++;
  messaggi = [...messaggi, { id, testo, icona }];
  notifica();
  window.setTimeout(() => {
    messaggi = messaggi.filter((m) => m.id !== id);
    notifica();
  }, 4500);
}

function usaMessaggi() {
  return useSyncExternalStore(
    (f) => {
      ascoltatori.add(f);
      return () => ascoltatori.delete(f);
    },
    () => messaggi,
  );
}

export function ContenitoreAvvisi() {
  const lista = usaMessaggi();
  return (
    <div className="toast-contenitore" role="status" aria-live="polite">
      {lista.map((m) => (
        <div key={m.id} className="toast">
          <Icona nome={m.icona ?? 'stella'} />
          <span>{m.testo}</span>
        </div>
      ))}
    </div>
  );
}

const giaAnnunciati = new Set<string>();

/** Controlla se ci sono premi nuovi e li annuncia. */
export function AnnunciaPremi() {
  const riepilogo = useRiepilogoPremi();
  const visti = useProgressi((s) => s.premiVisti);
  useEffect(() => {
    const ids = [...riepilogo.medaglie.map((m) => `medaglia:${m}`), ...riepilogo.accessori.map((a) => `accessorio:${a}`), `livello:${riepilogo.livello.livello}`];
    const nuovi = ids.filter((id) => !visti.includes(id) && !giaAnnunciati.has(id));
    if (!nuovi.length) return;
    nuovi.forEach((id) => giaAnnunciati.add(id));
    for (const id of nuovi) {
      const [tipo, valore] = id.split(':');
      if (tipo === 'livello' && valore === '1') continue;
      // i premi disponibili da subito non si annunciano
      if (tipo === 'accessorio' && premi.accessori.find((a) => a.id === valore)?.condizione.tipo === 'sempre') continue;
      const nome =
        tipo === 'medaglia'
          ? premi.medaglie.find((m) => m.id === valore)?.nome
          : tipo === 'accessorio'
            ? premi.accessori.find((a) => a.id === valore)?.nome
            : riepilogo.livello.nome;
      if (nome) mostraAvviso(fmt(T.passaporto.nuovoPremio, { nome }), tipo === 'accessorio' ? 'persona' : 'stella');
    }
    segnaPremiVisti(nuovi);
  }, [riepilogo, visti]);
  return null;
}
