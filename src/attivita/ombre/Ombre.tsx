// Esperimento "Dove cade l'ombra?": toccare il terreno dove finisce l'ombra portata, con il sole e con una lampada.
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { PROVE, angoloSole, cima, fineOmbra, giusta, piede, type Prova } from './luce';

const K = T.attivita.ombre;
const U = 46; // pixel per quadretto
const X0 = -1.5, X1 = 10.5, ALTO = 5;
const num = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

/** Posizione in cui disegnare la sorgente di luce. */
function sorgente(p: Prova): [number, number] {
  if (p.luce.tipo === 'lampada') return [p.luce.x, p.luce.y];
  const [x, h] = cima(p.oggetto);
  const a = Math.atan(p.luce.pendenza);
  const k = Math.min((x - X0 - 0.6) / Math.cos(a), (ALTO - 0.6 - h) / Math.sin(a));
  return [x - k * Math.cos(a), h + k * Math.sin(a)];
}

function Scena({ prova, tocco, controllato, raggio, ombra, onTocco }: { prova: Prova; tocco: number | null; controllato: boolean; raggio: 'no' | 'aiuto' | 'giusto'; ombra: boolean; onTocco: (x: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const [sx, sy] = sorgente(prova);
  const fine = fineOmbra(prova);
  const o = prova.oggetto;
  const X = (x: number) => x * U, Y = (y: number) => -y * U;
  const tocca = (e: PointerEvent<SVGSVGElement>) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    onTocco(Math.min(10, Math.max(0, Math.round((pt.x / U) * 2) / 2)));
  };
  return (
    <svg ref={svg} viewBox={`${X0 * U} ${-ALTO * U} ${(X1 - X0) * U} ${(ALTO + 0.9) * U}`} className="foglio-ombre" role="img" aria-label={K.disegno} onPointerDown={tocca}>
      <rect x={X0 * U} y={-ALTO * U} width={(X1 - X0) * U} height={ALTO * U} fill={prova.luce.tipo === 'sole' ? '#eaf3fa' : '#2e2a3a'} />
      <rect x={X0 * U} y="0" width={(X1 - X0) * U} height={0.9 * U} fill="#d9c9a8" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(ALTO)} stroke={prova.luce.tipo === 'sole' ? '#c9d9e6' : '#433d52'} strokeDasharray="2 4" />
          <line x1={X(i)} y1="0" x2={X(i)} y2="6" stroke="#3b2f2a" />
          <text x={X(i)} y="22" fontSize="15" fontWeight="700" textAnchor="middle" fill="#3b2f2a">{i}</text>
        </g>
      ))}
      <line x1={X0 * U} y1="0" x2={X1 * U} y2="0" stroke="#3b2f2a" strokeWidth="2" />
      {ombra && <rect x={X(piede(o))} y="1" width={X(fine) - X(piede(o))} height="9" fill="#3b2f2a" opacity="0.75" />}
      {o.tipo === 'palo' ? (
        <line x1={X(o.x)} y1={Y(0)} x2={X(o.x)} y2={Y(o.h)} stroke={prova.luce.tipo === 'sole' ? '#7a4b2a' : '#c08a58'} strokeWidth="7" strokeLinecap="round" />
      ) : (
        <>
          <rect x={X(o.x)} y={Y(o.h)} width={o.l * U} height={o.h * U} fill="#e8b46a" stroke="#3b2f2a" strokeWidth="2" />
          {ombra && <rect x={X(o.x + o.l) - 10} y={Y(o.h)} width="10" height={o.h * U} fill="#3b2f2a" opacity="0.35" />}
        </>
      )}
      {raggio !== 'no' && (
        <line x1={X(sx)} y1={Y(sy)} x2={X(fine)} y2={Y(0)} stroke={raggio === 'giusto' ? '#e0a000' : '#c8502a'} strokeWidth="2.5" strokeDasharray={raggio === 'aiuto' ? '7 5' : undefined} />
      )}
      {prova.luce.tipo === 'sole' ? (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={X(sx) + 20 * Math.cos(a)} y1={Y(sy) + 20 * Math.sin(a)} x2={X(sx) + 28 * Math.cos(a)} y2={Y(sy) + 28 * Math.sin(a)} stroke="#e0a000" strokeWidth="3" strokeLinecap="round" />;
          })}
          <circle cx={X(sx)} cy={Y(sy)} r="15" fill="#f6c431" />
        </g>
      ) : (
        <g>
          <line x1={X(sx)} y1={Y(ALTO)} x2={X(sx)} y2={Y(sy) - 12} stroke="#c9c2b6" strokeWidth="2" />
          <circle cx={X(sx)} cy={Y(sy)} r="26" fill="#ffe9a8" opacity="0.35" />
          <circle cx={X(sx)} cy={Y(sy)} r="11" fill="#ffd34d" stroke="#8a6d1a" strokeWidth="1.5" />
        </g>
      )}
      {tocco !== null && (
        <path d={`M${X(tocco)},0 l-8,-14 h16 z`} fill={!controllato ? '#3f5fbf' : giusta(prova, tocco) ? '#2f7d4f' : '#c8502a'} />
      )}
    </svg>
  );
}

