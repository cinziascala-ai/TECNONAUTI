// Esperimento "Migliora la casa": interventi di risparmio energetico, consumi e classe energetica.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import { CLASSI, COSTI, DISPERSIONI, bilancio, dispersioni, type Casa, type Impianto, type Intervento, type Parte } from './energia';

const C = T.attivita.casa;
const COLORI_CLASSI = ['#1a7f3c', '#2f9a45', '#55ad3f', '#7cbf3a', '#b9d33a', '#f2d23b', '#f4ac34', '#ee7d2d', '#e2522a', '#c8302a'];
const INTERVENTI: Intervento[] = ['cappotto', 'tetto', 'finestre', 'valvole', 'solareTermico', 'fotovoltaico', 'led'];
const IMPIANTI: Impianto[] = ['caldaia', 'condensazione', 'pompa'];
const euro = (n: number) => `${Math.round(n).toLocaleString('it-IT')} €`;

/** Frecce rosse di calore che esce: più sono spesse, più calore si perde da lì. */
function Calore({ x, y, angolo, parte, d }: { x: number; y: number; angolo: number; parte: Parte; d: Record<Parte, number> }) {
  const f = d[parte] / DISPERSIONI[parte];
  const w = 1.5 + 7 * f * (DISPERSIONI[parte] / 72);
  return (
    <g transform={`translate(${x} ${y}) rotate(${angolo})`} opacity={0.35 + 0.65 * f}>
      <path d="M0 0 q6 -6 12 0 t12 0 t12 0" fill="none" stroke="#d0412f" strokeWidth={w} strokeLinecap="round" />
      <path d="M36 -7 L46 0 L36 7" fill="none" stroke="#d0412f" strokeWidth={Math.max(2, w * 0.7)} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Disegno({ casa }: { casa: Casa }) {
  const i = casa.interventi;
  const d = dispersioni(casa);
  return (
    <svg viewBox="0 0 520 360" className="foglio-casa" role="img" aria-label={C.descrizione}>
      <rect width="520" height="360" fill="#eaf4f8" />
      <rect y="310" width="520" height="50" fill="#9fbf7a" />
      {/* sole */}
      <circle cx="470" cy="40" r="20" fill="#f6c86b" />
      {/* tetto e pareti */}
      <path d="M110 140 L250 40 L390 140 Z" fill="#b9682c" stroke="#5a3a26" strokeWidth="3" />
      {i.has('tetto') && <path d="M130 136 L250 52 L370 136" fill="none" stroke="#f2d23b" strokeWidth="9" strokeDasharray="4 3" />}
      <rect x="130" y="140" width="240" height="170" fill="#f4efe6" stroke="#5a3a26" strokeWidth="3" />
      {i.has('cappotto') && (
        <>
          <rect x="120" y="140" width="10" height="170" fill="#f2d23b" stroke="#c98d1e" />
          <rect x="370" y="140" width="10" height="170" fill="#f2d23b" stroke="#c98d1e" />
        </>
      )}
      <line x1="130" y1="225" x2="370" y2="225" stroke="#5a3a26" strokeWidth="3" />
      {/* finestre */}
      {[[160, 165], [300, 165], [160, 250], [300, 250]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="44" height="38" fill="#a9d6e5" stroke="#5a3a26" strokeWidth="2.5" />
          <line x1={x + 22} y1={y} x2={x + 22} y2={y + 38} stroke="#5a3a26" strokeWidth="2" />
          {i.has('finestre') && <rect x={x + 3} y={y + 3} width="38" height="32" fill="none" stroke="#fff" strokeWidth="1.5" />}
        </g>
      ))}
      <rect x="235" y="255" width="34" height="55" fill="#8a5a34" stroke="#5a3a26" strokeWidth="2.5" />
      {/* pannelli sul tetto */}
      {i.has('fotovoltaico') && (
        <g transform="translate(272 70) rotate(35.5)">
          {[0, 1, 2].map((q) => <rect key={q} x={q * 26} y="0" width="24" height="16" fill="#2f4f7a" stroke="#c9cdd2" strokeWidth="1.2" />)}
        </g>
      )}
      {i.has('solareTermico') && (
        <g transform="translate(160 105) rotate(-35.5)">
          <rect width="40" height="14" fill="#5a5f66" stroke="#c9cdd2" strokeWidth="1.2" />
          {[8, 16, 24, 32].map((q) => <line key={q} x1={q} y1="0" x2={q} y2="14" stroke="#c9cdd2" />)}
        </g>
      )}
      {/* impianto */}
      {casa.impianto === 'pompa' ? (
        <g><rect x="395" y="270" width="50" height="40" rx="4" fill="#e8ebee" stroke="#5a5f66" strokeWidth="2" /><circle cx="420" cy="290" r="13" fill="none" stroke="#5a5f66" strokeWidth="2" /><path d="M412 290 h16 M420 282 v16" stroke="#5a5f66" strokeWidth="2" /></g>
      ) : (
        <g><rect x="335" y="268" width="26" height="36" rx="3" fill={casa.impianto === 'condensazione' ? '#e8ebee' : '#c9b79a'} stroke="#5a3a26" strokeWidth="2" /><circle cx="348" cy="296" r="4" fill="#f08c1a" /></g>
      )}
      {/* termosifoni e lampadine */}
      {[[215, 200], [215, 285]].map(([x, y]) => (
        <g key={`t${y}`}>
          <rect x={x} y={y} width="28" height="18" fill="#fff" stroke="#8f969e" strokeWidth="1.5" />
          {[5, 11, 17, 23].map((q) => <line key={q} x1={x + q} y1={y} x2={x + q} y2={y + 18} stroke="#8f969e" />)}
          {i.has('valvole') && <circle cx={x + 31} cy={y + 9} r="3.5" fill="#2f6db3" />}
        </g>
      ))}
      {[[250, 148], [250, 233]].map(([x, y]) => <circle key={`l${y}`} cx={x} cy={y + 6} r="5" fill={i.has('led') ? '#fff8c5' : '#f6c86b'} stroke="#8f969e" />)}
      {/* calore che esce */}
      <Calore x={78} y={190} angolo={180} parte="pareti" d={d} />
      <Calore x={418} y={190} angolo={0} parte="pareti" d={d} />
      <Calore x={188} y={60} angolo={-125} parte="tetto" d={d} />
      <Calore x={312} y={60} angolo={-55} parte="tetto" d={d} />
      <Calore x={160} y={184} angolo={160} parte="finestre" d={d} />
      <Calore x={344} y={269} angolo={20} parte="finestre" d={d} />
    </svg>
  );
}

function Etichetta({ classe }: { classe: string }) {
  return (
    <svg viewBox="0 0 200 250" className="etichetta-energia" role="img" aria-label={fmt(C.classe, { c: classe })}>
      {CLASSI.map((c, q) => (
        <g key={c}>
          <path d={`M0 ${q * 24 + 4} H${70 + q * 10} l10 10 l-10 10 H0 Z`} fill={COLORI_CLASSI[q]} />
          <text x="8" y={q * 24 + 19} fontSize="13" fontWeight="800" fill="#fff">{c}</text>
          {c === classe && (
            <g>
              <path d={`M200 ${q * 24 + 4} H150 l-10 10 l10 10 H200 Z`} fill="#3b2f2a" />
              <text x="172" y={q * 24 + 19} fontSize="13" fontWeight="800" fill="#fff" textAnchor="middle">{c}</text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

export default function CasaEcologica({ onCompletata }: PropsAttivita<AttivitaDi<'casa-energia'>>) {
  const [casa, setCasa] = useState<Casa>({ interventi: new Set(), impianto: 'caldaia' });
  const b = bilancio(casa);
  const iniziale = bilancio({ interventi: new Set(), impianto: 'caldaia' });
  const riuscita = CLASSI.indexOf(b.classe) <= CLASSI.indexOf('B');
  const fatto = useRef(false);
  useEffect(() => {
    if (riuscita && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riuscita]);
  const cambia = (x: Intervento) => {
    const n = new Set(casa.interventi);
    if (n.has(x)) n.delete(x);
    else n.add(x);
    setCasa({ ...casa, interventi: n });
  };
  return (
    <div className="casa-ecologica">
      <p className="sfida-testo"><strong>{C.sfida}</strong></p>
      <div className="casa-banco">
        <ZoomPan>
          <Disegno casa={casa} />
        </ZoomPan>
        <Etichetta classe={b.classe} />
      </div>
      <div className="casa-scelte">
        <fieldset>
          <legend>{C.interventi}</legend>
          {INTERVENTI.map((x) => (
            <label key={x} className="campo-riga">
              <input type="checkbox" checked={casa.interventi.has(x)} onChange={() => cambia(x)} /> {C.nomi[x]} <span className="tenue piccolo">({euro(COSTI[x])})</span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>{C.impianto}</legend>
          {IMPIANTI.map((x) => (
            <label key={x} className="campo-riga">
              <input type="radio" name="impianto" checked={casa.impianto === x} onChange={() => setCasa({ ...casa, impianto: x })} /> {C.nomi[x]} {COSTI[x] > 0 && <span className="tenue piccolo">({euro(COSTI[x])})</span>}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(C.classe, { c: b.classe })}</strong> {riuscita ? C.riuscita : ''}</p>
        <p>{fmt(C.numeri, { q: Math.round(b.calore), ep: Math.round(b.primaria), b: euro(b.bolletta), r: euro(iniziale.bolletta - b.bolletta), co2: Math.round(b.co2).toLocaleString('it-IT'), s: euro(b.costo) })}</p>
        <p className="tenue piccolo">{C.nota}</p>
      </div>
    </div>
  );
}
