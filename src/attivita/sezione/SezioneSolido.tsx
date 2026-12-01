// Esperimento "Sezione": un piano taglia il solido; la sezione si vede sul solido e in vera forma.
import { useEffect, useMemo, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdSolido } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { SOLIDI_DISPONIBILI, lineeVista, type Solido, type V3 } from '../solido/solidi';
import { ASSONOMETRIE, lineeAssonometria, proietta } from '../assonometria/proiezioni';
import { MATITA_2H, MATITA_HB, TRATTEGGIO } from '../matita';
import type { PropsAttivita } from '../registro';
import { basePiano, intervallo, nomeSezione, normalePiano, parteTagliata, sezione, veraForma, type NomeSezione } from './taglio';

const S = T.attivita.sezione;
const K = 70;
const ISO = ASSONOMETRIE.isometrica;
const NOMI = S.nomi as Record<NomeSezione, string>;

export default function SezioneSolido({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'sezione-solido'>>) {
  const [solido, setSolido] = useState<IdSolido>(attivita.solidi[0]);
  const [inclinazione, setInclinazione] = useState(0);
  const [posizione, setPosizione] = useState(50);
  const [visti, setVisti] = useState<Set<NomeSezione>>(new Set());
  const [tagliato, setTagliato] = useState(false);

  const s = useMemo(() => SOLIDI_DISPONIBILI[solido](), [solido]);
  const n = useMemo(() => normalePiano(inclinazione), [inclinazione]);
  const [dmin, dmax] = intervallo(s, n);
  const d = dmin + ((dmax - dmin) * posizione) / 100;
  const poligono = sezione(s, n, d);
  const nome = nomeSezione(solido, s, inclinazione, poligono);

  useEffect(() => {
    if (nome === 'nessuna' || visti.has(nome)) return;
    const nuovi = new Set(visti).add(nome);
    setVisti(nuovi);
    if (nuovi.size === 3) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nome]);

  return (
    <div className="sezione-solido">
      <div className="riga">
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
        <label className="campo campo-riga piccolo">
          {fmt(S.inclinazione, { g: inclinazione })}
          <input type="range" min={0} max={90} value={inclinazione} onChange={(e) => setInclinazione(Number(e.target.value))} />
        </label>
        <label className="campo campo-riga piccolo">
          {S.posizione}
          <input type="range" min={1} max={99} value={posizione} onChange={(e) => setPosizione(Number(e.target.value))} />
        </label>
        <span className="gruppo-scelte" role="group" aria-label={S.piani}>
          <button type="button" className="scelta" aria-pressed={inclinazione === 0} onClick={() => setInclinazione(0)}>
            {S.orizzontale}
          </button>
          <button type="button" className="scelta" aria-pressed={inclinazione === 90} onClick={() => setInclinazione(90)}>
            {S.verticale}
          </button>
          <button type="button" className="scelta" aria-pressed={inclinazione === 35} onClick={() => setInclinazione(35)}>
            {S.inclinato}
          </button>
        </span>
      </div>
      <div className="riga">
        <span className="gruppo-scelte" role="group" aria-label={S.mostra}>
          <button type="button" className="scelta" aria-pressed={!tagliato} onClick={() => setTagliato(false)}>
            {S.intero}
          </button>
          <button type="button" className="scelta" aria-pressed={tagliato} onClick={() => setTagliato(true)}>
            {inclinazione > 60 ? S.dietro : S.sotto}
          </button>
        </span>
        {tagliato && <span className="tenue piccolo">{S.tolto}</span>}
      </div>
      <p className="leggibile" aria-live="polite">
        <strong>{fmt(S.risultato, { nome: NOMI[nome] })}</strong> {S.spiega[nome as keyof typeof S.spiega] ?? ''}
      </p>
      <div className="sezione-fogli">
        <ZoomPan>
          <SolidoTagliato solido={s} n={n} d={d} poligono={poligono} tagliato={tagliato && poligono.length >= 3} />
        </ZoomPan>
        <VeraForma solido={s} poligono={poligono} n={n} d={d} titolo={S.veraForma} />
      </div>
      <p className="tenue piccolo">{fmt(S.trovate, { n: visti.size, elenco: [...visti].map((x) => NOMI[x]).join(', ') || '—' })}</p>
    </div>
  );
}

function SolidoTagliato({ solido, n, d, poligono, tagliato }: { solido: Solido; n: V3; d: number; poligono: V3[]; tagliato: boolean }) {
  const { vertici, nome } = solido;
  const p = (v: V3): [number, number] => {
    const [u, w] = proietta(ISO, v);
    return [u * K, -w * K];
  };
  // solido intero, oppure la parte che resta sotto (o dietro) il piano e, leggero, il pezzo tolto
  const linee = useMemo(() => {
    const r = tagliato ? parteTagliata(solido, n, d, 'sotto') : solido;
    return lineeAssonometria(ISO, r.vertici, r.facce);
  }, [solido, n, d, tagliato]);
  const tolto = useMemo(() => {
    if (!tagliato) return [];
    const r = parteTagliata(solido, n, d, 'sopra');
    return lineeAssonometria(ISO, r.vertici, r.facce).filter((l) => !l.nascosta);
  }, [solido, n, d, tagliato]);
  // il piano: un rettangolo centrato sul solido
  const c = vertici.reduce<V3>((m, v) => [m[0] + v[0] / vertici.length, m[1] + v[1] / vertici.length, m[2] + v[2] / vertici.length], [0, 0, 0]);
  const dc = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] - d;
  const pc: V3 = [c[0] - n[0] * dc, c[1] - n[1] * dc, c[2] - n[2] * dc];
  const [e1, e2] = basePiano(n);
  const a = 1.9, b = 1.9;
  const angolo = (sa: number, sb: number): V3 => [pc[0] + e1[0] * a * sa + e2[0] * b * sb, pc[1] + e1[1] * a * sa + e2[1] * b * sb, pc[2] + e1[2] * a * sa + e2[2] * b * sb];
  const piano = [angolo(-1, -1), angolo(1, -1), angolo(1, 1), angolo(-1, 1)].map(p);
  // inquadratura fissa per ogni solido
  const tutti = [...vertici.map(p), [-2.6 * K, -3.6 * K], [2.6 * K, 1.6 * K]] as [number, number][];
  const xs = tutti.map((q) => q[0]), ys = tutti.map((q) => q[1]);
  const vb = [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) - Math.min(...xs) + 40, Math.max(...ys) - Math.min(...ys) + 40];
  const percorso = (pts: [number, number][]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ') + 'Z';
  return (
    <svg viewBox={vb.join(' ')} className="foglio-sezione" role="img" aria-label={`${nome}: ${S.titoloSolido}`}>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#fffdf8" />
      <g strokeLinecap="round" opacity="0.55">
        {tolto.map((l, i) => {
          const [x1, y1] = p(l.a), [x2, y2] = p(l.b);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />;
        })}
      </g>
      <g strokeLinecap="round">
        {linee
          .filter((l) => l.nascosta)
          .map((l, i) => {
            const [x1, y1] = p(l.a), [x2, y2] = p(l.b);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={TRATTEGGIO.colore} strokeWidth={TRATTEGGIO.spessore} strokeDasharray={TRATTEGGIO.trattini} />;
          })}
      </g>
      <path d={percorso(piano)} fill="#9dbad6" fillOpacity="0.32" stroke={MATITA_2H.colore} strokeWidth="1" />
      {poligono.length >= 3 && <path d={percorso(poligono.map(p))} fill="#c8643b" fillOpacity="0.55" stroke="#9b3424" strokeWidth="2" strokeLinejoin="round" />}
      <g strokeLinecap="round">
        {linee
          .filter((l) => !l.nascosta)
          .map((l, i) => {
            const [x1, y1] = p(l.a), [x2, y2] = p(l.b);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} />;
          })}
      </g>
    </svg>
  );
}

