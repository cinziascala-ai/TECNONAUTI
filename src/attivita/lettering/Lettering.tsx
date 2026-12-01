// Attività "Stampatello tecnico": costruire le lettere sulla griglia unendo i punti, poi scrivere il proprio nome.
import { useRef, useState, type PointerEvent } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { MATITA_2H, MATITA_HB } from '../matita';
import { ALTEZZA, LARGHEZZA, SFIDE, confronta, normalizza, tratti, type Punto, type Tratto } from './alfabeto';

const K = T.attivita.lettering;
const Q = 44; // pixel per quadretto
const M = 26; // margine

function Griglia({ disegno, scelto, modello, onTocca }: { disegno: Tratto[]; scelto: Punto | null; modello: string | null; onTocca: (p: Punto) => void }) {
  const W = LARGHEZZA * Q + 2 * M, H = ALTEZZA * Q + 2 * M + 40; // spazio in basso per i pulsanti dello zoom
  const f = (p: Punto) => [M + p[0] * Q, M + p[1] * Q];
  const tocca = (e: PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const x = Math.round((q.x - M) / Q), y = Math.round((q.y - M) / Q);
    if (x < 0 || y < 0 || x > LARGHEZZA || y > ALTEZZA) return;
    if (Math.hypot(q.x - (M + x * Q), q.y - (M + y * Q)) > Q * 0.45) return;
    onTocca([x, y]);
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-lettering" role="img" aria-label={K.grigliaDescrizione} onPointerDown={tocca}>
      <rect width={W} height={H} fill="#fffdf8" />
      {Array.from({ length: LARGHEZZA + 1 }, (_, i) => <line key={`v${i}`} x1={M + i * Q} y1={M} x2={M + i * Q} y2={M + ALTEZZA * Q} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />)}
      {Array.from({ length: ALTEZZA + 1 }, (_, i) => <line key={`o${i}`} x1={M} y1={M + i * Q} x2={M + LARGHEZZA * Q} y2={M + i * Q} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />)}
      {modello && tratti(modello).map(([a, b], i) => { const [x1, y1] = f(a), [x2, y2] = f(b); return <line key={`m${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e0a23b" strokeWidth="10" strokeLinecap="round" opacity="0.3" />; })}
      {disegno.map(([a, b], i) => { const [x1, y1] = f(a), [x2, y2] = f(b); return <line key={`d${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MATITA_HB.colore} strokeWidth="5" strokeLinecap="round" />; })}
      {Array.from({ length: (LARGHEZZA + 1) * (ALTEZZA + 1) }, (_, i) => {
        const x = i % (LARGHEZZA + 1), y = Math.floor(i / (LARGHEZZA + 1));
        const sel = scelto && scelto[0] === x && scelto[1] === y;
        return <circle key={`p${i}`} cx={M + x * Q} cy={M + y * Q} r={sel ? 8 : 4} fill={sel ? '#c8502a' : '#5a4a36'} />;
      })}
      <text x={M - 8} y={M + 4} fontSize="11" textAnchor="end" fill="#5a4a36">0</text>
      <text x={M - 8} y={M + ALTEZZA * Q + 4} fontSize="11" textAnchor="end" fill="#5a4a36">{ALTEZZA}</text>
    </svg>
  );
}

/** Una scritta nel nostro stampatello: ogni lettera larga 4 quadretti, 1 quadretto di spazio. */
function Scritta({ testo }: { testo: string }) {
  const q = 9, passo = (LARGHEZZA + 1.5) * q;
  const lettere = [...testo];
  const W = Math.max(1, lettere.length) * passo + q, H = ALTEZZA * q + 2 * q;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="scritta-lettering" role="img" aria-label={fmt(K.scrittaDescrizione, { t: testo.trim() })}>
      <rect width={W} height={H} fill="#fffdf8" />
      <line x1="0" y1={q} x2={W} y2={q} stroke={MATITA_2H.colore} strokeWidth="0.6" />
      <line x1="0" y1={q + ALTEZZA * q} x2={W} y2={q + ALTEZZA * q} stroke={MATITA_2H.colore} strokeWidth="0.6" />
      {lettere.map((l, i) => tratti(l).map(([a, b], j) => (
        <line key={`${i}-${j}`} x1={q + i * passo + a[0] * q} y1={q + a[1] * q} x2={q + i * passo + b[0] * q} y2={q + b[1] * q} stroke={MATITA_HB.colore} strokeWidth="2.4" strokeLinecap="round" />
      )))}
    </svg>
  );
}

