// Esperimento "Squadra il foglio": formati UNI, squadratura con il cartiglio e angoli con le squadrette.
import { useEffect, useRef, useState, type MouseEvent as ME } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import { MATITA_2H, MATITA_HB } from '../matita';
import type { PropsAttivita } from '../registro';
import { ANGOLI_SFIDA, BORDI, FOGLIO, FORMATI, MARGINE, SQUADRA_30_60, SQUADRA_45, angoloOttenuto, posizioneGiusta, verificaLinea, type Bordo } from './foglio';

const F = T.attivita.foglio;
const S = 2; // pixel per mm
const R = 22; // spessore dei righelli

function Formati() {
  const [scelto, setScelto] = useState<string>('A4');
  // A0 diviso a metà più volte: ogni rettangolo è un formato
  const k = 0.32;
  const rett: { id: string; x: number; y: number; w: number; h: number }[] = [];
  let x = 0, y = 0, w = 1189, h = 841;
  for (let i = 1; i < FORMATI.length; i++) {
    const vert = i % 2 === 1; // si taglia a metà il lato lungo
    const r = vert ? { x, y, w: w / 2, h } : { x, y, w, h: h / 2 };
    rett.push({ id: FORMATI[i].id, ...r });
    if (vert) { x += w / 2; w = w / 2; } else { y += h / 2; h = h / 2; }
  }
  const f = FORMATI.find((q) => q.id === scelto)!;
  return (
    <div className="foglio-formati">
      <svg viewBox={`-4 -4 ${1189 * k + 8} ${841 * k + 8}`} className="foglio-svg" role="img" aria-label={F.formatiDescrizione}>
        <rect width={1189 * k} height={841 * k} fill="#fffdf8" stroke="#3b2f2a" strokeWidth="2" />
        {rett.map((r) => (
          <g key={r.id} onClick={() => setScelto(r.id)} style={{ cursor: 'pointer' }}>
            <rect x={r.x * k} y={r.y * k} width={r.w * k} height={r.h * k} fill={scelto === r.id ? '#f6dc9a' : 'transparent'} stroke="#3b2f2a" strokeWidth="1.5" />
            <text x={(r.x + r.w / 2) * k} y={(r.y + r.h / 2) * k + 5} textAnchor="middle" fontSize={Math.max(9, 34 - rett.indexOf(r) * 5)} fontWeight="800" fill="#3b2f2a">{r.id}</text>
          </g>
        ))}
        <text x="8" y="18" fontSize="14" fontWeight="800" fill="#5a4a36" onClick={() => setScelto('A0')} style={{ cursor: 'pointer' }}>A0</text>
      </svg>
      <div className="gruppo-scelte" role="group" aria-label={F.formati}>
        {FORMATI.map((q) => (
          <button key={q.id} type="button" className="scelta" aria-pressed={scelto === q.id} onClick={() => setScelto(q.id)}>{q.id}</button>
        ))}
      </div>
      <p className="leggibile" aria-live="polite"><strong>{fmt(F.misure, { f: f.id, l: f.l, h: f.h })}</strong> {F.spiegaFormati}</p>
    </div>
  );
}

