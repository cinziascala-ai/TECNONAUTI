// Esperimento "Misura e disegna": rilievo di un'aula con il metro, schizzo quotato e disegno in scala 1:50.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { MATITA_2H, MATITA_HB } from '../matita';
import type { PropsAttivita } from '../registro';
import { AULA, MISURE, PUNTI, SCALA, distanza, giusta, suFoglioMm, type IdMisura } from './aula';

const R = T.attivita.rilievo;
const K = 0.8; // pixel per cm nella vista dell'aula
const O = 30; // margine

function Aula({ onMisura, primo, ultima }: { onMisura: (p: string) => void; primo: string | null; ultima: [string, string] | null }) {
  const x = (cm: number) => O + cm * K, y = (cm: number) => O + cm * K;
  return (
    <svg viewBox={`0 0 ${AULA.l * K + 2 * O} ${AULA.p * K + 2 * O}`} className="foglio-rilievo" role="img" aria-label={R.descrizioneAula}>
      <rect width={AULA.l * K + 2 * O} height={AULA.p * K + 2 * O} fill="#eef2f4" />
      {/* pavimento a piastrelle e muri */}
      <rect x={x(0)} y={y(0)} width={AULA.l * K} height={AULA.p * K} fill="#f3ead6" />
      {Array.from({ length: 16 }, (_, i) => <line key={`v${i}`} x1={x(i * 40)} y1={y(0)} x2={x(i * 40)} y2={y(AULA.p)} stroke="#e2d6bc" />)}
      {Array.from({ length: 13 }, (_, i) => <line key={`o${i}`} x1={x(0)} y1={y(i * 40)} x2={x(AULA.l)} y2={y(i * 40)} stroke="#e2d6bc" />)}
      <rect x={x(0) - 8} y={y(0) - 8} width={AULA.l * K + 16} height={AULA.p * K + 16} fill="none" stroke="#8a7656" strokeWidth="16" />
      {/* finestre e porta */}
      {[['F1', 'F2'], ['F3', 'F4']].map(([a, b]) => <rect key={a} x={x(PUNTI[a][0])} y={y(0) - 14} width={(PUNTI[b][0] - PUNTI[a][0]) * K} height="12" fill="#a9d6e5" stroke="#5a7a8a" />)}
      <rect x={x(PUNTI.P1[0])} y={y(AULA.p) + 1} width={(PUNTI.P2[0] - PUNTI.P1[0]) * K} height="14" fill="#f3ead6" />
      <path d={`M${x(PUNTI.P1[0])} ${y(AULA.p)} A${90 * K} ${90 * K} 0 0 1 ${x(PUNTI.P2[0])} ${y(AULA.p) - 90 * K}`} fill="none" stroke="#8a5a34" strokeDasharray="4 3" />
      <line x1={x(PUNTI.P2[0])} y1={y(AULA.p)} x2={x(PUNTI.P2[0])} y2={y(AULA.p) - 90 * K} stroke="#8a5a34" strokeWidth="3" />
      {/* banchi e cattedra */}
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={x(150 + c * 110)} y={y(170 + r * 100)} width={70 * K} height={50 * K} fill="#d9b98a" stroke="#8a5a34" />))}
      <rect x={x(470)} y={y(40)} width={120 * K} height={60 * K} fill="#b88a57" stroke="#5a3a26" />
      {/* il metro: un nastro giallo tra i due punti misurati */}
      {ultima && (() => {
        const [a, b] = ultima.map((n) => PUNTI[n]);
        return (
          <g>
            <line x1={x(a[0])} y1={y(a[1])} x2={x(b[0])} y2={y(b[1])} stroke="#e9c25a" strokeWidth="7" opacity="0.9" />
            <text x={(x(a[0]) + x(b[0])) / 2} y={(y(a[1]) + y(b[1])) / 2 - 8} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b2f2a" stroke="#fff" strokeWidth="3" paintOrder="stroke">{distanza(ultima[0], ultima[1])} cm</text>
          </g>
        );
      })()}
      {Object.entries(PUNTI).map(([n, [px, py]]) => (
        <g key={n} onClick={() => onMisura(n)} style={{ cursor: 'pointer' }}>
          <circle cx={x(px)} cy={y(py)} r="12" fill="transparent" />
          <circle cx={x(px)} cy={y(py)} r={primo === n ? 7 : 5} fill={primo === n ? '#e9c25a' : '#a8432f'} stroke="#fff" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

function Disegno({ valori }: { valori: Partial<Record<IdMisura, number>> }) {
  // tavola in scala 1:50, in millimetri del foglio (1 cm reale = 0,2 mm)
  const L = suFoglioMm(valori.lunghezza ?? 0), P = suFoglioMm(valori.larghezza ?? 0);
  const m = 22;
  const W = Math.max(L, 60) + 2 * m, H = Math.max(P, 50) + 2 * m;
  const xs = (cm: number) => m + suFoglioMm(cm);
  const porta0 = valori.distanzaPorta ?? 0, porta1 = porta0 + (valori.porta ?? 0);
  const f1 = 120, f2 = f1 + (valori.finestra ?? 0), f3 = f2 + (valori.traFinestre ?? 0), f4 = f3 + (valori.finestra ?? 0);
  const quota = (a: number, b: number, yq: number, testo: string, k: string) => (
    <g key={k} stroke="#3e4248" strokeWidth="0.25" fill="#3e4248">
      <line x1={a} y1={yq} x2={b} y2={yq} />
      <path d={`M${a} ${yq} l2.5 -0.8 v1.6 z M${b} ${yq} l-2.5 -0.8 v1.6 z`} stroke="none" />
      <text x={(a + b) / 2} y={yq - 1.2} textAnchor="middle" fontSize="3.4" stroke="none">{testo}</text>
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="foglio-rilievo" role="img" aria-label={R.descrizioneDisegno}>
      <rect width={W} height={H} fill="#fffdf8" />
      <rect x={m} y={m} width={L} height={P} fill="none" stroke={MATITA_HB.colore} strokeWidth="0.9" />
      {[[f1, f2], [f3, f4]].map(([a, b], i) => <rect key={i} x={xs(a)} y={m - 1} width={suFoglioMm(b - a)} height="2" fill="#fff" stroke={MATITA_HB.colore} strokeWidth="0.35" />)}
      <rect x={xs(porta0)} y={m + P - 1} width={suFoglioMm(porta1 - porta0)} height="2" fill="#fff" stroke="none" />
      <path d={`M${xs(porta0)} ${m + P} A${suFoglioMm(porta1 - porta0)} ${suFoglioMm(porta1 - porta0)} 0 0 1 ${xs(porta1)} ${m + P - suFoglioMm(porta1 - porta0)}`} fill="none" stroke={MATITA_2H.colore} strokeWidth="0.3" />
      {quota(m, m + L, m + P + 12, String(valori.lunghezza ?? '?'), 'l')}
      {quota(xs(porta0), xs(porta1), m + P + 6, String(valori.porta ?? '?'), 'p')}
      {quota(m, xs(porta0), m + P + 6, String(valori.distanzaPorta ?? '?'), 'd')}
      {quota(xs(f1), xs(f2), m - 6, String(valori.finestra ?? '?'), 'f')}
      {quota(xs(f2), xs(f3), m - 6, String(valori.traFinestre ?? '?'), 't')}
      <g transform={`translate(${m + L + 8} ${m + P / 2}) rotate(-90)`}>{quota(-P / 2, P / 2, 0, String(valori.larghezza ?? '?'), 'w')}</g>
      <text x={m} y={H - 4} fontSize="3.4" fill="#5a4a36">{fmt(R.scala, { s: SCALA })}</text>
    </svg>
  );
}

export default function Rilievo({ onCompletata }: PropsAttivita<AttivitaDi<'rilievo'>>) {
  const [primo, setPrimo] = useState<string | null>(null);
  const [ultima, setUltima] = useState<[string, string] | null>(null);
  const [scritte, setScritte] = useState<Partial<Record<IdMisura, string>>>({});
  const [disegna, setDisegna] = useState(false);
  const fatto = useRef(false);
  const valori: Partial<Record<IdMisura, number>> = {};
  for (const [k, v] of Object.entries(scritte)) {
    const n = Number(String(v).replace(',', '.'));
    if (Number.isFinite(n) && n > 0) valori[k as IdMisura] = n;
  }
  const tutteGiuste = MISURE.every((m) => valori[m.id] !== undefined && giusta(m.id, valori[m.id]!));
  useEffect(() => {
    if (disegna && tutteGiuste && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disegna, tutteGiuste]);

  function misura(n: string) {
    if (!primo || primo === n) {
      setPrimo(primo === n ? null : n);
      return;
    }
    setUltima([primo, n]);
    setPrimo(null);
  }
  return (
    <div className="rilievo">
      <p className="tenue piccolo">{R.istruzioni}</p>
      <div className="rilievo-banco">
        <figure>
          <ZoomPan>
            <Aula onMisura={misura} primo={primo} ultima={ultima} />
          </ZoomPan>
          <figcaption className="piccolo" aria-live="polite">{ultima ? fmt(R.misurato, { cm: distanza(ultima[0], ultima[1]) }) : R.metro}</figcaption>
        </figure>
        <form className="schizzo" onSubmit={(e) => { e.preventDefault(); setDisegna(true); }}>
          <h4>{R.schizzo}</h4>
          {MISURE.map((m) => {
            const v = valori[m.id];
            const sbagliata = disegna && (v === undefined || !giusta(m.id, v));
            return (
              <label key={m.id} className={`campo campo-riga ${sbagliata ? 'sbagliato' : ''}`}>
                {R.nomi[m.id]}
                <input inputMode="decimal" value={scritte[m.id] ?? ''} onChange={(e) => { setScritte({ ...scritte, [m.id]: e.target.value }); setDisegna(false); }} aria-invalid={sbagliata || undefined} /> cm
              </label>
            );
          })}
          <button type="submit" className="pulsante pulsante-primario">{fmt(R.disegna, { s: SCALA })}</button>
        </form>
      </div>
      {disegna && (
        <>
          <ZoomPan>
            <Disegno valori={valori} />
          </ZoomPan>
          <p className={`esito ${tutteGiuste ? 'esito-ok' : ''}`} role="status">{tutteGiuste ? R.tuttoGiusto : R.controlla}</p>
          <p className="tenue piccolo">{fmt(R.spiegaScala, { s: SCALA, mm: suFoglioMm(valori.lunghezza ?? 640) })}</p>
        </>
      )}
    </div>
  );
}
