// Esperimento "Prospettiva": prospettiva centrale e accidentale passo passo, con linea d'orizzonte e punti di fuga.
import { useEffect, useMemo, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { SOLIDI_DISPONIBILI } from '../solido/solidi';
import { MATITA_2H, MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { direzioniDiFuga, lineeProspettiva, posiziona, proiettaP, puntoDiFuga, type Osservatore } from './centrale';

const P = T.attivita.prospettiva;
const K = 46;
type Tipo = 'centrale' | 'accidentale';
const ALTEZZE = [
  { id: 'rana', h: 0.35 },
  { id: 'normale', h: 1.5 },
  { id: 'uccello', h: 4.2 },
] as const;

export default function Prospettiva({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'prospettiva'>>) {
  const [tipo, setTipo] = useState<Tipo>(attivita.tipi[0]);
  const [solido, setSolido] = useState<IdSolido>(attivita.solidi[0]);
  const [altezza, setAltezza] = useState(1.5);
  const [angolo, setAngolo] = useState(32);
  const [spostamento, setSpostamento] = useState(1.6);
  const [passo, setPasso] = useState(0);
  const [fatti, setFatti] = useState<Set<Tipo>>(new Set());
  const passi = tipo === 'centrale' ? [P.passo1c, P.passo2c, P.passo3, P.passo4] : [P.passo1a, P.passo2a, P.passo3, P.passo4];
  const ultimo = passi.length - 1;

  useEffect(() => {
    if (passo !== ultimo || fatti.has(tipo)) return;
    const n = new Set(fatti).add(tipo);
    setFatti(n);
    if (attivita.tipi.every((t) => n.has(t))) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo, tipo]);

  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight') setPasso((p) => Math.min(ultimo, p + 1));
      if (e.key === 'ArrowLeft') setPasso((p) => Math.max(0, p - 1));
    };
    window.addEventListener('keydown', tasto);
    return () => window.removeEventListener('keydown', tasto);
  }, [ultimo]);

  return (
    <div className="prospettiva">
      <div className="riga">
        {attivita.tipi.length > 1 && (
          <span className="gruppo-scelte" role="group" aria-label={P.scegliTipo}>
            {attivita.tipi.map((t) => (
              <button key={t} type="button" className="scelta" aria-pressed={tipo === t} onClick={() => { setTipo(t); setPasso(0); }}>
                {fatti.has(t) && <Icona nome="check" dimensione={14} />} {P[t]}
              </button>
            ))}
          </span>
        )}
        {attivita.solidi.length > 1 && (
          <label className="campo campo-riga">
            {T.attivita.solido.scegli}
            <select value={solido} onChange={(e) => setSolido(e.target.value as IdSolido)}>
              {attivita.solidi.map((x) => (
                <option key={x} value={x}>
                  {SOLIDI_DISPONIBILI[x]().nome}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="riga">
        <span className="gruppo-scelte" role="group" aria-label={P.altezza}>
          {ALTEZZE.map((a) => (
            <button key={a.id} type="button" className="scelta" aria-pressed={Math.abs(altezza - a.h) < 0.01} onClick={() => setAltezza(a.h)}>
              {P[a.id]}
            </button>
          ))}
        </span>
        <label className="campo campo-riga piccolo">
          {P.spostamento}
          <input type="range" min={-30} max={30} value={Math.round(spostamento * 10)} onChange={(e) => setSpostamento(Number(e.target.value) / 10)} />
        </label>
        {tipo === 'accidentale' && (
          <label className="campo campo-riga piccolo">
            {fmt(P.angolo, { g: angolo })}
            <input type="range" min={20} max={70} value={angolo} onChange={(e) => setAngolo(Number(e.target.value))} />
          </label>
        )}
      </div>
      <p className="leggibile tenue">{tipo === 'centrale' ? P.spiegaCentrale : P.spiegaAccidentale}</p>
      <ZoomPan max={4}>
        <Disegno solido={solido} tipo={tipo} altezza={altezza} angolo={angolo} spostamento={spostamento} passo={passo} />
      </ZoomPan>
      <div className="passo-testo" aria-live="polite">
        <span className="chip">{fmt(T.attivita.passo, { n: passo + 1, tot: passi.length })}</span>
        <p className="leggibile">{passi[passo]}</p>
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

function Disegno({ solido, tipo, altezza, angolo, spostamento, passo }: { solido: IdSolido; tipo: Tipo; altezza: number; angolo: number; spostamento: number; passo: number }) {
  const o: Osservatore = { altezza, distanza: 6 };
  const s = useMemo(
    () => posiziona(SOLIDI_DISPONIBILI[solido](), tipo === 'centrale' ? 0 : (angolo * Math.PI) / 180, spostamento),
    [solido, tipo, angolo, spostamento],
  );
  const linee = lineeProspettiva(o, s);
  const dirs = direzioniDiFuga(s);
  const pochi = dirs.length <= 4;
  const fughe = pochi ? dirs.map((d) => ({ d, f: puntoDiFuga(o, d)! })) : [];
  const p = (v: [number, number]): [number, number] => [v[0] * K, -v[1] * K];
  const pv = p([0, altezza]);

  // inquadratura: il solido, i punti di fuga (se si vedono), la linea di terra
  const punti = [...s.vertici.map((v) => p(proiettaP(o, v))), pv, ...fughe.map((x) => p(x.f))];
  const xs = punti.map((q) => q[0]), ys = [...punti.map((q) => q[1]), 0];
  const x0 = Math.min(...xs, -3 * K) - 40, x1 = Math.max(...xs, 3 * K) + 40;
  const y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 40;
  const fs = 13;

  // rette di fuga: dall'estremo più vicino al quadro di ogni spigolo orizzontale verso il suo punto di fuga
  const rette: [number, number, number, number][] = [];
  if (pochi && passo >= 1)
    for (const l of linee) {
      const d: [number, number, number] = [l.b[0] - l.a[0], l.b[1] - l.a[1], l.b[2] - l.a[2]];
      if (Math.abs(d[1]) > 1e-6) continue;
      const vicino = l.a[2] >= l.b[2] ? l.a : l.b;
      const lu = Math.hypot(d[0], d[2]);
      const dd = d[2] > 0 ? [-d[0] / lu, -d[2] / lu] : [d[0] / lu, d[2] / lu];
      const f = fughe.find((x) => Math.abs(x.d[0] - dd[0]) < 1e-4 && Math.abs(x.d[2] - dd[1]) < 1e-4);
      if (!f) continue;
      const [ax, ay] = p(proiettaP(o, vicino)), [fx, fy] = p(f.f);
      rette.push([ax, ay, fx, fy]);
    }

  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className="foglio-prospettiva" role="img" aria-label={`${P[tipo]}: ${SOLIDI_DISPONIBILI[solido]().nome}`}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#fffdf8" />
      {/* 1. linea di terra, linea d'orizzonte, punto di vista e punti di fuga */}
      <g stroke="#6f6a66" strokeWidth="1.2">
        <line x1={x0} y1={0} x2={x1} y2={0} />
        <line x1={x0} y1={pv[1]} x2={x1} y2={pv[1]} strokeDasharray="12 5" />
      </g>
      <g fontSize={fs} fontWeight="700" fill="#3b2f2a" style={{ fontFamily: 'var(--font-titoli)' }}>
        <text x={x0 + 10} y={-6}>LT</text>
        <text x={x0 + 10} y={pv[1] - 6}>LO</text>
        <circle cx={pv[0]} cy={pv[1]} r="4" fill="#c8643b" />
        <text x={pv[0] + 6} y={pv[1] - 8}>PV</text>
        {tipo === 'accidentale' &&
          fughe.map((x, i) => {
            const [fx, fy] = p(x.f);
            return (
              <g key={i}>
                <circle cx={fx} cy={fy} r="4" fill="#1f5fbf" />
                <text x={fx + 6} y={fy + 16}>{`F${i + 1}`}</text>
              </g>
            );
          })}
      </g>
      {/* 2. rette di fuga, a matita 2H */}
      <g stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} className="assonometria-comparsa">
        {rette.map(([ax, ay, fx, fy], i) => <line key={i} x1={ax} y1={ay} x2={fx} y2={fy} />)}
      </g>
      {/* 3. spigoli in vista, 4. nascosti */}
      {passo >= 2 && (
        <g strokeLinecap="round" className="assonometria-comparsa">
          {linee
            .filter((l) => !l.nascosto || passo >= 3)
            .sort((a, b) => Number(b.nascosto) - Number(a.nascosto))
            .map((l, i) => {
              const [ax, ay] = p(proiettaP(o, l.a)), [bx, by] = p(proiettaP(o, l.b));
              return l.nascosto ? (
                <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray={TRATTEGGIO.trattini} />
              ) : (
                <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} />
              );
            })}
        </g>
      )}
      {/* al passo 1-2 la faccia o lo spigolo sul quadro, in vera grandezza */}
      {passo === 1 && (
        <g stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} strokeLinecap="round">
          {linee
            .filter((l) => Math.abs(l.a[2]) < 1e-6 && Math.abs(l.b[2]) < 1e-6)
            .map((l, i) => {
              const [ax, ay] = p(proiettaP(o, l.a)), [bx, by] = p(proiettaP(o, l.b));
              return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} />;
            })}
        </g>
      )}
    </svg>
  );
}