function Squadratura({ onFatta }: { onFatta: () => void }) {
  const [linee, setLinee] = useState<Partial<Record<Bordo, number>>>({});
  const [cartiglio, setCartiglio] = useState(false);
  const [msg, setMsg] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const prossimo = BORDI.find((b) => linee[b] === undefined);
  const W = FOGLIO.l * S + R, H = FOGLIO.h * S + R;
  useEffect(() => {
    if (cartiglio) onFatta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartiglio]);

  function mm(e: ME<SVGSVGElement>) {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W - R, y: ((e.clientY - r.top) / r.height) * H - R };
  }
  function tocca(e: ME<SVGSVGElement>) {
    const p = mm(e);
    if (prossimo) {
      const orizzontale = prossimo === 'sinistro' || prossimo === 'destro';
      // si misura sul righello in alto (bordi verticali) o a sinistra (bordi orizzontali)
      const valore = (orizzontale ? p.x : p.y) / S;
      if (verificaLinea(prossimo, valore)) {
        setLinee({ ...linee, [prossimo]: posizioneGiusta(prossimo) });
        setMsg(F.lineaGiusta);
      } else setMsg(fmt(F.lineaSbagliata, { mm: Math.round(valore), giusto: posizioneGiusta(prossimo) }));
      return;
    }
    if (cartiglio) return;
    // il cartiglio va nell'angolo in basso a destra, dentro la squadratura
    const destra = p.x / S > FOGLIO.l / 2, basso = p.y / S > FOGLIO.h / 2;
    if (destra && basso) {
      setCartiglio(true);
      setMsg(F.cartiglioGiusto);
    } else setMsg(F.cartiglioSbagliato);
  }

  const tacche = (n: number, verticale: boolean) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const lungo = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4;
      return verticale ? (
        <line key={i} x1={R - lungo} y1={R + i * S} x2={R} y2={R + i * S} stroke="#5a4a36" strokeWidth={i % 10 === 0 ? 1 : 0.5} />
      ) : (
        <line key={i} x1={R + i * S} y1={R - lungo} x2={R + i * S} y2={R} stroke="#5a4a36" strokeWidth={i % 10 === 0 ? 1 : 0.5} />
      );
    });
  const sx = R + MARGINE * S, sy = R + MARGINE * S, ex = R + (FOGLIO.l - MARGINE) * S, ey = R + (FOGLIO.h - MARGINE) * S;
  const cw = 110 * S, ch = 26 * S;
  return (
    <div className="foglio-squadratura">
      <p className="sfida-testo"><strong>{prossimo ? F.consegneBordi[prossimo] : cartiglio ? F.squadraturaFatta : F.consegnaCartiglio}</strong></p>
      <ZoomPan>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="foglio-svg cliccabile" onClick={tocca} role="application" aria-label={F.squadraturaDescrizione}>
          <rect x={R} y={R} width={FOGLIO.l * S} height={FOGLIO.h * S} fill="#fffdf8" stroke="#8a7656" />
          <rect x={R} y="0" width={FOGLIO.l * S} height={R} fill="#f2e3b8" />
          <rect x="0" y={R} width={R} height={FOGLIO.h * S} fill="#f2e3b8" />
          {tacche(FOGLIO.l, false)}
          {tacche(FOGLIO.h, true)}
          {[0, 50, 100, 150, 200, 250].map((v) => <text key={`x${v}`} x={R + v * S + 2} y="9" fontSize="8" fill="#5a4a36">{v}</text>)}
          {[0, 50, 100, 150, 200].map((v) => <text key={`y${v}`} x="1" y={R + v * S + 9} fontSize="8" fill="#5a4a36">{v}</text>)}
          {/* linee di costruzione a 2H, squadratura a HB */}
          {linee.sinistro !== undefined && <line x1={sx} y1={R} x2={sx} y2={H} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />}
          {linee.destro !== undefined && <line x1={ex} y1={R} x2={ex} y2={H} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />}
          {linee.alto !== undefined && <line x1={R} y1={sy} x2={W} y2={sy} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />}
          {linee.basso !== undefined && <line x1={R} y1={ey} x2={W} y2={ey} stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore} />}
          {!prossimo && <rect x={sx} y={sy} width={ex - sx} height={ey - sy} fill="none" stroke={MATITA_HB.colore} strokeWidth={MATITA_HB.spessore} />}
          {cartiglio && (
            <g stroke={MATITA_HB.colore} strokeWidth="1.2" fill="none">
              <rect x={ex - cw} y={ey - ch} width={cw} height={ch} strokeWidth={MATITA_HB.spessore} />
              <line x1={ex - cw} y1={ey - ch / 2} x2={ex} y2={ey - ch / 2} />
              <line x1={ex - cw * 0.45} y1={ey - ch} x2={ex - cw * 0.45} y2={ey} />
              <line x1={ex - cw * 0.2} y1={ey - ch} x2={ex - cw * 0.2} y2={ey} />
              {[[F.campi.nome, ex - cw + 4, ey - ch + 11], [F.campi.titolo, ex - cw + 4, ey - ch / 2 + 11], [F.campi.classe, ex - cw * 0.45 + 4, ey - ch + 11], [F.campi.data, ex - cw * 0.45 + 4, ey - ch / 2 + 11], [F.campi.tavola, ex - cw * 0.2 + 4, ey - ch + 11], [F.campi.scala, ex - cw * 0.2 + 4, ey - ch / 2 + 11]].map(([t, x, y]) => (
                <text key={String(t)} x={Number(x)} y={Number(y)} fontSize="9" fill="#5a4a36" stroke="none">{t}</text>
              ))}
            </g>
          )}
        </svg>
      </ZoomPan>
      <p className="esito" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}

