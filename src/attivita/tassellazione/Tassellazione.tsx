// Attività "Tassellazioni": quali poligoni regolari coprono il piano, poi un modulo da inventare con «rosicchia e sposta».
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { POLIGONI, PROFILI, contorno, intornoAlVertice, latiModificati, poligonoAlVertice, type IdPoligono, type Modulo, type Profilo } from './geometria';

const K = T.attivita.tassellazione;
const COLORI = ['#c8502a', '#e8c23a', '#5b9bc0', '#7aa35a', '#9b6bb3', '#e07a5f'];

function Vertice({ lati }: { lati: number }) {
  const { angolo, quanti, resto } = intornoAlVertice(lati);
  const W = 300, H = 300, cx = W / 2, cy = H / 2;
  // il lato si sceglie perché il poligono più lontano dal vertice resti dentro il foglio
  const s = 135 / Math.max(...poligonoAlVertice(lati, 1, 0).map(([x, y]) => Math.hypot(x, y)));
  // le y del disegno vanno verso il basso: si capovolgono per avere il senso antiorario
  const pts = (n: number) => poligonoAlVertice(lati, s, n * angolo).map(([x, y]) => `${cx + x},${cy - y}`).join(' ');
  const r = 60;
  const a0 = (quanti * angolo * Math.PI) / 180;
  const buco = resto > 0 && `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy - r * Math.sin(a0)} A${r},${r} 0 ${resto > 180 ? 1 : 0} 0 ${cx + r},${cy} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-tassella" role="img" aria-label={fmt(K.verticeDescrizione, { n: quanti, a: angolo, r: resto })}>
      <rect width={W} height={H} fill="#fffdf8" />
      {Array.from({ length: quanti }, (_, i) => <polygon key={i} points={pts(i)} fill={COLORI[i % COLORI.length]} fillOpacity="0.55" stroke="#3b2f2a" strokeWidth="1.6" />)}
      {buco && <path d={buco} fill="#a8432f" opacity="0.85" />}
      <circle cx={cx} cy={cy} r="4" fill="#3b2f2a" />
    </svg>
  );
}

function Pavimento({ modulo }: { modulo: Modulo }) {
  const u = 60, col = 6, rig = 4, W = col * u, H = rig * u;
  const c = contorno(modulo);
  const d = 'M' + c.map(([x, y]) => `${(x * u).toFixed(1)},${(y * u).toFixed(1)}`).join(' L') + ' Z';
  return (
    <svg viewBox={`${-u * 0.5} ${-u * 0.5} ${W} ${H}`} className="foglio-tassella" role="img" aria-label={K.pavimentoDescrizione}>
      <rect x={-u * 0.5} y={-u * 0.5} width={W} height={H} fill="#fffdf8" />
      {Array.from({ length: col * rig }, (_, i) => {
        const x = (i % col) - 1, y = Math.floor(i / col) - 1;
        return <path key={i} d={d} transform={`translate(${x * u} ${y * u})`} fill={(x + y) % 2 === 0 ? '#c8502a' : '#f1e3c8'} stroke="#3b2f2a" strokeWidth="1.2" />;
      })}
    </svg>
  );
}

export default function Tassellazione({ onCompletata }: PropsAttivita<AttivitaDi<'tassellazione'>>) {
  const [scelto, setScelto] = useState<IdPoligono>('triangolo');
  const [risposte, setRisposte] = useState<Partial<Record<IdPoligono, boolean>>>({});
  const [modulo, setModulo] = useState<Modulo>({ alto: 'dritto', versoAlto: 1, destra: 'dritto', versoDestra: 1 });
  const fatto = useRef(false);
  const pol = POLIGONI.find((p) => p.id === scelto)!;
  const info = intornoAlVertice(pol.lati);
  const giusteTutte = POLIGONI.every((p) => risposte[p.id] === intornoAlVertice(p.lati).copre);
  const modificati = latiModificati(modulo);
  useEffect(() => {
    if (giusteTutte && modificati === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giusteTutte, modificati]);
  const rispondi = (copre: boolean) => {
    setRisposte((r) => ({ ...r, [scelto]: copre }));
    if (copre === info.copre) reagisci('gioia', 1000);
  };
  const risposta = risposte[scelto];

  return (
    <div className="tassellazione">
      <h3>{K.parte1}</h3>
      <p className="sfida-testo"><strong>{K.sfida1}</strong></p>
      <div className="gruppo-scelte" role="group" aria-label={K.poligoni}>
        {POLIGONI.map((p) => {
          const r = risposte[p.id];
          const segno = r === undefined ? '' : r === intornoAlVertice(p.lati).copre ? '✓ ' : '✗ ';
          return <button key={p.id} type="button" className="scelta" aria-pressed={scelto === p.id} onClick={() => setScelto(p.id)}>{segno}{K.nomi[p.id]}</button>;
        })}
      </div>
      <div className="tassella-banco">
        <ZoomPan><Vertice lati={pol.lati} /></ZoomPan>
        <div className="leggibile">
          <p>{fmt(K.angolo, { p: K.nomi[scelto].toLowerCase(), a: Math.round(info.angolo * 10) / 10 })}</p>
          <p>{fmt(K.quanti, { n: info.quanti, s: Math.round(info.quanti * info.angolo * 10) / 10 })} {info.resto > 0 ? fmt(K.resto, { r: info.resto }) : K.chiuso}</p>
          <div className="riga">
            <button type="button" className="pulsante" aria-pressed={risposta === true} onClick={() => rispondi(true)}>{K.copre}</button>
            <button type="button" className="pulsante" aria-pressed={risposta === false} onClick={() => rispondi(false)}>{K.nonCopre}</button>
          </div>
          <p className={`esito ${risposta === info.copre ? 'esito-ok' : ''}`} role="status" aria-live="polite">
            {risposta === undefined ? '' : risposta === info.copre ? (scelto === 'ottagono' ? K.ottagono : K.giusto) : K.sbagliato}
          </p>
        </div>
      </div>
      {giusteTutte && <p className="esito esito-ok">{K.tutti}</p>}

      <h3>{K.parte2}</h3>
      <p className="sfida-testo"><strong>{K.sfida2}</strong></p>
      <div className="tassella-banco">
        <div className="tassella-comandi">
          {(['alto', 'destra'] as const).map((lato) => {
            const verso = lato === 'alto' ? 'versoAlto' : 'versoDestra';
            return (
              <fieldset key={lato} className="tassella-lato">
                <legend>{K.lati[lato]}</legend>
                <select value={modulo[lato]} onChange={(e) => setModulo({ ...modulo, [lato]: e.target.value as Profilo })} aria-label={K.lati[lato]}>
                  {PROFILI.map((p) => <option key={p} value={p}>{K.profili[p]}</option>)}
                </select>
                <label className="riga piccolo">
                  <input type="checkbox" checked={modulo[verso] === -1} disabled={modulo[lato] === 'dritto'} onChange={(e) => setModulo({ ...modulo, [verso]: e.target.checked ? -1 : 1 })} /> {K.dentro}
                </label>
              </fieldset>
            );
          })}
          <p className="tenue piccolo">{K.spiega2}</p>
          <p className={`esito ${modificati === 2 ? 'esito-ok' : ''}`} role="status" aria-live="polite">{modificati === 2 ? K.modulo : fmt(K.mancaLato, { n: 2 - modificati })}</p>
        </div>
        <ZoomPan><Pavimento modulo={modulo} /></ZoomPan>
      </div>
    </div>
  );
}
