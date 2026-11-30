// Esperimento "Assonometria": lo stesso solido disegnato in isometrica, cavaliera e monometrica, passo passo.
import { useEffect, useMemo, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { SOLIDI_DISPONIBILI, type V3 } from '../solido/solidi';
import { MATITA_2H, MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { ASSONOMETRIE, ingombro, lineeAssonometria, proietta, type IdVista } from './proiezioni';

const A = T.attivita.assonometria;
const K = 70; // pixel per unità
const NOMI_VISTE: Record<IdVista, { nome: string; tipo: string; regola: string }> = {
  isometrica: { nome: A.isometrica, tipo: A.tipoOrtogonale, regola: A.regolaIsometrica },
  cavaliera: { nome: A.cavaliera, tipo: A.tipoObliqua, regola: A.regolaCavaliera },
  monometrica: { nome: A.monometrica, tipo: A.tipoObliqua, regola: A.regolaMonometrica },
};
const PASSI = [A.passo1, A.passo2, A.passo3, A.passo4];

/** Frecce della tastiera per andare avanti e indietro (non mentre si scrive in un campo). */
function useFrecce(avanti: () => void, indietro: () => void) {
  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); avanti(); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); indietro(); }
    };
    window.addEventListener('keydown', tasto);
    return () => window.removeEventListener('keydown', tasto);
  });
}

