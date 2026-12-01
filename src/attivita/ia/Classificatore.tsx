// Esperimento "Allena la tua IA": scegli gli esempi, allena, metti alla prova e scopri i pregiudizi nei dati.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import { ALLENAMENTO, CLASSI, INIZIALE, PROVA, SOGLIA, prova, riconosci, type Classe } from './modello';

const I = T.attivita.ia;
const COLORI: Record<Classe, string> = { mela: '#c8302a', limone: '#e8c23a', arancia: '#ee7d2d' };
const ICONE: Record<Classe, string> = { mela: '🍎', limone: '🍋', arancia: '🍊' };
const W = 420, H = 280, M = 34;
const px = (colore: number) => M + colore * (W - 2 * M);
const py = (grandezza: number) => H - M - ((grandezza - 5) / 5) * (H - 2 * M);

function Piano({ scelti, risultati }: { scelti: typeof ALLENAMENTO; risultati: ReturnType<typeof prova> | null }) {
  // le zone colorate: la risposta dell'IA per ogni punto del piano
  const zone = useMemo(() => {
    const r: { x: number; y: number; c: Classe | null }[] = [];
    for (let i = 0; i < 28; i++) for (let j = 0; j < 18; j++) {
      const colore = (i + 0.5) / 28, grandezza = 5 + ((j + 0.5) / 18) * 5;
      r.push({ x: px(colore), y: py(grandezza), c: riconosci(scelti, { colore, grandezza }) });
    }
    return r;
  }, [scelti]);
  const cw = (W - 2 * M) / 28, ch = (H - 2 * M) / 18;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-ia" role="img" aria-label={I.pianoDescrizione}>
      <rect width={W} height={H} fill="#fffdf8" />
      {zone.map((z, i) => z.c && <rect key={i} x={z.x - cw / 2} y={z.y - ch / 2} width={cw} height={ch} fill={COLORI[z.c]} opacity="0.16" />)}
      <line x1={M} y1={H - M} x2={W - M} y2={H - M} stroke="#5a4a36" />
      <line x1={M} y1={M} x2={M} y2={H - M} stroke="#5a4a36" />
      {[['verde', 0.05], ['giallo', 0.4], ['arancione', 0.65], ['rosso', 0.9]].map(([t, v]) => <text key={String(t)} x={px(Number(v))} y={H - M + 14} fontSize="10" textAnchor="middle" fill="#5a4a36">{I.colori[t as keyof typeof I.colori]}</text>)}
      <text x={W / 2} y={H - 4} fontSize="11" textAnchor="middle" fontWeight="700" fill="#3b2f2a">{I.asseColore}</text>
      {[5, 6, 7, 8, 9, 10].map((g) => <text key={g} x={M - 6} y={py(g) + 3} fontSize="10" textAnchor="end" fill="#5a4a36">{g}</text>)}
      <text x="10" y={H / 2} fontSize="11" fontWeight="700" fill="#3b2f2a" transform={`rotate(-90 10 ${H / 2})`} textAnchor="middle">{I.asseGrandezza}</text>
      {scelti.map((e) => <circle key={e.id} cx={px(e.colore)} cy={py(e.grandezza)} r="7" fill={COLORI[e.classe]} stroke="#3b2f2a" strokeWidth="1.5" />)}
      {risultati?.risposte.map(({ frutto, risposta }) => {
        const ok = risposta === frutto.classe;
        return (
          <g key={frutto.id} transform={`translate(${px(frutto.colore)} ${py(frutto.grandezza)})`}>
            <rect x="-7" y="-7" width="14" height="14" fill="#fff" stroke={ok ? '#2f7d4f' : '#a8432f'} strokeWidth="2.5" transform="rotate(45)" />
            <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill={ok ? '#2f7d4f' : '#a8432f'}>{ok ? '✓' : '✗'}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Classificatore({ onCompletata }: PropsAttivita<AttivitaDi<'ia-classificatore'>>) {
  const [ids, setIds] = useState<Set<string>>(new Set(INIZIALE));
  const [risultati, setRisultati] = useState<ReturnType<typeof prova> | null>(null);
  const fatto = useRef(false);
  const scelti = ALLENAMENTO.filter((e) => ids.has(e.id));
  const mancanoClassi = CLASSI.filter((c) => !scelti.some((e) => e.classe === c));
  useEffect(() => {
    if (risultati && risultati.percentuale >= SOGLIA && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [risultati]);
  const cambia = (id: string) => {
    const n = new Set(ids);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setIds(n);
    setRisultati(null);
  };
  const sbagliati = risultati?.risposte.filter((r) => r.risposta !== r.frutto.classe) ?? [];
  return (
    <div className="ia">
      <p className="sfida-testo"><strong>{fmt(I.sfida, { s: SOGLIA })}</strong></p>
      <div className="ia-banco">
        <div>
          <h4>{I.esempi}</h4>
          <p className="tenue piccolo">{I.istruzioniEsempi}</p>
          <div className="ia-carte">
            {ALLENAMENTO.map((e) => (
              <button key={e.id} type="button" className={`ia-carta ${ids.has(e.id) ? 'scelta-ia' : ''}`} aria-pressed={ids.has(e.id)} onClick={() => cambia(e.id)}>
                <span style={{ filter: e.nome === 'mela verde' ? 'hue-rotate(80deg) saturate(1.4)' : undefined }}>{ICONE[e.classe]}</span>
                <span className="piccolo">{e.nome}</span>
              </button>
            ))}
          </div>
          <p className="tenue piccolo">{fmt(I.contaEsempi, { n: scelti.length })}</p>
          <button type="button" className="pulsante pulsante-primario" disabled={mancanoClassi.length > 0} onClick={() => setRisultati(prova(scelti))}>{I.metti}</button>
          {mancanoClassi.length > 0 && <p className="avviso piccolo">{fmt(I.mancano, { c: mancanoClassi.map((c) => I.classi[c]).join(', ') })}</p>}
        </div>
        <ZoomPan>
          <Piano scelti={scelti} risultati={risultati} />
        </ZoomPan>
      </div>
      <p className="tenue piccolo">{I.legenda}</p>
      <div className="leggibile" aria-live="polite">
        {risultati && (
          <>
            <p><strong>{fmt(I.risultato, { g: risultati.giuste, tot: PROVA.length, p: risultati.percentuale })}</strong></p>
            {sbagliati.length > 0 && <p>{fmt(I.errori, { e: sbagliati.map((r) => fmt(I.errore, { f: r.frutto.nome, c: r.risposta ? I.classi[r.risposta] : '?' })).join('; ') })}</p>}
            <p>{risultati.percentuale >= SOGLIA ? I.bravo : sbagliati.some((r) => r.frutto.nome === 'mela verde') ? I.pregiudizio : I.prova}</p>
          </>
        )}
      </div>
    </div>
  );
}
