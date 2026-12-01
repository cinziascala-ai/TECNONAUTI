// Esperimento "Progetta un oggetto": una lampada da scrivania, per tre clienti con esigenze diverse.
import { useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { CRITERI, INCARICHI, PROGETTO_INIZIALE, SCELTE, valuta, verifica, type Progetto } from './progetto';

const D = T.attivita.design;
const COLORI: Record<string, string> = { legno: '#b88a57', alluminio: '#c9cdd2', plasticaRiciclata: '#7fae8a', acciaioCromato: '#9aa3ad' };

function Lampada({ p }: { p: Progetto }) {
  const col = COLORI[p.materiale] ?? '#c9cdd2';
  const tondo = p.forma === 'arrotondata' ? 8 : 0;
  const luce = p.luce === 'led' ? '#fffbe6' : p.luce === 'alogena' ? '#fff1b8' : '#ffd97a';
  const paralume = p.paralume === 'metallo' ? '#6b6f75' : p.paralume === 'tessuto' ? '#e9d8b4' : '#f3efe6';
  // il braccio: dritto oppure con due snodi
  const giunti = p.braccio === 'snodato' ? [[150, 230], [130, 140], [215, 95]] : [[150, 230], [150, 95]];
  const testa = giunti[giunti.length - 1];
  return (
    <svg viewBox="0 0 320 300" className="foglio-design" role="img" aria-label={D.descrizione}>
      <rect width="320" height="300" fill="#fffdf8" />
      <rect x="0" y="252" width="320" height="48" fill="#d9c7a7" />
      <path d={`M${testa[0] - 50} ${testa[1] + 34} L${testa[0] - 90} 252 H${testa[0] + 110} L${testa[0] + 50} ${testa[1] + 34} Z`} fill={luce} opacity={p.interruttore === 'dimmer' ? 0.45 : 0.6} />
      {p.base === 'morsetto' ? (
        <g><rect x="132" y="236" width="36" height="16" rx={tondo / 2} fill={col} stroke="#3b2f2a" strokeWidth="2" /><path d="M140 252 v26 h20 v-26" fill="none" stroke="#3b2f2a" strokeWidth="3" /></g>
      ) : (
        <rect x={p.base === 'pesante' ? 95 : 125} y="236" width={p.base === 'pesante' ? 110 : 50} height={p.base === 'pesante' ? 16 : 10} rx={tondo} transform={p.base === 'pesante' ? undefined : 'translate(0 6)'} fill={col} stroke="#3b2f2a" strokeWidth="2" />
      )}
      <polyline points={giunti.map((g) => g.join(',')).join(' ')} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={giunti.map((g) => g.join(',')).join(' ')} fill="none" stroke="#3b2f2a" strokeWidth="1.5" strokeLinejoin="round" opacity="0.5" />
      {giunti.slice(1, -1).map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#fff" stroke="#3b2f2a" strokeWidth="2" />)}
      <path d={`M${testa[0] - 16} ${testa[1] - 4} L${testa[0] - 50} ${testa[1] + 34} H${testa[0] + 50} L${testa[0] + 16} ${testa[1] - 4} Z`} fill={paralume} stroke="#3b2f2a" strokeWidth="2" strokeLinejoin={tondo ? 'round' : 'miter'} />
      <circle cx={testa[0]} cy={testa[1] + 30} r="9" fill={luce} stroke="#c98d1e" strokeWidth="1.5" />
      {p.interruttore === 'dimmer' ? <circle cx={p.base === 'pesante' ? 190 : 150} cy="244" r="5" fill="#3b2f2a" /> : <rect x="40" y="246" width="14" height="8" rx="2" fill="#3b2f2a" />}
      <path d="M95 250 C60 250 50 262 48 250" fill="none" stroke="#3b2f2a" strokeWidth="2" opacity="0.7" />
    </svg>
  );
}

export default function ProgettoDesign({ onCompletata }: PropsAttivita<AttivitaDi<'progetto-design'>>) {
  const [k, setK] = useState(0);
  const [progetti, setProgetti] = useState<Progetto[]>(INCARICHI.map(() => ({ ...PROGETTO_INIZIALE })));
  const [consegnati, setConsegnati] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState('');
  const inc = INCARICHI[k];
  const p = progetti[k];
  const v = verifica(p, inc);
  const { punti, costo } = valuta(p);

  function cambia(scelta: string, opzione: string) {
    setProgetti(progetti.map((x, i) => (i === k ? { ...x, [scelta]: opzione } : x)));
    setMsg('');
  }
  function consegna() {
    if (!v.ok) {
      const motivi = [...v.mancano.map((c) => D.criteri[c]), ...(v.troppoCaro ? [D.troppoCaro] : [])];
      setMsg(fmt(D.nonVa, { motivi: motivi.join(', ') }));
      return;
    }
    const n = new Set(consegnati).add(inc.id);
    setConsegnati(n);
    setMsg(D.approvato);
    if (n.size === INCARICHI.length) onCompletata();
  }

  return (
    <div className="progetto-design">
      <div className="gruppo-scelte" role="group" aria-label={D.incarichi}>
        {INCARICHI.map((x, i) => (
          <button key={x.id} type="button" className="scelta" aria-pressed={k === i} onClick={() => { setK(i); setMsg(''); }}>
            {consegnati.has(x.id) ? '✓ ' : ''}{D.clienti[x.id as keyof typeof D.clienti].nome}
          </button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{D.clienti[inc.id as keyof typeof D.clienti].brief}</strong></p>
      <div className="design-banco">
        <Lampada p={p} />
        <div className="design-scelte">
          {SCELTE.map((s) => (
            <label key={s.id} className="campo">
              {D.scelte[s.id as keyof typeof D.scelte].nome}
              <select value={p[s.id]} onChange={(e) => cambia(s.id, e.target.value)}>
                {s.opzioni.map((o) => (
                  <option key={o.id} value={o.id}>
                    {(D.scelte[s.id as keyof typeof D.scelte].opzioni as Record<string, string>)[o.id]} ({o.costo} €)
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>
      <div className="design-valutazione" aria-live="polite">
        {CRITERI.map((c) => {
          const minimo = inc.minimi[c];
          return (
            <div key={c} className="design-barra">
              <span>{D.criteri[c]}</span>
              <span className="barra-fondo">
                <span className={`barra-piena ${minimo && punti[c] < minimo ? 'sotto' : ''}`} style={{ width: `${punti[c] * 20}%` }} />
                {minimo && <span className="barra-minimo" style={{ left: `${minimo * 20}%` }} title={fmt(D.minimo, { n: minimo })} />}
              </span>
              <span>{punti[c]}/5</span>
            </div>
          );
        })}
        <p>
          {fmt(D.costo, { c: costo, max: inc.costoMassimo })} {costo > inc.costoMassimo && <strong className="avviso-testo">{D.troppoCaro}</strong>}
        </p>
      </div>
      <div className="riga">
        <button type="button" className="pulsante pulsante-primario" onClick={consegna}>{D.consegna}</button>
      </div>
      <p className={`esito ${msg === D.approvato ? 'esito-ok' : ''}`} role="status">{msg}</p>
      <p className="tenue piccolo">{fmt(D.consegnati, { n: consegnati.size, tot: INCARICHI.length })}</p>
    </div>
  );
}
