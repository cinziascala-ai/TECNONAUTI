// Esperimento "La leva": sfide di equilibrio, leva libera (con i tre generi) e carrucole.
import { useEffect, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import {
  LUNGHEZZA,
  SFIDE,
  TRATTI,
  applica,
  bracci,
  carrucola,
  genere,
  inEquilibrio,
  inclinazione,
  potenzaInGiu,
  soluzione,
  vantaggio,
  type StatoLeva,
  type TipoCarrucola,
} from './fisica';

const L = T.attivita.leva;
const X0 = 60, U = 52, YA = 170; // origine dell'asta, pixel per unità, quota dell'asta
const BLU = '#2f6db3', ROSSO = '#a8432f';
const num = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

function DisegnoLeva({ s }: { s: StatoLeva }) {
  const ang = inclinazione(s);
  const fx = X0 + s.fulcro * U;
  const x = (p: number) => X0 + p * U;
  const giu = potenzaInGiu(s);
  const { bP, bR } = bracci(s);
  const hR = 22 + Math.sqrt(s.R) * 4;
  const lP = 26 + Math.sqrt(s.P) * 6;
  // quote dei bracci, sotto l'asta (non ruotano: misurano le distanze dal fulcro)
  const quota = (a: number, b: number, y: number, testo: string, colore: string) => (
    <g stroke={colore} strokeWidth="1" fill={colore}>
      <line x1={x(a)} y1={y} x2={x(b)} y2={y} />
      <path d={`M${x(a)} ${y} l7 -3 v6 z M${x(b)} ${y} l-7 -3 v6 z`} transform={x(b) < x(a) ? `rotate(180 ${(x(a) + x(b)) / 2} ${y})` : undefined} stroke="none" />
      <text x={(x(a) + x(b)) / 2} y={y - 5} textAnchor="middle" fontSize="13" stroke="none" fontWeight="700">{testo}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 640 300" className="foglio-leva" role="img" aria-label={fmt(L.descrizione, { R: num(s.R), bR: num(bR), P: num(s.P), bP: num(bP) })}>
      <rect width="640" height="300" fill="#fffdf8" />
      <line x1="20" y1="260" x2="620" y2="260" stroke="#8a7656" strokeWidth="2" />
      {/* fulcro */}
      <path d={`M${fx} ${YA + 6} L${fx - 18} 260 H${fx + 18} Z`} fill="#c9b79a" stroke="#5a4a36" strokeWidth="2" />
      <g transform={`rotate(${ang} ${fx} ${YA})`} style={{ transition: 'transform 0.4s ease' }}>
        <rect x={X0 - 8} y={YA - 6} width={LUNGHEZZA * U + 16} height="12" rx="4" fill="#d9b98a" stroke="#5a4a36" strokeWidth="2" />
        {Array.from({ length: LUNGHEZZA + 1 }, (_, i) => (
          <line key={i} x1={x(i)} y1={YA - 6} x2={x(i)} y2={YA + 1} stroke="#5a4a36" strokeWidth="1.2" />
        ))}
        {/* resistenza: un peso appoggiato */}
        <g>
          <rect x={x(s.posR) - 22} y={YA - 6 - hR} width="44" height={hR} rx="4" fill={ROSSO} stroke="#3b2f2a" strokeWidth="1.5" />
          <text x={x(s.posR)} y={YA - 6 - hR / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">R {num(s.R)}</text>
        </g>
        {/* potenza: una freccia che spinge in giù o tira in su */}
        <g stroke={BLU} fill={BLU} strokeWidth="3.5">
          {giu ? (
            <>
              <line x1={x(s.posP)} y1={YA - 8 - lP} x2={x(s.posP)} y2={YA - 14} />
              <path d={`M${x(s.posP)} ${YA - 7} l-8 -12 h16 z`} stroke="none" />
              <text x={x(s.posP)} y={YA - 14 - lP} textAnchor="middle" fontSize="13" fontWeight="800" stroke="none">P {num(s.P)}</text>
            </>
          ) : (
            <>
              <line x1={x(s.posP)} y1={YA - 6} x2={x(s.posP)} y2={YA - 4 - lP} />
              <path d={`M${x(s.posP)} ${YA - 12 - lP} l-8 12 h16 z`} stroke="none" />
              <text x={x(s.posP)} y={YA - 18 - lP} textAnchor="middle" fontSize="13" fontWeight="800" stroke="none">P {num(s.P)}</text>
            </>
          )}
        </g>
      </g>
      {bR > 0 && quota(s.fulcro, s.posR, 212, `bR = ${num(bR)}`, ROSSO)}
      {bP > 0 && quota(s.fulcro, s.posP, 238, `bP = ${num(bP)}`, BLU)}
    </svg>
  );
}

function Spiegazione({ s }: { s: StatoLeva }) {
  const g = genere(s);
  const { bP, bR } = bracci(s);
  const eq = inEquilibrio(s);
  return (
    <div className="leggibile" aria-live="polite">
      <p>
        {g ? <strong>{L.generi[g]}</strong> : L.nessunGenere} {g ? `– ${L.vantaggio[vantaggio(s)]}` : ''}
      </p>
      <p>
        {fmt(L.momenti, { P: num(s.P), bP: num(bP), mP: num(s.P * bP), R: num(s.R), bR: num(bR), mR: num(s.R * bR) })}{' '}
        <strong className={eq ? 'esito-ok' : ''}>{eq ? L.equilibrio : s.P * bP > s.R * bR ? L.vincePotenza : L.vinceResistenza}</strong>
      </p>
    </div>
  );
}

function Cursore({ etichetta, v, min, max, passo, onCambia }: { etichetta: string; v: number; min: number; max: number; passo: number; onCambia: (v: number) => void }) {
  return (
    <label className="campo campo-riga piccolo">
      {etichetta}: {num(v)}
      <input type="range" min={min} max={max} step={passo} value={v} onChange={(e) => onCambia(Number(e.target.value))} />
    </label>
  );
}

function Carrucole() {
  const [tipo, setTipo] = useState<TipoCarrucola>('fissa');
  const [R, setR] = useState(40);
  const [fune0, setFune] = useState(0);
  const { P, salita } = carrucola(tipo, R, fune0);
  const n = TRATTI[tipo];
  const cx = 320, rr = 20, S = 14; // centro, raggio delle carrucole, pixel per metro di fune
  const yCassa = 196 - salita * S; // lato superiore della cassa
  const yMob = yCassa - 26; // centro delle carrucole mobili, agganciate alla cassa
  const fune = { stroke: '#5a4a36', strokeWidth: 2.5, fill: 'none' };
  const ruota = (x: number, y: number, raggio = rr) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={raggio} fill="#c9cdd2" stroke="#3b2f2a" strokeWidth="2" />
      <circle cx={x} cy={y} r="3.5" fill="#3b2f2a" />
    </g>
  );
  const freccia = (x: number, y: number, su: boolean) => (
    <g fill={BLU}>
      <path d={su ? `M${x} ${y} l-8 12 h16 z` : `M${x} ${y} l-8 -12 h16 z`} />
      <text x={x + 14} y={y + (su ? 12 : 0)} fontSize="15" fontWeight="800">P {num(P)}</text>
    </g>
  );
  // la cassa con il peso, appesa al gancio
  const cassa = (xc = cx) => (
    <g>
      <rect x={xc - 34} y={yCassa} width="68" height="48" rx="4" fill={ROSSO} stroke="#3b2f2a" strokeWidth="1.5" />
      <text x={xc} y={yCassa + 30} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">R {num(R)}</text>
    </g>
  );
  let disegno;
  if (tipo === 'fissa') {
    // una ruota appesa al soffitto: la fune scende da un lato al peso, dall'altro alla mano
    // ruota più grande: la cassa pende a sinistra, la mano tira a destra
    const rf = 40;
    const yMano = Math.min(236, 150 + fune0 * S);
    disegno = (
      <>
        <line x1={cx} y1="30" x2={cx} y2="70" {...fune} />
        <path d={`M${cx - rf} ${yCassa} V70 A${rf} ${rf} 0 0 1 ${cx + rf} 70 V${yMano}`} {...fune} />
        {ruota(cx, 70, rf)}
        {cassa(cx - rf)}
        {freccia(cx + rf, yMano + 12, false)}
      </>
    );
  } else if (tipo === 'mobile') {
    // la fune parte dal soffitto, passa sotto la ruota mobile e risale fino alla mano che tira in su
    const yCapo = Math.max(40, 120 - fune0 * S);
    disegno = (
      <>
        <path d={`M${cx - rr} 30 V${yMob} A${rr} ${rr} 0 0 0 ${cx + rr} ${yMob} V${yCapo}`} {...fune} />
        <line x1={cx} y1={yMob} x2={cx} y2={yCassa} stroke="#3b2f2a" strokeWidth="3" />
        {ruota(cx, yMob)}
        {cassa()}
        {freccia(cx + rr, yCapo - 14, true)}
      </>
    );
  } else {
    // paranco: due ruote fisse in alto, due mobili in basso, quattro tratti di fune che reggono il peso
    const xs = [cx - 34, cx + 34];
    const yMano = Math.min(236, 150 + fune0 * S);
    disegno = (
      <>
        <rect x={cx - 64} y="56" width="128" height="8" fill="#8a7656" />
        <line x1={cx} y1="30" x2={cx} y2="56" stroke="#3b2f2a" strokeWidth="3" />
        <path
          d={`M${xs[0] - rr} 70 V${yMob} A${rr} ${rr} 0 0 0 ${xs[0] + rr} ${yMob} V80 A${rr} ${rr} 0 0 1 ${xs[1] - rr} 80 V${yMob} A${rr} ${rr} 0 0 0 ${xs[1] + rr} ${yMob} V80 A${rr} ${rr} 0 0 0 ${xs[1] + rr + 2 * rr} 80 V${yMano}`}
          {...fune}
        />
        {xs.map((x) => ruota(x, 80))}
        {ruota(xs[1] + 2 * rr, 80)}
        <rect x={cx - 64} y={yMob - 4} width="128" height="8" fill="#8a7656" />
        <line x1={cx} y1={yMob} x2={cx} y2={yCassa} stroke="#3b2f2a" strokeWidth="3" />
        {xs.map((x) => ruota(x, yMob))}
        {cassa()}
        {freccia(xs[1] + 3 * rr, yMano + 12, false)}
      </>
    );
  }
  return (
    <div className="carrucole">
      <div className="gruppo-scelte" role="group" aria-label={L.carrucole}>
        {(['fissa', 'mobile', 'paranco'] as TipoCarrucola[]).map((t) => (
          <button key={t} type="button" className="scelta" aria-pressed={tipo === t} onClick={() => { setTipo(t); setFune(0); }}>
            {L.tipiCarrucola[t]}
          </button>
        ))}
      </div>
      <div className="riga">
        <Cursore etichetta={L.peso} v={R} min={10} max={80} passo={10} onCambia={setR} />
        <Cursore etichetta={L.tira} v={fune0} min={0} max={8} passo={1} onCambia={setFune} />
      </div>
      <ZoomPan>
        <svg viewBox="0 0 640 300" className="foglio-leva" role="img" aria-label={fmt(L.spiegaCarrucola, { n, R: num(R), P: num(P), fune: num(fune0), salita: num(salita) })}>
          <rect width="640" height="300" fill="#fffdf8" />
          <rect x="180" y="18" width="280" height="12" fill="#8a7656" />
          {disegno}
          <line x1="20" y1="262" x2="620" y2="262" stroke="#8a7656" strokeWidth="2" />
        </svg>
      </ZoomPan>
      <p className="leggibile" aria-live="polite">{fmt(L.spiegaCarrucola, { n, R: num(R), P: num(P), fune: num(fune0), salita: num(salita) })}</p>
    </div>
  );
}

export default function Leva({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'leva'>>) {
  const [modo, setModo] = useState<'sfide' | 'libera' | 'carrucole'>('sfide');
  const [k, setK] = useState(0);
  const [valori, setValori] = useState<Record<string, number>>({});
  const [risolte, setRisolte] = useState<Set<string>>(new Set());
  const [libera, setLibera] = useState<StatoLeva>({ fulcro: 5, posR: 2, R: 30, posP: 9, P: 20 });
  const sfida = SFIDE[k];
  const v = valori[sfida.id] ?? (sfida.cambia === 'P' ? sfida.iniziale.P : sfida.cambia === 'fulcro' ? sfida.iniziale.fulcro : sfida.iniziale.posP);
  const stato = applica(sfida.iniziale, sfida, v);
  const ok = inEquilibrio(stato);

  useEffect(() => {
    if (!ok || risolte.has(sfida.id)) return;
    const nuove = new Set(risolte).add(sfida.id);
    setRisolte(nuove);
    if (nuove.size === SFIDE.length) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, sfida.id]);

  const etichetta = sfida.cambia === 'P' ? L.potenza : sfida.cambia === 'fulcro' ? L.posFulcro : L.posPotenza;
  return (
    <div className="leva">
      <div className="gruppo-scelte" role="group" aria-label={L.modo}>
        {(['sfide', 'libera', ...(attivita.carrucole ? ['carrucole'] : [])] as ('sfide' | 'libera' | 'carrucole')[]).map((m) => (
          <button key={m} type="button" className="scelta" aria-pressed={modo === m} onClick={() => setModo(m)}>
            {L.modi[m]}
          </button>
        ))}
      </div>
      {modo === 'sfide' && (
        <>
          <div className="gruppo-scelte" role="group" aria-label={L.sfide}>
            {SFIDE.map((x, i) => (
              <button key={x.id} type="button" className="scelta" aria-pressed={k === i} onClick={() => setK(i)}>
                {risolte.has(x.id) ? '✓ ' : ''}{fmt(L.sfida, { n: i + 1 })}
              </button>
            ))}
          </div>
          <p className="sfida-testo"><strong>{L.testiSfide[sfida.id as keyof typeof L.testiSfide]}</strong></p>
          <div className="riga">
            <Cursore etichetta={etichetta} v={v} min={sfida.min} max={sfida.max} passo={sfida.passo} onCambia={(n) => setValori({ ...valori, [sfida.id]: n })} />
            {lim && (
              <button type="button" className="pulsante pulsante-piccolo" onClick={() => setValori({ ...valori, [sfida.id]: soluzione(sfida) ?? v })}>
                {L.mostraSoluzione}
              </button>
            )}
          </div>
          <ZoomPan>
            <DisegnoLeva s={stato} />
          </ZoomPan>
          <Spiegazione s={stato} />
          <p className="tenue piccolo">{fmt(L.risolte, { n: risolte.size, tot: SFIDE.length })}</p>
        </>
      )}
      {modo === 'libera' && (
        <>
          <p className="leggibile">{L.istruzioniLibera}</p>
          <div className="riga">
            <Cursore etichetta={L.posFulcro} v={libera.fulcro} min={0} max={10} passo={0.5} onCambia={(n) => setLibera({ ...libera, fulcro: n })} />
            <Cursore etichetta={L.posResistenza} v={libera.posR} min={0} max={10} passo={0.5} onCambia={(n) => setLibera({ ...libera, posR: n })} />
            <Cursore etichetta={L.posPotenza} v={libera.posP} min={0} max={10} passo={0.5} onCambia={(n) => setLibera({ ...libera, posP: n })} />
            <Cursore etichetta={L.resistenza} v={libera.R} min={5} max={60} passo={5} onCambia={(n) => setLibera({ ...libera, R: n })} />
            <Cursore etichetta={L.potenza} v={libera.P} min={1} max={60} passo={1} onCambia={(n) => setLibera({ ...libera, P: n })} />
          </div>
          <ZoomPan>
            <DisegnoLeva s={libera} />
          </ZoomPan>
          <Spiegazione s={libera} />
        </>
      )}
      {modo === 'carrucole' && <Carrucole />}
    </div>
  );
}
