// Esperimento "La lievitazione": lievito, temperatura e tempo decidono quanto cresce l'impasto del pane.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { LIEVITO_MAX, TEMPO_MAX, lievita, sfidaLenta, sfidaVeloce } from './modelli';

const K = T.attivita.lievitazione;
const num = (n: number, c = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: c });

function Ciotola({ volume, crescita, morto, temperatura }: { volume: number; crescita: number; morto: boolean; temperatura: number }) {
  const W = 320, H = 240, base = 200, larg = 200, cx = 140;
  const alto = 34 * volume; // l'impasto: una cupola che sale con il volume
  const bolle = Math.min(28, Math.round(crescita * 12));
  const caldo = temperatura >= 45 ? '#c8302a' : temperatura >= 30 ? '#ee7d2d' : temperatura >= 15 ? '#e8c23a' : '#5b9bc0';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-alimenti" role="img" aria-label={fmt(K.ciotolaDescrizione, { v: num(volume) })}>
      <rect width={W} height={H} fill="#fffdf8" />
      <path d={`M${cx - larg / 2} ${base - alto * 0.4} Q${cx - larg / 2 + 10} ${base - alto * 1.15} ${cx} ${base - alto * 1.25} Q${cx + larg / 2 - 10} ${base - alto * 1.15} ${cx + larg / 2} ${base - alto * 0.4} Z`} fill={morto ? '#e2d3b5' : '#f3dca6'} stroke="#b88b4a" strokeWidth="2" />
      {Array.from({ length: bolle }, (_, i) => {
        const x = cx - larg / 2 + 20 + ((i * 37) % (larg - 40));
        const y = base - alto * (0.45 + ((i * 53) % 60) / 100);
        return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#fff8e6" stroke="#d4b27a" strokeWidth="1" />;
      })}
      <path d={`M${cx - larg / 2 - 10} ${base - 40} L${cx - larg / 2 + 10} ${base + 20} L${cx + larg / 2 - 10} ${base + 20} L${cx + larg / 2 + 10} ${base - 40} Z`} fill="#9bb7c9" stroke="#3b2f2a" strokeWidth="2" />
      <line x1={cx - larg / 2 - 18} y1={base - 34 * 2 * 1.25} x2={cx + larg / 2 + 18} y2={base - 34 * 2 * 1.25} stroke="#7aa35a" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x={cx + larg / 2 + 20} y={base - 34 * 2 * 1.25 + 4} fontSize="11" fill="#4d7a3a">{K.doppio}</text>
      <g transform="translate(282 40)">
        <rect x="-7" y="0" width="14" height="140" rx="7" fill="#fff" stroke="#3b2f2a" strokeWidth="1.5" />
        <rect x="-4" y={140 - (Math.min(50, Math.max(0, temperatura)) / 50) * 130} width="8" height={(Math.min(50, Math.max(0, temperatura)) / 50) * 130} fill={caldo} />
        <circle cx="0" cy="148" r="11" fill={caldo} stroke="#3b2f2a" strokeWidth="1.5" />
        <text x="0" y="-6" fontSize="11" textAnchor="middle" fill="#3b2f2a">{temperatura} °C</text>
      </g>
    </svg>
  );
}

export default function Lievitazione({ onCompletata }: PropsAttivita<AttivitaDi<'lievitazione'>>) {
  const [lievito, setLievito] = useState(10);
  const [temp, setTemp] = useState(20);
  const [ore, setOre] = useState(1);
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const r = lievita(lievito, temp, ore);
  useEffect(() => {
    const n = new Set(fatte);
    if (sfidaVeloce(lievito, temp, ore)) n.add('veloce');
    if (sfidaLenta(lievito, temp, ore)) n.add('lenta');
    if (n.size === fatte.size) return;
    reagisci('gioia', 1200);
    setFatte(n);
    if (n.size === 2 && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lievito, temp, ore]);

  return (
    <div className="alimenti">
      <ul className="sfide-elenco">
        <li className={fatte.has('veloce') ? 'sfida-ok' : ''}>{fatte.has('veloce') ? '✓ ' : ''}{K.sfidaVeloce}</li>
        <li className={fatte.has('lenta') ? 'sfida-ok' : ''}>{fatte.has('lenta') ? '✓ ' : ''}{K.sfidaLenta}</li>
      </ul>
      <div className="alimenti-banco">
        <div className="alimenti-comandi">
          <label className="cursore">{fmt(K.lievito, { g: lievito })}<input type="range" min={0} max={LIEVITO_MAX} step={5} value={lievito} onChange={(e) => setLievito(Number(e.target.value))} /></label>
          <label className="cursore">{fmt(K.temperatura, { t: temp })}<input type="range" min={0} max={50} step={2} value={temp} onChange={(e) => setTemp(Number(e.target.value))} /></label>
          <label className="cursore">{fmt(K.tempo, { h: num(ore) })}<input type="range" min={0} max={TEMPO_MAX} step={0.5} value={ore} onChange={(e) => setOre(Number(e.target.value))} /></label>
        </div>
        <Ciotola volume={r.volume} crescita={r.crescita} morto={r.stato === 'morto'} temperatura={temp} />
      </div>
      <div className="leggibile" aria-live="polite">
        <p><strong>{fmt(K.volume, { v: num(r.volume) })}</strong> {fmt(K.co2, { l: num(r.co2) })}</p>
        <p>{K.stati[r.stato]}</p>
        <p className="tenue piccolo">{K.spiega}</p>
      </div>
    </div>
  );
}
