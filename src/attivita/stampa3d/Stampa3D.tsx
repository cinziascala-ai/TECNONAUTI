// Esperimento "La stampante 3D": costruisci un oggetto a cubetti e guardalo stampare strato per strato.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { useImpostazioni } from '../../stato/impostazioni';
import type { PropsAttivita } from '../registro';
import { ALTEZZA_MASSIMA, MODELLI, aggiungi, chiave, cima, daChiave, strati, staInPiedi, supporti, togli, type Modello, type Voxel } from './modello';

const S = T.attivita.stampa3d;
const A = 22; // mezzo lato del rombo in pixel

type Stampa = { fatti: number; totale: number; finita: boolean; supportiTolti: boolean } | null;

function Isometrica({ n, modello, stampa, sequenza }: { n: number; modello: Modello; stampa: Stampa; sequenza: { voxel: Voxel; supporto: boolean }[] }) {
  const ox = n * A + 20, oy = ALTEZZA_MASSIMA * A + 20;
  const base = (i: number, j: number, k: number) => [ox + (i - j) * A, oy + (i + j) * (A / 2) - k * A] as const;
  // in stampa si disegnano solo i cubetti già depositati; i supporti spariscono quando si tolgono
  const visibili: { voxel: Voxel; supporto: boolean; fantasma?: boolean }[] = stampa
    ? [
        ...sequenza.slice(0, stampa.fatti).filter((v) => !(v.supporto && stampa.supportiTolti)),
        ...sequenza.slice(stampa.fatti).filter((v) => !v.supporto).map((v) => ({ ...v, fantasma: true })),
      ]
    : [...modello].map((c) => ({ voxel: daChiave(c), supporto: false }));
  visibili.sort((a, b) => a.voxel[0] + a.voxel[1] - (b.voxel[0] + b.voxel[1]) || a.voxel[2] - b.voxel[2]);
  const corrente = stampa && !stampa.finita ? sequenza[stampa.fatti] : null;
  const [x0, y0] = base(0, 0, 0), [x1, y1] = base(n, 0, 0), [x2, y2] = base(n, n, 0), [x3, y3] = base(0, n, 0);
  const W = 2 * n * A + 40, H = n * A + ALTEZZA_MASSIMA * A + 60;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-stampa" role="img" aria-label={fmt(S.descrizione, { n: modello.size })}>
      <rect width={W} height={H} fill="#fffdf8" />
      <polygon points={`${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="#d6dbe0" stroke="#7d8790" strokeWidth="1.5" />
      {Array.from({ length: n - 1 }, (_, q) => {
        const [ax, ay] = base(q + 1, 0, 0), [bx, by] = base(q + 1, n, 0), [cx, cy] = base(0, q + 1, 0), [dx, dy] = base(n, q + 1, 0);
        return (
          <g key={q} stroke="#b8c0c8" strokeWidth="0.8">
            <line x1={ax} y1={ay} x2={bx} y2={by} />
            <line x1={cx} y1={cy} x2={dx} y2={dy} />
          </g>
        );
      })}
      {visibili.map(({ voxel: [i, j, k], supporto, fantasma }) => {
        const [tx, ty] = base(i, j, k + 1);
        const top = `${tx},${ty} ${tx + A},${ty + A / 2} ${tx},${ty + A} ${tx - A},${ty + A / 2}`;
        const sin = `${tx - A},${ty + A / 2} ${tx},${ty + A} ${tx},${ty + 2 * A} ${tx - A},${ty + 1.5 * A}`;
        const des = `${tx},${ty + A} ${tx + A},${ty + A / 2} ${tx + A},${ty + 1.5 * A} ${tx},${ty + 2 * A}`;
        if (fantasma)
          return (
            <g key={`f${i}-${j}-${k}`} fill="none" stroke="#c98d1e" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.7">
              <polygon points={top} />
              <polygon points={sin} />
              <polygon points={des} />
            </g>
          );
        const col = supporto ? ['#e4e6e8', '#c9cdd2', '#b0b5bb'] : ['#f0a35e', '#d9823d', '#b9682c'];
        return (
          <g key={`${supporto ? 's' : 'v'}${i}-${j}-${k}`} stroke="#5a4a36" strokeWidth="0.8" strokeLinejoin="round">
            <polygon points={top} fill={col[0]} />
            <polygon points={sin} fill={col[1]} />
            <polygon points={des} fill={col[2]} />
            {supporto && <path d={`M${tx - A / 2} ${ty + A} l${A} ${A / 2} M${tx - A / 2} ${ty + 1.4 * A} l${A / 2} ${A / 4}`} stroke="#8f969e" strokeWidth="0.8" />}
          </g>
        );
      })}
      {corrente && (() => {
        const [tx, ty] = base(corrente.voxel[0], corrente.voxel[1], corrente.voxel[2] + 1);
        return (
          <g aria-hidden="true">
            <rect x={tx - 9} y={ty - 46} width="18" height="26" rx="3" fill="#4a4d52" />
            <path d={`M${tx - 5} ${ty - 20} L${tx} ${ty - 4} L${tx + 5} ${ty - 20} Z`} fill="#c9cdd2" stroke="#3b2f2a" strokeWidth="1" />
            <line x1={tx} y1={ty - 46} x2={tx} y2="4" stroke="#7d8790" strokeWidth="2" />
          </g>
        );
      })()}
    </svg>
  );
}

export default function Stampa3D({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'stampa-3d'>>) {
  const n = attivita.griglia;
  const [modello, setModello] = useState<Modello>(() => new Set(MODELLI.casetta.filter(([i, j]) => i < n && j < n).map(chiave)));
  const [strumento, setStrumento] = useState<'metti' | 'togli'>('metti');
  const [stampa, setStampa] = useState<Stampa>(null);
  const riduci = useImpostazioni((x) => x.animazioniRidotte);
  const sequenza = useMemo(() => strati(modello).flat(), [modello]);
  const nSupporti = useMemo(() => supporti(modello).size, [modello]);
  const inPiedi = staInPiedi(modello);
  const completata = useRef(false);

  // l'ugello deposita un cubetto alla volta
  useEffect(() => {
    if (!stampa || stampa.finita) return;
    if (stampa.fatti >= stampa.totale) {
      setStampa({ ...stampa, finita: true });
      return;
    }
    // con «Riduci animazioni» si aggiunge un intero strato alla volta, senza l'ugello che corre
    const strato = sequenza[stampa.fatti].voxel[2];
    const fineStrato = sequenza.findIndex((v) => v.voxel[2] > strato);
    const passo = riduci ? (fineStrato < 0 ? stampa.totale : fineStrato) - stampa.fatti : 1;
    const t = window.setTimeout(() => setStampa({ ...stampa, fatti: stampa.fatti + passo }), riduci ? 900 : 160);
    return () => window.clearTimeout(t);
  }, [stampa, riduci, sequenza]);

  useEffect(() => {
    if (stampa?.finita && (stampa.supportiTolti || nSupporti === 0) && modello.size >= 4 && !completata.current) {
      completata.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stampa]);

  function tocca(i: number, j: number) {
    if (stampa && !stampa.finita) return;
    setStampa(null);
    const h = cima(modello, i, j);
    if (strumento === 'metti' && h < ALTEZZA_MASSIMA - 1) setModello(aggiungi(modello, [i, j, h + 1]));
    if (strumento === 'togli' && h >= 0) setModello(togli(modello, [i, j, h]));
  }

  function carica(nome: string) {
    setStampa(null);
    setModello(new Set(MODELLI[nome].filter(([i, j]) => i < n && j < n).map(chiave)));
  }

  const strato = stampa && !stampa.finita && sequenza[stampa.fatti] ? sequenza[stampa.fatti].voxel[2] + 1 : null;
  const nStrati = sequenza.length ? sequenza[sequenza.length - 1].voxel[2] + 1 : 0;
  const inCorso = !!stampa && !stampa.finita;

  return (
    <div className="stampa3d">
      <div className="riga">
        <span className="gruppo-scelte" role="group" aria-label={S.modelli}>
          {Object.keys(MODELLI).map((m) => (
            <button key={m} type="button" className="scelta" disabled={inCorso} onClick={() => carica(m)}>
              {S.nomiModelli[m as keyof typeof S.nomiModelli]}
            </button>
          ))}
          <button type="button" className="scelta" disabled={inCorso} onClick={() => { setStampa(null); setModello(new Set()); }}>
            {S.svuota}
          </button>
        </span>
      </div>
      <div className="stampa-banco">
        <div>
          <div className="gruppo-scelte" role="group" aria-label={S.strumento}>
            <button type="button" className="scelta" aria-pressed={strumento === 'metti'} onClick={() => setStrumento('metti')}>
              ➕ {S.metti}
            </button>
            <button type="button" className="scelta" aria-pressed={strumento === 'togli'} onClick={() => setStrumento('togli')}>
              ➖ {S.togli}
            </button>
          </div>
          <div className="stampa-griglia" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} role="grid" aria-label={S.pianta}>
            {Array.from({ length: n }, (_, j) =>
              Array.from({ length: n }, (_, i) => {
                const h = cima(modello, i, j) + 1;
                return (
                  <button
                    key={`${i}-${j}`}
                    type="button"
                    className="stampa-cella"
                    style={{ background: h ? `color-mix(in srgb, #d9823d ${20 + h * 13}%, #fff)` : undefined }}
                    disabled={inCorso}
                    onClick={() => tocca(i, j)}
                    aria-label={fmt(S.cella, { c: i + 1, r: j + 1, h })}
                  >
                    {h || ''}
                  </button>
                );
              }),
            )}
          </div>
          <p className="tenue piccolo">{S.istruzioniGriglia}</p>
        </div>
        <ZoomPan>
          <Isometrica n={n} modello={modello} stampa={stampa} sequenza={sequenza} />
        </ZoomPan>
      </div>
      <div className="riga">
        <button type="button" className="pulsante pulsante-primario" disabled={inCorso || modello.size === 0 || !inPiedi} onClick={() => setStampa({ fatti: 0, totale: sequenza.length, finita: false, supportiTolti: false })}>
          🖨️ {S.stampa}
        </button>
        {stampa?.finita && nSupporti > 0 && !stampa.supportiTolti && (
          <button type="button" className="pulsante" onClick={() => setStampa({ ...stampa, supportiTolti: true })}>
            ✂️ {S.togliSupporti}
          </button>
        )}
      </div>
      <div className="leggibile" aria-live="polite">
        {!inPiedi && <p className="avviso">{S.cade}</p>}
        <p>{fmt(S.conteggio, { cubetti: modello.size, strati: nStrati, supporti: nSupporti, minuti: Math.max(1, Math.round(sequenza.length * 0.75)) })}</p>
        {nSupporti > 0 && !stampa && <p>{S.spiegaSupporti}</p>}
        {inCorso && strato && <p><strong>{fmt(S.inStampa, { s: strato, tot: nStrati })}</strong></p>}
        {stampa?.finita && <p className="esito esito-ok">{nSupporti > 0 && !stampa.supportiTolti ? S.finitaConSupporti : S.finita}</p>}
      </div>
    </div>
  );
}