export default function Lettering({ onCompletata }: PropsAttivita<AttivitaDi<'lettering'>>) {
  const [k, setK] = useState(0);
  const [disegni, setDisegni] = useState<Tratto[][]>(SFIDE.map(() => []));
  const [scelto, setScelto] = useState<Punto | null>(null);
  const [aiuto, setAiuto] = useState(false);
  const [esito, setEsito] = useState<ReturnType<typeof confronta> | null>(null);
  const [giuste, setGiuste] = useState<Set<string>>(new Set());
  const [nome, setNome] = useState('');
  const fatto = useRef(false);
  const lettera = SFIDE[k];
  const disegno = disegni[k];

  const cambia = (d: Tratto[]) => { setDisegni((v) => v.map((x, i) => (i === k ? d : x))); setEsito(null); };
  const tocca = (p: Punto) => {
    if (!scelto) return setScelto(p);
    if (scelto[0] === p[0] && scelto[1] === p[1]) return setScelto(null);
    cambia([...disegno, [scelto, p]]);
    setScelto(p); // si continua dal punto appena raggiunto, come con la matita
  };
  const controlla = () => {
    const r = confronta(lettera, disegno);
    setEsito(r);
    if (!r.giusta) return;
    reagisci('gioia', 1400);
    setGiuste((g) => {
      const n = new Set(g).add(lettera);
      if (n.size === SFIDE.length && !fatto.current) {
        fatto.current = true;
        onCompletata();
      }
      return n;
    });
  };
  const vai = (i: number) => { setK(i); setScelto(null); setEsito(null); setAiuto(false); };

  return (
    <div className="lettering">
      <div className="gruppo-scelte" role="group" aria-label={K.lettere}>
        {SFIDE.map((l, i) => (
          <button key={l} type="button" className="scelta" aria-pressed={k === i} onClick={() => vai(i)}>{giuste.has(l) ? '✓ ' : ''}{fmt(K.lettera, { l })}</button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{fmt(K.consegna, { l: lettera })}</strong></p>
      <div className="lettering-banco">
        <ZoomPan>
          <Griglia disegno={disegno} scelto={scelto} modello={aiuto ? lettera : null} onTocca={tocca} />
        </ZoomPan>
        <div className="lettering-comandi">
          <div className="lettering-modello" aria-hidden="true"><Scritta testo={lettera} /></div>
          <p className="tenue piccolo">{scelto ? K.continua : K.istruzioni}</p>
          <div className="riga">
            <button type="button" className="pulsante pulsante-primario" disabled={!disegno.length} onClick={controlla}>{K.controlla}</button>
            <button type="button" className="pulsante" disabled={!disegno.length} onClick={() => { cambia(disegno.slice(0, -1)); setScelto(null); }}>{K.annulla}</button>
            <button type="button" className="pulsante" disabled={!disegno.length} onClick={() => { cambia([]); setScelto(null); }}>{K.cancella}</button>
          </div>
          <label className="riga piccolo"><input type="checkbox" checked={aiuto} onChange={(e) => setAiuto(e.target.checked)} /> {K.aiuto}</label>
          <p className={`esito ${esito?.giusta ? 'esito-ok' : ''}`} role="status" aria-live="polite">
            {esito && (esito.giusta ? K.giusta : fmt(K.sbagliata, { m: esito.mancanti, p: esito.inPiu }))}
          </p>
          <p className="tenue piccolo">{K.regole}</p>
        </div>
      </div>
      <div className="lettering-nome">
        <label className="campo">
          <span>{K.nome}</span>
          <input type="text" value={nome} maxLength={14} onChange={(e) => setNome(e.target.value)} placeholder={K.segnaposto} />
        </label>
        {normalizza(nome).trim() && <Scritta testo={normalizza(nome)} />}
        <p className="tenue piccolo">{K.nomeSpiega}</p>
      </div>
    </div>
  );
}