function Angoli({ onRisolte }: { onRisolte: () => void }) {
  const [k, setK] = useState(0);
  const [a45, setA45] = useState(45);
  const [a3060, setA3060] = useState(30);
  const [somma, setSomma] = useState(true);
  const [risolte, setRisolte] = useState<Set<number>>(new Set());
  const target = ANGOLI_SFIDA[k];
  const angolo = angoloOttenuto(a45, a3060, somma);
  const ok = angolo === target;
  useEffect(() => {
    if (!ok || risolte.has(target)) return;
    const n = new Set(risolte).add(target);
    setRisolte(n);
    if (n.size === ANGOLI_SFIDA.length) onRisolte();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, target]);

  // disegno: vertice in basso a sinistra; la prima squadra parte dalla linea orizzontale
  const V = { x: 70, y: 230 }, L = 190;
  const punto = (g: number, l = L) => [V.x + l * Math.cos((g * Math.PI) / 180), V.y - l * Math.sin((g * Math.PI) / 180)];
  const triangolo = (da: number, a: number, colore: string) => {
    const [x1, y1] = punto(da, L), [x2, y2] = punto(a, L * 0.8);
    return <path d={`M${V.x} ${V.y} L${x1} ${y1} L${x2} ${y2} Z`} fill={colore} fillOpacity="0.35" stroke="#3b2f2a" strokeWidth="1.5" />;
  };
  // accostate: la seconda squadra continua la prima; sovrapposte: la seconda copre una parte della più grande
  const primo = somma ? a45 : Math.max(a45, a3060);
  const [da2, a2] = somma ? [a45, a45 + a3060] : [primo - Math.min(a45, a3060), primo];
  const [ax, ay] = punto(angolo, 60);
  return (
    <div className="foglio-angoli">
      <div className="gruppo-scelte" role="group" aria-label={F.sfide}>
        {ANGOLI_SFIDA.map((g, i) => (
          <button key={g} type="button" className="scelta" aria-pressed={k === i} onClick={() => setK(i)}>{risolte.has(g) ? '✓ ' : ''}{g}°</button>
        ))}
      </div>
      <p className="sfida-testo"><strong>{fmt(F.consegnaAngolo, { g: target })}</strong></p>
      <div className="riga">
        <label className="campo campo-riga piccolo">{F.squadra45}
          <select value={a45} onChange={(e) => setA45(Number(e.target.value))}>{SQUADRA_45.map((g) => <option key={g} value={g}>{g}°</option>)}</select>
        </label>
        <span className="gruppo-scelte" role="group" aria-label={F.come}>
          <button type="button" className="scelta" aria-pressed={somma} onClick={() => setSomma(true)}>{F.accosta}</button>
          <button type="button" className="scelta" aria-pressed={!somma} onClick={() => setSomma(false)}>{F.sovrapponi}</button>
        </span>
        <label className="campo campo-riga piccolo">{F.squadra3060}
          <select value={a3060} onChange={(e) => setA3060(Number(e.target.value))}>{SQUADRA_30_60.map((g) => <option key={g} value={g}>{g}°</option>)}</select>
        </label>
      </div>
      <ZoomPan>
        <svg viewBox="0 0 420 260" className="foglio-svg" role="img" aria-label={fmt(F.angoloOttenuto, { g: angolo })}>
          <rect width="420" height="260" fill="#fffdf8" />
          <line x1={V.x - 30} y1={V.y} x2="400" y2={V.y} stroke={MATITA_2H.colore} strokeWidth="1" />
          {triangolo(0, primo, '#5b9bc0')}
          {triangolo(da2, a2, '#e0903e')}
          <line x1={V.x} y1={V.y} x2={punto(angolo)[0]} y2={punto(angolo)[1]} stroke={MATITA_HB.colore} strokeWidth="2.6" />
          <path d={`M${V.x + 40} ${V.y} A40 40 0 ${angolo > 180 ? 1 : 0} 0 ${punto(angolo, 40)[0]} ${punto(angolo, 40)[1]}`} fill="none" stroke="#a8432f" strokeWidth="2" />
          <text x={ax + 6} y={ay} fontSize="16" fontWeight="800" fill="#a8432f">{angolo}°</text>
        </svg>
      </ZoomPan>
      <p className={`esito ${ok ? 'esito-ok' : ''}`} role="status" aria-live="polite">
        {ok ? fmt(F.angoloGiusto, { a: a45, b: a3060, op: somma ? '+' : '−', g: target }) : fmt(F.angoloOttenuto, { g: angolo })}
      </p>
    </div>
  );
}

export default function FoglioDisegno({ onCompletata }: PropsAttivita<AttivitaDi<'foglio-disegno'>>) {
  const [parte, setParte] = useState<'formati' | 'squadratura' | 'angoli'>('formati');
  const [fatte, setFatte] = useState<Set<string>>(new Set());
  const fatto = useRef(false);
  const segna = (p: string) => setFatte((f) => new Set(f).add(p));
  useEffect(() => {
    if (fatte.has('squadratura') && fatte.has('angoli') && !fatto.current) {
      fatto.current = true;
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fatte]);
  return (
    <div className="foglio-disegno">
      <div className="gruppo-scelte" role="group" aria-label={F.parti}>
        {(['formati', 'squadratura', 'angoli'] as const).map((p) => (
          <button key={p} type="button" className="scelta" aria-pressed={parte === p} onClick={() => setParte(p)}>{fatte.has(p) ? '✓ ' : ''}{F.nomiParti[p]}</button>
        ))}
      </div>
      {parte === 'formati' && <Formati />}
      {parte === 'squadratura' && <Squadratura onFatta={() => segna('squadratura')} />}
      {parte === 'angoli' && <Angoli onRisolte={() => segna('angoli')} />}
    </div>
  );
}
