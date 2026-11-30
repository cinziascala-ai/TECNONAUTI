// Esperimento "Sviluppo dei solidi": il solido si apre come una scatola di cartoncino fino allo sviluppo piano.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { movimentoRidotto } from '../../stato/qualita';
import { SOLIDI_DISPONIBILI, spigoli, type V3 } from '../solido/solidi';
import { MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { creaRete, facceAperte, normalePoligono, type Rete } from './sviluppo';

const S = T.attivita.sviluppo;
const K = 62;
const LUCE: V3 = (() => {
  const l: V3 = [0.35, 0.85, 0.4];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();
const CURVI: IdSolido[] = ['cilindro', 'cono'];

interface Camera {
  destra: V3;
  su: V3;
  verso: V3;
}
function camera(giro: number, alto: boolean): Camera {
  const e = alto ? Math.PI / 2 - 1e-4 : (32 * Math.PI) / 180;
  // dall'alto lo sviluppo si vede dritto, come sul foglio
  const f = alto ? 0 : (giro * Math.PI) / 180;
  return {
    verso: [Math.cos(e) * Math.sin(f), Math.sin(e), Math.cos(e) * Math.cos(f)],
    destra: [Math.cos(f), 0, -Math.sin(f)],
    su: [-Math.sin(e) * Math.sin(f), Math.cos(e), -Math.sin(e) * Math.cos(f)],
  };
}
const prod = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export default function SviluppoSolido({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'sviluppo-solido'>>) {
  const [solido, setSolido] = useState<IdSolido>(attivita.solidi[0]);
  const [apertura, setApertura] = useState(0);
  const [giro, setGiro] = useState(35);
  const [alto, setAlto] = useState(false);
  const [aperti, setAperti] = useState<Set<IdSolido>>(new Set());
  const anim = useRef(0);

  const rete = useMemo(() => creaRete(solido, SOLIDI_DISPONIBILI[solido]()), [solido]);

  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  useEffect(() => {
    if (apertura < 0.999 || aperti.has(solido)) return;
    const nuovi = new Set(aperti).add(solido);
    setAperti(nuovi);
    if (nuovi.size >= Math.min(2, attivita.solidi.length)) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apertura, solido]);

  function animaVerso(fine: number) {
    cancelAnimationFrame(anim.current);
    if (movimentoRidotto()) {
      setApertura(fine);
      return;
    }
    const inizio = apertura, t0 = performance.now(), durata = 2200 * Math.abs(fine - inizio) + 200;
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / durata);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setApertura(inizio + (fine - inizio) * e);
      if (k < 1) anim.current = requestAnimationFrame(passo);
    };
    anim.current = requestAnimationFrame(passo);
  }

  const s = rete.solido;
  const poliedro = !CURVI.includes(solido);
  const nSpigoli = spigoli(s.facce).length;
  return (
    <div className="sviluppo">
      <div className="riga">
        {attivita.solidi.length > 1 && (
          <label className="campo campo-riga">
            {T.attivita.solido.scegli}
            <select
              value={solido}
              onChange={(e) => {
                cancelAnimationFrame(anim.current);
                setSolido(e.target.value as IdSolido);
                setApertura(0);
              }}
            >
              {attivita.solidi.map((x) => (
                <option key={x} value={x}>
                  {SOLIDI_DISPONIBILI[x]().nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="pulsante pulsante-primario" onClick={() => animaVerso(apertura > 0.5 ? 0 : 1)}>
          {apertura > 0.5 ? S.chiudi : S.apri}
        </button>
        <label className="campo campo-riga piccolo">
          {S.apertura}
          <input type="range" min={0} max={100} value={Math.round(apertura * 100)} onChange={(e) => { cancelAnimationFrame(anim.current); setApertura(Number(e.target.value) / 100); }} />
        </label>
        <label className="campo campo-riga piccolo">
          {S.giro}
          <input type="range" min={0} max={360} value={giro} disabled={alto} onChange={(e) => setGiro(Number(e.target.value))} />
        </label>
        <label className="riga piccolo">
          <input type="checkbox" checked={alto} onChange={(e) => setAlto(e.target.checked)} /> {S.dallAlto}
        </label>
      </div>
      <ZoomPan>
        <Disegno rete={rete} apertura={apertura} cam={camera(giro, alto)} />
      </ZoomPan>
      <p className="leggibile" aria-live="polite">
        {apertura > 0.999 ? S.spiegaAperto : apertura < 0.001 ? S.spiegaChiuso : S.spiegaMeta}
      </p>
      {poliedro ? (
        <p className="tenue piccolo">{fmt(S.eulero, { f: s.facce.length, v: s.vertici.length, s: nSpigoli })}</p>
      ) : (
        <p className="tenue piccolo">{solido === 'cilindro' ? S.notaCilindro : S.notaCono}</p>
      )}
    </div>
  );
}

function Disegno({ rete, apertura, cam }: { rete: Rete; apertura: number; cam: Camera }) {
  const p2 = (v: V3): [number, number] => [prod(v, cam.destra) * K, -prod(v, cam.su) * K];

  // inquadratura fissa: comprende il solido chiuso e lo sviluppo aperto
  const vb = useMemo(() => {
    const pts = [0, 0.5, 1].flatMap((t) => facceAperte(rete, t).flat()).map(p2);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const m = 24;
    return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rete, cam.destra[0], cam.destra[2], cam.su[1]]);

  const esterni = useMemo(() => versiEsterni(rete), [rete]);
  const facce = facceAperte(rete, apertura);
  const steso = apertura > 0.97;
  // spigoli da non disegnare: quelli tra due strisce della superficie curva
  const lisci = new Set<string>();
  rete.cerniere.forEach((c, i) => {
    if (c && !c.piega) lisci.add(`${i}:${c.a}-${c.b}`).add(`${c.padre}:${c.a}-${c.b}`);
  });
  const pieghe = new Set<string>();
  rete.cerniere.forEach((c, i) => {
    if (c?.piega) pieghe.add(`${i}:${c.a}-${c.b}`).add(`${c.padre}:${c.a}-${c.b}`);
  });
  const ha = (insieme: Set<string>, f: number, a: number, b: number) => insieme.has(`${f}:${a}-${b}`) || insieme.has(`${f}:${b}-${a}`);

  const ordine = facce
    .map((punti, i) => ({ i, punti, z: punti.reduce((s, q) => s + prod(q, cam.verso), 0) / punti.length }))
    .sort((x, y) => x.z - y.z);

  return (
    <svg viewBox={vb.join(' ')} className="foglio-sviluppo" role="img" aria-label={`${S.titoloDisegno}: ${rete.solido.nome}`}>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#fffdf8" />
      {ordine.map(({ i, punti }) => {
        const n = normalePoligono(punti);
        // il cartoncino ha due lati: fuori colorato, dentro più chiaro
        const fuori = prod(n, cam.verso) >= 0 === esterni[i];
        const luce = 0.62 + 0.38 * Math.abs(prod(n, LUCE));
        const colore = fuori ? `hsl(34 58% ${Math.round(52 + 22 * luce)}%)` : `hsl(40 40% ${Math.round(80 + 14 * luce)}%)`;
        const d = punti.map((q, k) => `${k ? 'L' : 'M'}${p2(q).join(' ')}`).join(' ') + 'Z';
        const f = rete.solido.facce[i];
        return (
          <g key={i}>
            <path d={d} fill={colore} stroke={colore} strokeWidth="0.8" strokeLinejoin="round" />
            {f.map((a, k) => {
              const b = f[(k + 1) % f.length];
              if (ha(lisci, i, a, b)) return null;
              const [x1, y1] = p2(punti[k]), [x2, y2] = p2(punti[(k + 1) % f.length]);
              const piega = steso && ha(pieghe, i, a, b);
              return piega ? (
                <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray={TRATTEGGIO.trattini} />
              ) : (
                <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth={1.6} strokeLinecap="round" />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Per ogni faccia: true se la normale calcolata dall'ordine dei vertici punta fuori dal solido chiuso.
 * Le rotazioni conservano l'ordine dei vertici, quindi vale anche per la faccia aperta.
 */
function versiEsterni(rete: Rete): boolean[] {
  const { vertici, facce } = rete.solido;
  const media = (pp: V3[]): V3 => pp.reduce<V3>((s, v) => [s[0] + v[0] / pp.length, s[1] + v[1] / pp.length, s[2] + v[2] / pp.length], [0, 0, 0]);
  const centro = media(vertici);
  return facce.map((f) => {
    const orig = f.map((j) => vertici[j]);
    const cf = media(orig);
    return prod(normalePoligono(orig), [cf[0] - centro[0], cf[1] - centro[1], cf[2] - centro[2]]) > 0;
  });
}
