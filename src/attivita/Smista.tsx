// Gioco "Smista": trascina (o tocca) ogni oggetto nella categoria giusta.
// Si usa per raccolta differenziata, materiali, fonti di energia… cambiando solo il JSON.
import { useMemo, useState } from 'react';
import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import type { AttivitaDi } from '../contenuti/schemi';
import { T, fmt } from '../config';
import { mescola, type PropsAttivita } from './registro';
import { reagisci } from '../avatar2/reazioni';
import { suona } from '../suoni/suoni';

type Oggetto = AttivitaDi<'smista'>['oggetti'][number] & { idx: number };

const COLORI: Record<string, string> = {
  verde: '#5f7f58', blu: '#3f6690', giallo: '#c98d1e', grigio: '#7a7a7a', marrone: '#8a5a34', rosso: '#a8432f', bianco: '#d8ccb0', viola: '#7a5c8f', arancione: '#d0702e', azzurro: '#5b9bc0',
};

function Pezzo({ o, scelto, onScegli, errore }: { o: Oggetto; scelto: boolean; onScegli: () => void; errore: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: `o${o.idx}` });
  const stile = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 20 } : undefined;
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      type="button"
      className={`smista-pezzo ${scelto ? 'scelto' : ''} ${isDragging ? 'trascinato' : ''} ${errore ? 'scuoti' : ''}`}
      style={stile}
      aria-pressed={scelto}
      onClick={onScegli}
    >
      {o.icona && <span className="smista-icona" aria-hidden="true">{o.icona}</span>}
      {o.nome}
    </button>
  );
}

function Contenitore({ c, onScegli, contenuti, attivo }: { c: AttivitaDi<'smista'>['categorie'][number]; onScegli: () => void; contenuti: Oggetto[]; attivo: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: `c${c.id}` });
  const colore = COLORI[c.colore ?? ''] ?? c.colore ?? '#6b5a50';
  return (
    <div ref={setNodeRef} className={`smista-contenitore ${isOver ? 'sopra' : ''}`} style={{ ['--colore' as string]: colore }}>
      <button type="button" className="smista-bidone" onClick={onScegli} disabled={!attivo} aria-label={`${c.nome}${attivo ? '' : ''}`}>
        <svg viewBox="0 0 80 60" aria-hidden="true">
          <path d="M8 14 H72 L66 58 H14 Z" fill={colore} stroke="#3b2f2a" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="4" y="6" width="72" height="9" rx="3" fill={colore} stroke="#3b2f2a" strokeWidth="2.5" />
          <path d="M28 26 V48 M40 26 V48 M52 26 V48" stroke="#fff" strokeWidth="2.5" opacity="0.5" strokeLinecap="round" />
        </svg>
        <strong>{c.nome}</strong>
        {c.descrizione && <span className="piccolo">{c.descrizione}</span>}
      </button>
      <ul className="smista-dentro">
        {contenuti.map((o) => (
          <li key={o.idx}>
            {o.icona} {o.nome}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Smista({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'smista'>>) {
  const iniziali = useMemo(() => mescola(attivita.oggetti.map((o, idx) => ({ ...o, idx }))), [attivita]);
  const [posti, setPosti] = useState<Record<number, string>>({});
  const [scelto, setScelto] = useState<number | null>(null);
  const [errori, setErrori] = useState(0);
  const [messaggio, setMessaggio] = useState<{ testo: string; ok: boolean } | null>(null);
  const [scuoti, setScuoti] = useState<number | null>(null);
  const sensori = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }));

  const restanti = iniziali.filter((o) => posti[o.idx] === undefined);

  function metti(idx: number, categoria: string) {
    const o = iniziali.find((x) => x.idx === idx);
    if (!o) return;
    if (o.categoria === categoria) {
      const nuovi = { ...posti, [idx]: categoria };
      setPosti(nuovi);
      setMessaggio({ testo: `${T.attivita.smista.giusto} ${o.spiegazione ?? ''}`.trim(), ok: true });
      setScelto(null);
      reagisci('sorriso', 900);
      suona('giusto');
      if (Object.keys(nuovi).length === iniziali.length) onCompletata();
    } else {
      setErrori((e) => e + 1);
      reagisci('stupore');
      suona('sbagliato');
      setScuoti(idx);
      window.setTimeout(() => setScuoti(null), 500);
      setMessaggio({ testo: `${T.attivita.smista.sbagliato}${o.spiegazione ? ' ' + o.spiegazione : ''}`, ok: false });
    }
  }

  function fineTrascinamento(e: DragEndEvent) {
    if (!e.over) return;
    metti(Number(String(e.active.id).slice(1)), String(e.over.id).slice(1));
  }

  return (
    <DndContext sensors={sensori} onDragEnd={fineTrascinamento}>
      <div className="smista">
        <p className="tenue piccolo">{T.attivita.smista.scegli}</p>
        <div className="smista-pezzi" aria-label={fmt(T.attivita.smista.restano, { n: restanti.length })}>
          {restanti.map((o) => (
            <Pezzo key={o.idx} o={o} scelto={scelto === o.idx} errore={scuoti === o.idx} onScegli={() => setScelto(scelto === o.idx ? null : o.idx)} />
          ))}
          {restanti.length === 0 && <p className="avviso avviso-ok">{fmt(T.attivita.smista.fine, { errori })}</p>}
        </div>
        <div className="smista-contenitori">
          {attivita.categorie.map((c) => (
            <Contenitore key={c.id} c={c} attivo={scelto !== null} onScegli={() => scelto !== null && metti(scelto, c.id)} contenuti={iniziali.filter((o) => posti[o.idx] === c.id)} />
          ))}
        </div>
        <p className={`esito ${messaggio ? (messaggio.ok ? 'esito-ok' : 'esito-no') : ''}`} role="status" aria-live="polite">
          {messaggio?.testo}
        </p>
        {restanti.length === 0 && (
          <button type="button" className="pulsante" onClick={() => { setPosti({}); setErrori(0); setMessaggio(null); }}>
            {T.generale.ricomincia}
          </button>
        )}
      </div>
    </DndContext>
  );
}
