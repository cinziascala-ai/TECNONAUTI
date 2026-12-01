// Esperimento "Il motore in sezione": due tempi, quattro tempi a benzina e quattro tempi Diesel, animati o un tempo alla volta.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import {
  ALBERO,
  DURATA,
  FASI,
  LUCE_SCARICO,
  LUCE_TRAVASO,
  PMI,
  TESTA,
  accensione,
  aspirazioneCarter,
  faseA,
  gasCilindro,
  geometria,
  normalizza,
  quotaLuce,
  valvole,
  type Gas,
  type IdMotore,
} from './ciclo';

const M = T.attivita.motore;
const X1 = 164, X2 = 276; // pareti interne del cilindro
const FONDO = 282; // fine del cilindro, dove comincia il carter

const COLORI: Record<Gas, string> = {
  miscela: '#a9d6e5',
  miscelaCompressa: '#5fa8c8',
  aria: '#eaf4f8',
  ariaCalda: '#f3b27a',
  combustione: '#f08c1a',
  gasCombusti: '#9c9c9c',
  vuoto: 'transparent',
};
const COLORI_FASI = ['#a9d6e5', '#5fa8c8', '#f08c1a', '#9c9c9c', '#c9a0dc'];

/** Colore del gas nel cilindro, con le sfumature: l'aria del Diesel si scalda comprimendosi, la fiamma si spegne espandendosi. */
function coloreGas(motore: IdMotore, angolo: number) {
  const g = gasCilindro(motore, angolo);
  const f = faseA(motore, angolo);
  const t = (normalizza(motore, angolo) - f.da) / (f.a - f.da);
  if (g === 'ariaCalda') return `rgb(${Math.round(234 + (243 - 234) * t)},${Math.round(244 - (244 - 178) * t)},${Math.round(248 - (248 - 122) * t)})`;
  if (g === 'combustione') return `rgb(${Math.round(255 - 40 * t)},${Math.round(200 - 120 * t)},${Math.round(40 + 60 * t)})`;
  return COLORI[g];
}

