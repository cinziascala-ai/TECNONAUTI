// Esperimento "Pianta": la pianta di un appartamento su un foglio A4 in scala; righello per misurare e sfide di calcolo.
import { useState, type PointerEvent } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { reagisci } from '../../avatar2/reazioni';
import { MATITA_2H, MATITA_HB } from '../matita';
import type { PropsAttivita } from '../registro';
import { leggiNumero, scriviNumero } from '../scala/scala';
import { ALTEZZA, APERTURE, ARREDI, LARGHEZZA, STANZE_APPARTAMENTO, misuraStanza, stanza, suFoglioMm, type Arredo } from './appartamento';

const P = T.attivita.pianta;
const FOGLIO = { w: 297, h: 210 };

type Punto = [number, number];

export default function PiantaCasa({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'pianta'>>) {
  const [scala, setScala] = useState<string>(attivita.scale[0]);
  const [righello, setRighello] = useState(true);
  const [misura, setMisura] = useState<{ a: Punto; b?: Punto } | null>(null);
  const [scelto, setScelto] = useState<Arredo | { nome: string; w: number; h: number } | null>(null);
  const [giuste, setGiuste] = useState<Set<number>>(new Set());
  const [misureFatte, setMisureFatte] = useState(0);
  const n = Number(scala.split(':')[1]);
  const k = 10 / n; // mm sul foglio per ogni cm reale
  const ox = (FOGLIO.w - LARGHEZZA * k) / 2, oy = (FOGLIO.h - ALTEZZA * k) / 2 + 4;

  function giusta(i: number) {
    if (giuste.has(i)) return;
    const g = new Set(giuste).add(i);
    setGiuste(g);
    reagisci('gioia', 1400);
    if (g.size === attivita.sfide.length) onCompletata();
  }

  // dal punto toccato alle coordinate reali (cm), agganciate ogni 10 cm
  const reale = (e: PointerEvent<SVGSVGElement>): Punto => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const x = Math.round((q.x - ox) / k / 10) * 10, y = Math.round((q.y - oy) / k / 10) * 10;
    return [Math.max(0, Math.min(LARGHEZZA, x)), Math.max(0, Math.min(ALTEZZA, y))];
  };
  const tocca = (e: PointerEvent<SVGSVGElement>) => {
    if (!righello) return;
    const p = reale(e);
    if (!misura || misura.b) setMisura({ a: p });
    else {
      setMisura({ a: misura.a, b: p });
      const fatte = misureFatte + 1;
      setMisureFatte(fatte);
      if (!attivita.sfide.length && fatte === 3) onCompletata();
    }
  };
  const lung = misura?.b ? Math.hypot(misura.b[0] - misura.a[0], misura.b[1] - misura.a[1]) : 0;
  const f = (x: number) => ox + x * k, g = (y: number) => oy + y * k;

  return (
    <div className="pianta-casa">
      <div className="riga">
        <span className="gruppo-scelte" role="group" aria-label={P.scegliScala}>
          {attivita.scale.map((x) => (
            <button key={x} type="button" className="scelta" aria-pressed={scala === x} onClick={() => { setScala(x); setMisura(null); }}>
              {x}
            </button>
          ))}
        </span>
        <label className="riga piccolo">
          <input type="checkbox" checked={righello} onChange={(e) => { setRighello(e.target.checked); setMisura(null); }} /> {P.righello}
        </label>
      </div>
      <p className="leggibile" aria-live="polite">
        {righello
          ? misura?.b
            ? fmt(P.misurato, { mm: scriviNumero(suFoglioMm(lung, n)) })
            : misura
              ? P.secondoPunto
              : P.primoPunto
          : scelto
            ? fmt(P.arredo, { nome: scelto.nome, w: scelto.w, h: scelto.h, dw: scriviNumero(scelto.w * k), dh: scriviNumero(scelto.h * k) })
            : P.toccaArredo}
      </p>
      <ZoomPan max={4}>
        <svg viewBox={`-6 -6 ${FOGLIO.w + 12} ${FOGLIO.h + 12}`} className="foglio-pianta" role="img" aria-label={fmt(P.titoloDisegno, { scala })} onPointerDown={tocca} style={{ cursor: righello ? 'crosshair' : 'pointer' }}>
          <rect x="0" y="0" width={FOGLIO.w} height={FOGLIO.h} fill="#fffdf8" stroke="#bfb3a3" strokeWidth="0.5" />
          {/* griglia di costruzione ogni metro, a matita 2H */}
          <g stroke={MATITA_2H.colore} strokeWidth="0.15">
            {Array.from({ length: LARGHEZZA / 100 + 1 }, (_, i) => <line key={`v${i}`} x1={f(i * 100)} y1={g(0)} x2={f(i * 100)} y2={g(ALTEZZA)} />)}
            {Array.from({ length: ALTEZZA / 100 + 1 }, (_, i) => <line key={`o${i}`} x1={f(0)} y1={g(i * 100)} x2={f(LARGHEZZA)} y2={g(i * 100)} />)}
          </g>
          {/* arredi */}
          {ARREDI.map((a, i) => (
            <g key={i} onPointerDown={(e) => { if (!righello) { e.stopPropagation(); setScelto(a); } }} className="pianta-arredo">
              <rect x={f(a.x)} y={g(a.y)} width={a.w * k} height={a.h * k} fill={scelto === a ? '#f6dccd' : '#f2e9d8'} stroke="#6f6258" strokeWidth={0.25 + k * 0.6} />
              <SimboloArredo a={a} f={f} g={g} k={k} />
            </g>
          ))}
          {/* muri: esterni più spessi, interni più sottili */}
          <rect x={f(0)} y={g(0)} width={LARGHEZZA * k} height={ALTEZZA * k} fill="none" stroke={MATITA_HB.colore} strokeWidth={30 * k} />
          <g stroke={MATITA_HB.colore} strokeWidth={10 * k}>
            {STANZE_APPARTAMENTO.flatMap((s) => [
              s.x > 0 ? <line key={`${s.id}l`} x1={f(s.x)} y1={g(s.y)} x2={f(s.x)} y2={g(s.y + s.h)} /> : null,
              s.y > 0 ? <line key={`${s.id}t`} x1={f(s.x)} y1={g(s.y)} x2={f(s.x + s.w)} y2={g(s.y)} /> : null,
            ])}
          </g>
          {/* porte e finestre: si «buca» il muro e si disegna il simbolo */}
          {APERTURE.map((o, i) => {
            const esterno = o.a === 0 || o.a === (o.verso === 'o' ? ALTEZZA : LARGHEZZA);
            const sp = (esterno ? 30 : 10) * k + 0.6;
            const x1 = o.verso === 'o' ? f(o.da) : f(o.a), y1 = o.verso === 'o' ? g(o.a) : g(o.da);
            const x2 = o.verso === 'o' ? f(o.fino) : f(o.a), y2 = o.verso === 'o' ? g(o.a) : g(o.fino);
            const largo = (o.fino - o.da) * k;
            return (
              <g key={i} onPointerDown={(e) => { if (!righello) { e.stopPropagation(); setScelto({ nome: o.tipo === 'porta' ? P.porta : P.finestra, w: o.fino - o.da, h: esterno ? 30 : 10 }); } }}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fffdf8" strokeWidth={sp} />
                {o.tipo === 'finestra' ? (
                  <g stroke={MATITA_HB.colore} strokeWidth="0.35">
                    <line x1={x1} y1={y1} x2={x2} y2={y2} />
                    {o.verso === 'o' ? (
                      <>
                        <line x1={x1} y1={y1 - sp / 2} x2={x2} y2={y2 - sp / 2} />
                        <line x1={x1} y1={y1 + sp / 2} x2={x2} y2={y2 + sp / 2} />
                      </>
                    ) : (
                      <>
                        <line x1={x1 - sp / 2} y1={y1} x2={x2 - sp / 2} y2={y2} />
                        <line x1={x1 + sp / 2} y1={y1} x2={x2 + sp / 2} y2={y2} />
                      </>
                    )}
                  </g>
                ) : (
                  <g stroke={MATITA_HB.colore} strokeWidth="0.35" fill="none">
                    {o.verso === 'o' ? (
                      <>
                        <line x1={x1} y1={y1} x2={x1} y2={y1 + (o.lato ?? 1) * largo} />
                        <path d={`M${x1} ${y1 + (o.lato ?? 1) * largo} A${largo} ${largo} 0 0 ${(o.lato ?? 1) > 0 ? 0 : 1} ${x2} ${y2}`} strokeDasharray="1 0.8" />
                      </>
                    ) : (
                      <>
                        <line x1={x1} y1={y1} x2={x1 + (o.lato ?? 1) * largo} y2={y1} />
                        <path d={`M${x1 + (o.lato ?? 1) * largo} ${y1} A${largo} ${largo} 0 0 ${(o.lato ?? 1) > 0 ? 1 : 0} ${x2} ${y2}`} strokeDasharray="1 0.8" />
                      </>
                    )}
                  </g>
                )}
              </g>
            );
          })}
          {/* nomi delle stanze */}
          <g fontSize={Math.max(2.5, 35 * k)} fill="#5c5048" textAnchor="middle" style={{ pointerEvents: 'none' }}>
            {STANZE_APPARTAMENTO.map((s) => (
              <text key={s.id} x={f(s.x + s.w / 2)} y={g(s.y + s.h / 2) + (s.id === 'corridoio' ? 1 : 0)}>
                {s.nome}
              </text>
            ))}
          </g>
          {/* righello */}
          {misura && (
            <g stroke="#1f5fbf" fill="#1f5fbf">
              <circle cx={f(misura.a[0])} cy={g(misura.a[1])} r="1.2" />
              {misura.b && (
                <>
                  <line x1={f(misura.a[0])} y1={g(misura.a[1])} x2={f(misura.b[0])} y2={g(misura.b[1])} strokeWidth="0.6" />
                  <circle cx={f(misura.b[0])} cy={g(misura.b[1])} r="1.2" />
                  <text x={(f(misura.a[0]) + f(misura.b[0])) / 2 + 2} y={(g(misura.a[1]) + g(misura.b[1])) / 2 - 2} fontSize="5" stroke="#fffdf8" strokeWidth="1.5" paintOrder="stroke">
                    {`${scriviNumero(suFoglioMm(lung, n))} mm`}
                  </text>
                </>
              )}
            </g>
          )}
          {/* scala grafica */}
          <g transform={`translate(12 ${FOGLIO.h - 10})`} fontSize="4" fill="#3b2f2a">
            {[0, 1, 2, 3, 4].map((m) => (
              <rect key={m} x={m * 100 * k} y={-2} width={100 * k} height={2} fill={m % 2 ? '#fffdf8' : '#3b2f2a'} stroke="#3b2f2a" strokeWidth="0.2" />
            ))}
            <text x="0" y="-4">0</text>
            <text x={500 * k} y="-4" textAnchor="middle">
              5 m
            </text>
            <text x={500 * k + 4} y="0">{`${P.scala} ${scala}`}</text>
          </g>
        </svg>
      </ZoomPan>
      <ul className="pianta-legenda tenue piccolo">
        <li>{P.legendaMuri}</li>
        <li>{P.legendaPorte}</li>
        <li>{P.legendaFinestre}</li>
      </ul>
      {attivita.sfide.length > 0 && (
        <section className="scala-sfide">
          <h3>{P.sfide}</h3>
          <ol>
            {attivita.sfide.map((s, i) => (
              <SfidaPianta key={i} testo={s.testo} atteso={misuraStanza(s.stanza, s.misura)} area={s.misura === 'area'} nomeStanza={stanza(s.stanza).nome} risolta={giuste.has(i)} onGiusta={() => giusta(i)} />
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

function SimboloArredo({ a, f, g, k }: { a: Arredo; f: (x: number) => number; g: (y: number) => number; k: number }) {
  const s = { stroke: '#6f6258', strokeWidth: 0.25, fill: 'none' };
  const x = f(a.x), y = g(a.y), w = a.w * k, h = a.h * k;
  switch (a.tipo) {
    case 'letto':
      return <rect {...s} x={x + w * 0.1} y={y + h * 0.05} width={w * 0.8} height={h * 0.15} rx="0.6" />;
    case 'divano':
      return <line {...s} x1={x} y1={y + h * 0.3} x2={x + w} y2={y + h * 0.3} />;
    case 'cucina':
      return (
        <g {...s}>
          <rect x={x + w * 0.08} y={y + h * 0.2} width={w * 0.22} height={h * 0.6} />
          {[0.55, 0.7, 0.85].map((p) => <circle key={p} cx={x + w * p} cy={y + h * 0.5} r={h * 0.18} />)}
        </g>
      );
    case 'wc':
      return <ellipse {...s} cx={x + w / 2} cy={y + h * 0.62} rx={w * 0.38} ry={h * 0.3} />;
    case 'lavabo':
      return <ellipse {...s} cx={x + w / 2} cy={y + h / 2} rx={w * 0.36} ry={h * 0.3} />;
    case 'doccia':
      return (
        <g {...s}>
          <line x1={x} y1={y} x2={x + w} y2={y + h} />
          <line x1={x + w} y1={y} x2={x} y2={y + h} />
        </g>
      );
    case 'armadio':
      return <line {...s} x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} />;
    case 'frigorifero':
      return <line {...s} x1={x} y1={y + h * 0.3} x2={x + w} y2={y + h * 0.3} />;
    default:
      return null;
  }
}

function SfidaPianta({ testo, atteso, area, nomeStanza, risolta, onGiusta }: { testo: string; atteso: number; area: boolean; nomeStanza: string; risolta: boolean; onGiusta: () => void }) {
  const [v, setV] = useState('');
  const [esito, setEsito] = useState<boolean | null>(null);
  const unita = area ? 'm²' : 'm';
  function verifica() {
    const x = leggiNumero(v);
    const ok = x !== null && Math.abs(x - atteso) <= (area ? 0.3 : 0.05);
    setEsito(ok);
    if (ok) onGiusta();
    else reagisci('concentrazione', 1200);
  }
  return (
    <li className="scala-sfida">
      <p className="leggibile">{testo}</p>
      <div className="riga">
        <label className="campo campo-riga">
          <span className="solo-lettore">{`${nomeStanza}: ${T.attivita.scala.risposta}`}</span>
          <input type="text" inputMode="decimal" value={v} onChange={(e) => { setV(e.target.value); setEsito(null); }} onKeyDown={(e) => e.key === 'Enter' && verifica()} style={{ width: '7rem' }} />
          <span>{unita}</span>
        </label>
        <button type="button" className="pulsante pulsante-piccolo" onClick={verifica}>
          {T.attivita.scala.verifica}
        </button>
        {(risolta || esito !== null) && (
          <span className={risolta || esito ? 'chip chip-ok' : 'chip'} aria-live="polite">
            {risolta || esito ? (
              <>
                <Icona nome="check" dimensione={14} /> {fmt(T.attivita.scala.giusto, { v: scriviNumero(atteso), u: unita })}
              </>
            ) : (
              P.riprova
            )}
          </span>
        )}
      </div>
    </li>
  );
}
