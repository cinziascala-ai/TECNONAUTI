// Messaggi brevi in basso ("toast") e annuncio dei nuovi premi.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Avatar } from '../avatar/Avatar';
import { useProfilo } from '../stato/profilo';
import type { IdAccessorio } from '../contenuti/elenchi';
import { suona } from '../suoni/suoni';
import { Coriandoli } from './Coriandoli';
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

interface PremioDaMostrare {
  tipo: 'medaglia' | 'accessorio' | 'livello';
  nome: string;
  descrizione: string;
  simbolo?: string;
  accessorio?: IdAccessorio;
}

/** Schermata del premio: medaglia che brilla, coriandoli e avatar che salta di gioia. */
function SchermataPremio({ premio, onChiudi }: { premio: PremioDaMostrare; onChiudi: () => void }) {
  const avatar = useProfilo((st) => st.avatar);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    suona('premio');
    ref.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onChiudi();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onChiudi]);
  const titolo = premio.tipo === 'livello' ? T.premio.nuovoLivello : premio.tipo === 'accessorio' ? T.premio.nuovoAccessorio : T.premio.nuovaMedaglia;
  return (
    <div className="schermata-premio" role="dialog" aria-modal="true" aria-labelledby="titolo-premio">
      <Coriandoli />
      <div className="premio-carta">
        <p className="premio-sopra">{titolo}</p>
        <div className="premio-scena">
          <div className="premio-raggi" aria-hidden="true" />
          {premio.tipo === 'accessorio' ? (
            <Avatar avatar={avatar} outfit="contemporaneo-laboratorio" accessori={[...avatar.accessori, premio.accessorio!]} azione="salto" className="premio-avatar" />
          ) : (
            <div className="premio-medaglia">
              <Icona nome={premio.simbolo ?? 'stella'} dimensione={64} />
            </div>
          )}
        </div>
        <h2 id="titolo-premio">{premio.nome}</h2>
        <p>{premio.descrizione}</p>
        <button ref={ref} type="button" className="pulsante pulsante-primario" onClick={onChiudi}>
          {T.premio.continua}
        </button>
      </div>
    </div>
  );
}

/** Controlla se ci sono premi nuovi e li mostra uno alla volta. */
export function AnnunciaPremi() {
  const riepilogo = useRiepilogoPremi();
  const visti = useProgressi((st) => st.premiVisti);
  const [coda, setCoda] = useState<PremioDaMostrare[]>([]);
  useEffect(() => {
    const ids = [...riepilogo.medaglie.map((m) => 'medaglia:' + m), ...riepilogo.accessori.map((a) => 'accessorio:' + a), 'livello:' + riepilogo.livello.livello];
    const nuovi = ids.filter((id) => !visti.includes(id) && !giaAnnunciati.has(id));
    if (!nuovi.length) return;
    nuovi.forEach((id) => giaAnnunciati.add(id));
    const daMostrare: PremioDaMostrare[] = [];
    for (const id of nuovi) {
      const [tipo, valore] = id.split(':');
      if (tipo === 'livello' && valore === '1') continue;
      if (tipo === 'medaglia') {
        const m = premi.medaglie.find((x) => x.id === valore);
        if (m) daMostrare.push({ tipo: 'medaglia', nome: m.nome, descrizione: m.descrizione, simbolo: m.simbolo });
      } else if (tipo === 'accessorio') {
        const a = premi.accessori.find((x) => x.id === valore);
        // i premi disponibili da subito non si annunciano
        if (a && a.condizione.tipo !== 'sempre') daMostrare.push({ tipo: 'accessorio', nome: a.nome, descrizione: a.descrizione, accessorio: a.id });
      } else daMostrare.push({ tipo: 'livello', nome: fmt(T.home.livello, { n: riepilogo.livello.livello, nome: riepilogo.livello.nome }), descrizione: T.premio.livelloTesto, simbolo: 'stella' });
    }
    segnaPremiVisti(nuovi);
    if (daMostrare.length) setCoda((c) => [...c, ...daMostrare]);
  }, [riepilogo, visti]);
  const chiudi = useCallback(() => setCoda((c) => c.slice(1)), []);
  return coda.length ? <SchermataPremio key={coda.length + coda[0].nome} premio={coda[0]} onChiudi={chiudi} /> : null;
}