/**
 * Vista perpendicolare al piano, guardando dal lato del pezzo tolto: la sezione in vera forma,
 * tratteggiata a 45° con il bordo spesso, e dietro di lei gli spigoli in vista del resto del solido.
 */
function VeraForma({ solido, poligono, n, d, titolo }: { solido: Solido; poligono: V3[]; n: V3; d: number; titolo: string }) {
  const [e1, e2] = basePiano(n);
  const sul = (p: V3): [number, number] => [(p[0] * e1[0] + p[1] * e1[1] + p[2] * e1[2]) * K, -(p[0] * e2[0] + p[1] * e2[1] + p[2] * e2[2]) * K];
  const resto = useMemo(() => {
    if (poligono.length < 3) return [];
    const r = parteTagliata(solido, n, d, 'sotto');
    return lineeVista(r.vertici, r.facce, n).filter((l) => !l.nascosta);
  }, [solido, n, d, poligono.length]);
  // inquadratura: tutto il solido visto in questa direzione (non cambia spostando il piano)
  const tutti = solido.vertici.map(sul);
  const xs = tutti.map((q) => q[0]), ys = tutti.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const lato = Math.max(3.2 * K, Math.max(...xs) - Math.min(...xs) + 40, Math.max(...ys) - Math.min(...ys) + 40);
  const vb = [cx - lato / 2, cy - lato / 2, lato, lato];
  const pts = veraForma(poligono, n).map(([u, v]) => [u * K, -v * K] as [number, number]);
  const percorso = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ') + 'Z';
  return (
    <figure className="sezione-vera">
      <svg viewBox={vb.join(' ')} role="img" aria-label={titolo}>
        <defs>
          <pattern id="tratteggio-sezione" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#9b3424" strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#fffdf8" />
        <g strokeLinecap="round">
          {resto.map((l, i) => {
            const [x1, y1] = sul(l.a), [x2, y2] = sul(l.b);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth="1.3" />;
          })}
        </g>
        {pts.length >= 3 && (
          <>
            <path d={percorso} fill="#f6dccd" />
            <path d={percorso} fill="url(#tratteggio-sezione)" stroke={MATITA_HB.colore} strokeWidth="3.2" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <figcaption className="tenue piccolo">{titolo}</figcaption>
    </figure>
  );
}