export default function Assonometria({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'assonometria'>>) {
  const [solido, setSolido] = useState<IdSolido>(attivita.solidi[0]);
  const [vista, setVista] = useState<IdVista>(attivita.viste[0]);
  const [passo, setPasso] = useState(0);
  const [nascoste, setNascoste] = useState(true);
  const [viste, setViste] = useState<Set<IdVista>>(new Set());
  const ultimo = PASSI.length - 1;

  useEffect(() => {
    if (passo !== ultimo || viste.has(vista)) return;
    const nuove = new Set(viste).add(vista);
    setViste(nuove);
    if (attivita.viste.every((v) => nuove.has(v))) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo, vista]);

  useFrecce(() => setPasso((p) => Math.min(ultimo, p + 1)), () => setPasso((p) => Math.max(0, p - 1)));

  const info = NOMI_VISTE[vista];
  return (
    <div className="assonometria">
      <div className="riga">
        {attivita.solidi.length > 1 && (
          <label className="campo campo-riga">
            {T.attivita.solido.scegli}
            <select value={solido} onChange={(e) => setSolido(e.target.value as IdSolido)}>
              {attivita.solidi.map((s) => (
                <option key={s} value={s}>
                  {SOLIDI_DISPONIBILI[s]().nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="gruppo-scelte" role="group" aria-label={A.scegliVista}>
          {attivita.viste.map((v) => (
            <button key={v} type="button" className="scelta" aria-pressed={vista === v} onClick={() => setVista(v)}>
              {viste.has(v) && <Icona nome="check" dimensione={14} />} {NOMI_VISTE[v].nome}
            </button>
          ))}
        </span>
        <label className="riga piccolo">
          <input type="checkbox" checked={nascoste} onChange={(e) => setNascoste(e.target.checked)} /> {A.nascoste}
        </label>
      </div>
      <div className="assonometria-info">
        <strong>{info.nome}</strong> <span className="chip">{info.tipo}</span>
        <p className="leggibile">{info.regola}</p>
      </div>
      <ZoomPan>
        <Disegno solido={solido} vista={vista} passo={passo} nascoste={nascoste} />
      </ZoomPan>
      <div className="passo-testo" aria-live="polite">
        <span className="chip">{fmt(T.attivita.passo, { n: passo + 1, tot: PASSI.length })}</span>
        <p className="leggibile">{PASSI[passo]}</p>
      </div>
      <div className="riga">
        <button type="button" className="pulsante" disabled={passo === 0} onClick={() => setPasso(passo - 1)}>
          <Icona nome="sinistra" /> {T.attivita.passoPrecedente}
        </button>
        <button type="button" className="pulsante pulsante-primario" disabled={passo >= ultimo} onClick={() => setPasso(passo + 1)}>
          {T.attivita.passoSuccessivo} <Icona nome="destra" />
        </button>
        <span className="tenue piccolo suggerimento-tastiera">{T.attivita.costruzione.frecce}</span>
      </div>
    </div>
  );
}

function Disegno({ solido, vista, passo, nascoste }: { solido: IdSolido; vista: IdVista; passo: number; nascoste: boolean }) {
  const a = ASSONOMETRIE[vista];
  const dati = useMemo(() => {
    const s = SOLIDI_DISPONIBILI[solido]();
    const box = ingombro(s.vertici);
    const o: V3 = a.origine === 'dietro' ? [box.min[0], 0, box.min[2]] : [box.min[0], 0, box.max[2]];
    const lato = Math.max(box.max[0] - box.min[0], box.max[1], box.max[2] - box.min[2]);
    const assi = a.assi.map((x) => {
      // l'asse parte dall'origine e va oltre il solido
      const lung = x.verso[1] ? box.max[1] + lato * 0.45 : (x.verso[0] ? box.max[0] - box.min[0] : box.max[2] - box.min[2]) + lato * 0.45;
      return { nome: x.nome, fine: [o[0] + x.verso[0] * lung, o[1] + x.verso[1] * lung, o[2] + x.verso[2] * lung] as V3 };
    });
    return { s, box, o, assi, linee: lineeAssonometria(a, s.vertici, s.facce) };
  }, [solido, a]);

  const p = (v: V3): [number, number] => {
    const [u, w] = proietta(a, v);
    return [u * K, -w * K];
  };
  const punti = [...dati.box.spigoli.flat(), ...dati.assi.map((x) => x.fine), dati.o].map(p);
  const xs = punti.map((q) => q[0]), ys = punti.map((q) => q[1]);
  const m = 46;
  const vb = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m];
  const [ox, oy] = p(dati.o);
  const r = 34;

  return (
    <svg viewBox={vb.join(' ')} className="foglio-assonometria" role="img" aria-label={`${NOMI_VISTE[vista].nome}: ${SOLIDI_DISPONIBILI[solido]().nome}`}>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#fffdf8" />
      {/* 1. assi e angoli */}
      <g stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} fill="none">
        <line x1={ox - r * 2.2} y1={oy} x2={ox + r * 2.2} y2={oy} />
        {a.angoli.map((g, i) => {
          const [x1, y1] = [ox + r * Math.cos((g.da * Math.PI) / 180), oy - r * Math.sin((g.da * Math.PI) / 180)];
          const [x2, y2] = [ox + r * Math.cos((g.a * Math.PI) / 180), oy - r * Math.sin((g.a * Math.PI) / 180)];
          return <path key={i} d={`M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`} />;
        })}
      </g>
      <g stroke="#6f6a66" strokeWidth="1.1">
        {dati.assi.map((x) => {
          const [x2, y2] = p(x.fine);
          return <line key={x.nome} x1={ox} y1={oy} x2={x2} y2={y2} />;
        })}
      </g>
      <g fontSize="15" fontWeight="700" fill="#3b2f2a" style={{ fontFamily: 'var(--font-titoli)' }}>
        <text x={ox - 18} y={oy - 8}>O</text>
        {dati.assi.map((x) => {
          const [x2, y2] = p(x.fine);
          return (
            <text key={x.nome} x={x2 + (x2 < ox - 1 ? -16 : 6)} y={y2 + (y2 < oy - 1 ? -4 : 16)}>
              {x.nome}
            </text>
          );
        })}
      </g>
      <g fontSize="12" fill="#5c5048">
        {a.angoli.map((g, i) => {
          const media = ((g.da + g.a) / 2) * (Math.PI / 180);
          return (
            <text key={i} x={ox + (r + 16) * Math.cos(media) - 12} y={oy - (r + 16) * Math.sin(media) + 4}>
              {g.testo}
            </text>
          );
        })}
      </g>
      {/* 2. parallelepipedo d'ingombro, a matita 2H */}
      {passo >= 1 && (
        <g stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} className="assonometria-comparsa">
          {dati.box.spigoli.map(([u, v], i) => {
            const [x1, y1] = p(u), [x2, y2] = p(v);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </g>
      )}
      {/* 3. spigoli in vista, 4. linee nascoste */}
      {passo >= 2 && (
        <g strokeLinecap="round" className="assonometria-comparsa">
          {dati.linee
            .filter((l) => !l.nascosta || (passo >= 3 && nascoste))
            .sort((x, y) => Number(y.nascosta) - Number(x.nascosta))
            .map((l, i) => {
              const [x1, y1] = p(l.a), [x2, y2] = p(l.b);
              if (Math.hypot(x2 - x1, y2 - y1) < 0.5) return null;
              return l.nascosta ? (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray={TRATTEGGIO.trattini} />
              ) : (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} />
              );
            })}
        </g>
      )}
    </svg>
  );
}