export default function Ombre({ onCompletata }: PropsAttivita<AttivitaDi<'ombre'>>) {
  const [indice, setIndice] = useState(0);
  const [tocco, setTocco] = useState<number | null>(null);
  const [errori, setErrori] = useState(0);
  const [controllato, setControllato] = useState(false);
  const [risolta, setRisolta] = useState(false);
  const fatto = useRef(false);
  const prova = PROVE[indice];
  const ultima = indice === PROVE.length - 1;
  useEffect(() => {
    if (risolta && ultima && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [risolta, ultima]);
  // il tocco mette il segno (a mezzo quadretto), le frecce lo spostano, «Controlla» verifica
  const metti = (x: number) => {
    if (risolta) return;
    setTocco(x);
    setControllato(false);
  };
  const sposta = (d: number) => metti(Math.min(10, Math.max(0, (tocco ?? 0) + d)));
  const controlla = () => {
    if (tocco === null || risolta) return;
    setControllato(true);
    if (giusta(prova, tocco)) {
      setRisolta(true);
      reagisci('gioia', 1000);
    } else setErrori((e) => e + 1);
  };
  const avanti = () => {
    setIndice((i) => i + 1);
    setTocco(null);
    setErrori(0);
    setControllato(false);
    setRisolta(false);
  };
  const oggetto = K.oggetti[prova.oggetto.tipo];
  const consegna = prova.luce.tipo === 'sole'
    ? fmt(K.consegnaSole, { a: Math.round(angoloSole(prova.luce.pendenza)), o: oggetto, h: prova.oggetto.h })
    : fmt(K.consegnaLampada, { y: prova.luce.y, o: oggetto, h: prova.oggetto.h });
  const sorgenteNome = prova.luce.tipo === 'sole' ? K.sole : K.lampada;

  return (
    <div className="ombre">
      <ul className="sfide-elenco">
        {PROVE.map((_, i) => <li key={i} className={i < indice || (i === indice && risolta) ? 'sfida-ok' : ''}>{i < indice || (i === indice && risolta) ? '✓ ' : ''}{fmt(K.prova, { n: i + 1 })}</li>)}
      </ul>
      <p className="sfida-testo"><strong>{consegna}</strong></p>
      <Scena prova={prova} tocco={tocco} controllato={controllato} raggio={risolta ? 'giusto' : errori >= 2 ? 'aiuto' : 'no'} ombra={risolta} onTocco={metti} />
      {!risolta && (
        <div className="ombre-comandi">
          <button type="button" className="pulsante" onClick={() => sposta(-0.5)} disabled={tocco === null} aria-label={K.sinistra}>◀</button>
          <span aria-live="polite">{tocco === null ? K.nessunSegno : fmt(K.segno, { x: num(tocco) })}</span>
          <button type="button" className="pulsante" onClick={() => sposta(0.5)} disabled={tocco === null} aria-label={K.destra}>▶</button>
          <button type="button" className="pulsante pulsante-primario" onClick={controlla} disabled={tocco === null}>{K.controlla}</button>
        </div>
      )}
      <div className="leggibile" aria-live="polite">
        {risolta ? (
          <>
            <p className="esito esito-ok">{fmt(K.giusto, { x: num(fineOmbra(prova)) })} {K.spiegazioni[indice]}</p>
            {!ultima && <button type="button" className="pulsante pulsante-primario" onClick={avanti}>{K.avanti}</button>}
            {ultima && <p className="esito esito-ok">{K.tutte}</p>}
          </>
        ) : controllato && tocco !== null ? (
          <p className="esito">{fmt(K.sbagliato, { x: num(tocco) })} {errori >= 2 ? K.aiuto : fmt(K.suggerimento, { s: sorgenteNome, o: oggetto })}</p>
        ) : (
          <p className="tenue">{K.comeSi}</p>
        )}
      </div>
      <p className="tenue piccolo leggibile">{K.spiega}</p>
    </div>
  );
}