function Freccia({ x, y, verso, colore = '#3b2f2a' }: { x: number; y: number; verso: 'destra' | 'sinistra' | 'su' | 'giu'; colore?: string }) {
  const r = { destra: 0, giu: 90, sinistra: 180, su: 270 }[verso];
  return <path d="M-12 0 H6 M0 -6 L8 0 L0 6" transform={`translate(${x} ${y}) rotate(${r})`} stroke={colore} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

function Disegno({ motore, angolo }: { motore: IdMotore; angolo: number }) {
  const g = geometria(angolo);
  const quattro = motore !== 'due-tempi';
  const v = valvole(motore, angolo);
  const acc = accensione(motore, angolo);
  const gas = coloreGas(motore, angolo);
  const fase = faseA(motore, angolo);
  // due tempi: luci nella parete del cilindro
  const yScarico = quotaLuce(LUCE_SCARICO.apre), yTravaso = quotaLuce(LUCE_TRAVASO.apre), fineLuci = PMI + 6;
  const scaricoAperto = !quattro && g.cieloPistone > yScarico;
  const travasoAperto = !quattro && g.cieloPistone > yTravaso;
  const carter = !quattro ? (aspirazioneCarter(angolo) ? COLORI.miscela : COLORI.miscelaCompressa) : '#f4efe6';
  // anello delle fasi
  const cx = 470, cy = 170, rA = 78;
  const durata = DURATA[motore];
  const punto = (gradi: number, r: number) => {
    const a = (gradi / durata) * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const arco = (da: number, a: number) => {
    const [x1, y1] = punto(da, rA), [x2, y2] = punto(a, rA);
    return `M${x1} ${y1} A${rA} ${rA} 0 ${(a - da) / durata > 0.5 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const [px, py] = punto(normalizza(motore, angolo), rA);
  return (
    <svg viewBox="0 0 600 440" className="foglio-motore" role="img" aria-label={`${M.nomi[motore]}: ${M.fasi[fase.id as keyof typeof M.fasi].nome}`}>
      <rect width="600" height="440" fill="#fffdf8" />
      {/* carter */}
      <rect x="118" y={FONDO} width="204" height="140" rx="40" fill={carter} stroke="#5a4a36" strokeWidth="3" />
      {/* gas nel cilindro, sopra il pistone */}
      <rect x={X1} y={TESTA} width={X2 - X1} height={Math.max(0, g.cieloPistone - TESTA)} fill={gas} />
      {/* pareti del cilindro (nel due tempi con le luci) */}
      {quattro ? (
        <>
          <rect x={X1 - 10} y={TESTA} width="10" height={FONDO - TESTA} fill="#8f969e" />
          <rect x={X2} y={TESTA} width="10" height={FONDO - TESTA} fill="#8f969e" />
        </>
      ) : (
        <>
          <rect x={X1 - 10} y={TESTA} width="10" height={yTravaso - TESTA} fill="#8f969e" />
          <rect x={X1 - 10} y={fineLuci} width="10" height={FONDO - fineLuci} fill="#8f969e" />
          <rect x={X2} y={TESTA} width="10" height={yScarico - TESTA} fill="#8f969e" />
          <rect x={X2} y={fineLuci} width="10" height={FONDO - fineLuci} fill="#8f969e" />
          {/* condotto di travaso: dal carter alla luce di travaso */}
          <path d={`M${X1 - 10} ${yTravaso} H${X1 - 34} V${FONDO + 30} H118`} fill="none" stroke={travasoAperto ? COLORI.miscela : '#d8d2c4'} strokeWidth="16" />
          <path d={`M${X1 - 10} ${yTravaso - 8} H${X1 - 42} V${FONDO + 22} M${X1 - 10} ${fineLuci} H${X1 - 26} V${FONDO + 38}`} fill="none" stroke="#5a4a36" strokeWidth="2" />
          {/* scarico */}
          <rect x={X2 + 10} y={yScarico} width="70" height={fineLuci - yScarico} fill={scaricoAperto ? COLORI.gasCombusti : '#ece7dc'} stroke="#5a4a36" strokeWidth="2" />
          {/* aspirazione nel carter, con la valvola lamellare */}
          <rect x="60" y="360" width="60" height="26" fill={aspirazioneCarter(angolo) ? COLORI.miscela : '#ece7dc'} stroke="#5a4a36" strokeWidth="2" />
          <line x1="120" y1="360" x2={aspirazioneCarter(angolo) ? 136 : 120} y2="386" stroke="#3b2f2a" strokeWidth="3" />
        </>
      )}
      {/* testata, valvole, candela o iniettore */}
      <rect x="140" y="38" width="160" height={TESTA - 38} fill="#a3a9b1" stroke="#5a4a36" strokeWidth="2" />
      {quattro && (
        <>
          <rect x="70" y="44" width="110" height="18" fill={v.aspirazione > 0.05 ? (motore === 'quattro-tempi-diesel' ? COLORI.aria : COLORI.miscela) : '#ece7dc'} stroke="#5a4a36" strokeWidth="2" />
          <rect x="260" y="44" width="110" height="18" fill={v.scarico > 0.05 ? COLORI.gasCombusti : '#ece7dc'} stroke="#5a4a36" strokeWidth="2" />
          {[{ x: 192, alza: v.aspirazione }, { x: 248, alza: v.scarico }].map((q) => (
            <g key={q.x} stroke="#3b2f2a" strokeWidth="2">
              <line x1={q.x} y1="22" x2={q.x} y2={TESTA - 2 + q.alza * 14} strokeWidth="4" />
              <path d={`M${q.x - 15} ${TESTA + q.alza * 14} L${q.x - 7} ${TESTA - 6 + q.alza * 14} H${q.x + 7} L${q.x + 15} ${TESTA + q.alza * 14} Z`} fill="#c9cdd2" />
            </g>
          ))}
        </>
      )}
      {motore === 'quattro-tempi-diesel' ? (
        <g><rect x="213" y="14" width="14" height="52" rx="3" fill="#4a4d52" /><path d="M215 66 h10 l-5 8 z" fill="#4a4d52" /></g>
      ) : (
        <g><rect x="212" y="10" width="16" height="30" rx="3" fill="#f3efe6" stroke="#5a4a36" strokeWidth="1.5" /><rect x="215" y="40" width="10" height="30" fill="#8f969e" /><line x1="220" y1="70" x2="220" y2="76" stroke="#3b2f2a" strokeWidth="2" /></g>
      )}
      {/* pistone, biella, albero motore */}
      <rect x={X1 + 1} y={g.cieloPistone} width={X2 - X1 - 2} height="52" rx="3" fill="#c9cdd2" stroke="#3b2f2a" strokeWidth="2" />
      {[8, 15].map((d) => <line key={d} x1={X1 + 1} y1={g.cieloPistone + d} x2={X2 - 1} y2={g.cieloPistone + d} stroke="#5a4a36" strokeWidth="1.5" />)}
      <circle cx={ALBERO.x} cy={ALBERO.y} r="64" fill="#d6dbe0" stroke="#5a4a36" strokeWidth="2" opacity="0.85" />
      <line x1={ALBERO.x} y1={ALBERO.y} x2={g.perno.x} y2={g.perno.y} stroke="#6b6f75" strokeWidth="18" strokeLinecap="round" />
      <line x1={g.spinotto.x} y1={g.spinotto.y} x2={g.perno.x} y2={g.perno.y} stroke="#4a4d52" strokeWidth="12" strokeLinecap="round" />
      <circle cx={g.spinotto.x} cy={g.spinotto.y} r="7" fill="#fff" stroke="#3b2f2a" strokeWidth="2" />
      <circle cx={g.perno.x} cy={g.perno.y} r="7" fill="#fff" stroke="#3b2f2a" strokeWidth="2" />
      <circle cx={ALBERO.x} cy={ALBERO.y} r="9" fill="#3b2f2a" />
      {/* scintilla della candela o spruzzo di gasolio, nella camera di scoppio sopra il pistone */}
      {acc.scintilla && (
        <g>
          <circle cx="220" cy={(TESTA + g.cieloPistone) / 2 + 2} r="16" fill="#fff36b" opacity="0.55" />
          <path d={`M220 ${TESTA + 2} l5 5 l-7 1 l6 6 l-10 -5 l6 -1 z`} fill="#fff36b" stroke="#c98d1e" strokeWidth="1.2" />
        </g>
      )}
      {acc.spruzzo &&
        Array.from({ length: 16 }, (_, i) => {
          const fila = (i % 4) + 1, alto = Math.max(4, g.cieloPistone - TESTA - 4);
          return <circle key={i} cx={220 + (i - 7.5) * 2.2 * fila} cy={TESTA + 2 + (fila * alto) / 4.5} r="1.8" fill="#7a5c2e" />;
        })}
      {/* frecce del gas */}
      {quattro && v.aspirazione > 0.2 && <Freccia x={110} y={53} verso="destra" />}
      {quattro && v.scarico > 0.2 && <Freccia x={340} y={53} verso="destra" />}
      {!quattro && scaricoAperto && <Freccia x={X2 + 50} y={(yScarico + fineLuci) / 2} verso="destra" />}
      {!quattro && travasoAperto && <Freccia x={X1 - 34} y={FONDO - 10} verso="su" />}
      {!quattro && aspirazioneCarter(angolo) && <Freccia x={88} y={373} verso="destra" />}
      {/* anello delle fasi: un giro dell'anello è un ciclo completo */}
      <circle cx={cx} cy={cy} r={rA} fill="none" stroke="#ece7dc" strokeWidth="22" />
      {FASI[motore].map((f, i) => (
        <path key={f.id} d={arco(f.da, f.a)} fill="none" stroke={COLORI_FASI[i % COLORI_FASI.length]} strokeWidth="22" opacity={f.id === fase.id ? 1 : 0.45} />
      ))}
      <circle cx={px} cy={py} r="9" fill="#3b2f2a" stroke="#fff" strokeWidth="2" />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b2f2a">{M.fasi[fase.id as keyof typeof M.fasi].nome}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="12" fill="#5a4a36">{fmt(M.angolo, { g: Math.round(normalizza(motore, angolo)) })}</text>
      {fase.attiva && <text x={cx} y={cy + 32} textAnchor="middle" fontSize="12" fontWeight="800" fill="#a8432f">{M.tempoAttivo}</text>}
    </svg>
  );
}

export default function MotoreTermico({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'motore-termico'>>) {
  const [motore, setMotore] = useState<IdMotore>(attivita.motori[0]);
  const [angolo, setAngolo] = useState(0);
  const [gira, setGira] = useState(false);
  const [velocita, setVelocita] = useState(90); // gradi al secondo
  const [visti, setVisti] = useState<Set<IdMotore>>(new Set());
  const percorso = useRef(0); // gradi percorsi con questo motore
  const fatto = useRef(false);

  function avanza(gradi: number) {
    setAngolo((a) => a + gradi);
    percorso.current += gradi;
    if (percorso.current >= DURATA[motore])
      setVisti((v) => (v.has(motore) ? v : new Set(v).add(motore)));
  }

  useEffect(() => {
    if (!gira) return;
    let ultimo = performance.now();
    const t = window.setInterval(() => {
      const ora = performance.now();
      avanza(Math.min(1, (ora - ultimo) / 1000) * velocita);
      ultimo = ora;
    }, 33);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gira, velocita, motore]);

  useEffect(() => {
    if (!fatto.current && attivita.motori.every((m) => visti.has(m))) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visti]);

  const fase = faseA(motore, angolo);
  const giro = Math.floor(normalizza(motore, angolo) / 360) + 1;
  function prossimaFase() {
    setGira(false);
    const a = normalizza(motore, angolo);
    const f = FASI[motore].find((x) => x.da > a + 0.01);
    avanza((f ? f.da : DURATA[motore]) - a);
  }

  return (
    <div className="motore-termico">
      {attivita.motori.length > 1 && (
        <div className="gruppo-scelte" role="group" aria-label={M.scegli}>
          {attivita.motori.map((m) => (
            <button key={m} type="button" className="scelta" aria-pressed={motore === m} onClick={() => { setMotore(m); setAngolo(0); percorso.current = 0; }}>
              {visti.has(m) ? '✓ ' : ''}{M.nomi[m]}
            </button>
          ))}
        </div>
      )}
      <div className="riga">
        <button type="button" className="pulsante pulsante-primario" onClick={() => setGira(!gira)}>{gira ? M.ferma : M.avvia}</button>
        <button type="button" className="pulsante" onClick={prossimaFase}>{M.successiva}</button>
        <label className="campo campo-riga piccolo">
          {M.velocita}
          <input type="range" min={20} max={360} step={10} value={velocita} onChange={(e) => setVelocita(Number(e.target.value))} />
        </label>
      </div>
      <ZoomPan>
        <Disegno motore={motore} angolo={angolo} />
      </ZoomPan>
      <div className="leggibile" aria-live="polite">
        <p>
          <strong>{M.fasi[fase.id as keyof typeof M.fasi].nome}.</strong> {M.fasi[fase.id as keyof typeof M.fasi].testo}
        </p>
        <p className="tenue piccolo">
          {fmt(M.giro, { n: giro, tot: DURATA[motore] / 360 })} {M.spiegaCiclo[motore]}
        </p>
      </div>
      <p className="tenue piccolo">{fmt(M.visti, { n: visti.size, tot: attivita.motori.length })}</p>
    </div>
  );
}
