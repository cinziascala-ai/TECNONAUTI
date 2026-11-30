// Circuito elettrico: collega pila, lampadine e interruttore con i fili (in serie o in parallelo).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { movimentoRidotto } from '../../stato/qualita';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { reagisci } from '../../avatar2/reazioni';
import { ACCESA, risolvi, terminali, verificaSfida, type Componente } from './risolvi';

const C = T.attivita.circuito;
const POSTI: [number, number][] = [
  [330, 90], [560, 90], [680, 250], [560, 410], [330, 410], [450, 250],
];
const COLORI_FILI = ['#b5532d', '#3f6690', '#5f7f58', '#c98d1e', '#7a5c8f', '#a8432f'];

interface Pos {
  x: number;
  y: number;
  ta: [number, number];
  tb: [number, number];
}

function posizioni(componenti: Componente[]): Record<string, Pos> {
  const p: Record<string, Pos> = {};
  let k = 0;
  for (const c of componenti) {
    if (c.tipo === 'pila') p[c.id] = { x: 120, y: 250, ta: [120, 150], tb: [120, 350] };
    else {
      const [x, y] = POSTI[k++ % POSTI.length];
      p[c.id] = { x, y, ta: [x - 62, y], tb: [x + 62, y] };
    }
  }
  return p;
}

function Lampadina({ luce }: { luce: number }) {
  const accesa = luce > ACCESA;
  return (
    <g>
      {accesa && <circle cy={-12} r={34 + luce * 40} fill="url(#bagliore-lampadina)" opacity={0.4 + luce * 0.6} />}
      <path d="M-14 14 Q-26 -2 -18 -18 Q-8 -34 0 -34 Q8 -34 18 -18 Q26 -2 14 14 Z" fill={accesa ? `rgb(255, ${226 - (1 - luce) * 40}, ${122 - (1 - luce) * 60})` : '#f3efe4'} stroke="#3b2f2a" strokeWidth="3" />
      <path d="M-8 6 L-4 -12 L0 0 L4 -12 L8 6" fill="none" stroke={accesa ? '#fff6d0' : '#7a7a7a'} strokeWidth={accesa ? 2.6 : 2} filter={accesa ? 'url(#filamento)' : undefined} />
      <path d="M-10 -20 Q-14 -10 -10 0" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
      <rect x="-14" y="14" width="28" height="16" rx="3" fill="#9a9a9a" stroke="#3b2f2a" strokeWidth="2.5" />
      <path d="M-50 22 H-14 M14 22 H50" stroke="#3b2f2a" strokeWidth="3" />
    </g>
  );
}

export default function CircuitoElettrico({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'circuito-elettrico'>>) {
  const componenti = attivita.componenti as Componente[];
  const pos = useMemo(() => posizioni(componenti), [componenti]);
  const [fili, setFili] = useState<[string, string][]>([]);
  const [chiusi, setChiusi] = useState<Set<string>>(new Set());
  const [selezionato, setSelezionato] = useState<string | null>(null);
  const [materiale, setMateriale] = useState(0);
  const [sfida, setSfida] = useState(attivita.sfide.length ? 0 : -1);
  const [esito, setEsito] = useState<{ ok: boolean; testo: string } | null>(null);
  const [superate, setSuperate] = useState<number[]>([]);
  const [passoSoluzione, setPassoSoluzione] = useState(0);
  const materiali = attivita.materialiProva ?? [];
  const stato = { componenti, fili, chiusi, provaConduce: materiali[materiale]?.conduce ?? false };
  const r = risolvi(stato);
  // area di tocco dei morsetti: almeno 44 px anche su uno schermo piccolo
  const tavola = useRef<HTMLDivElement>(null);
  const [raggioTocco, setRaggioTocco] = useState(22);
  useEffect(() => {
    const el = tavola.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setRaggioTocco(Math.max(22, 22 / Math.max(0.2, e.contentRect.width / 800))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ridotte = movimentoRidotto();
  const sfidaCorrente = sfida >= 0 ? attivita.sfide[sfida] : undefined;

  const coord = (t: string): [number, number] => {
    const [id, lato] = t.split('.');
    const p = pos[id];
    return lato === '+' || lato === 'a' ? p.ta : p.tb;
  };

  function tocca(t: string) {
    setEsito(null);
    if (!selezionato) return setSelezionato(t);
    if (selezionato === t) return setSelezionato(null);
    const gia = fili.some(([a, b]) => (a === selezionato && b === t) || (a === t && b === selezionato));
    if (!gia) setFili([...fili, [selezionato, t]]);
    setSelezionato(null);
  }

  function controlla() {
    if (!sfidaCorrente) return;
    const motivo = verificaSfida(stato, sfidaCorrente);
    if (!motivo) {
      const s = [...new Set([...superate, sfida])];
      setSuperate(s);
      reagisci('gioia');
      setEsito({ ok: true, testo: `${C.riuscita} ${sfidaCorrente.spiegazione ?? ''}` });
      if (s.length === attivita.sfide.length) onCompletata();
    } else {
      const testi = { corto: C.motivoCorto, accese: C.motivoAccese, serie: C.motivoSerie, parallelo: C.motivoParallelo, interruttore: C.motivoInterruttore };
      reagisci('stupore');
      setEsito({ ok: false, testo: fmt(C.nonAncora, { motivo: testi[motivo] }) });
    }
  }

  function vaiSfida(i: number) {
    setSfida(i);
    setFili([]);
    setEsito(null);
    setPassoSoluzione(0);
  }

  function mostraSoluzione() {
    const sol = sfidaCorrente?.soluzione;
    if (!sol) return;
    if (lim) {
      const n = Math.min(sol.length, passoSoluzione + 1);
      setFili(sol.slice(0, n) as [string, string][]);
      setPassoSoluzione(n);
    } else {
      setFili(sol as [string, string][]);
      setPassoSoluzione(sol.length);
    }
    if (componenti.some((c) => c.tipo === 'interruttore')) setChiusi(new Set(componenti.filter((c) => c.tipo === 'interruttore').map((c) => c.id)));
  }

  // nel modo libero (senza sfide) basta accendere una lampadina
  const unaAccesa = Object.values(r.luminosita).some((l) => l > ACCESA) && !r.cortocircuito;
  const liberoCompletato = attivita.sfide.length === 0 && unaAccesa;
  useEffect(() => {
    if (liberoCompletato) onCompletata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liberoCompletato]);

  return (
    <div className="circuito">
      <p className="tenue piccolo">{C.istruzioni}</p>
      {attivita.sfide.length > 0 && (
        <div className="riga sfide-barra">
          {attivita.sfide.map((_, i) => (
            <button key={i} type="button" className="scelta" aria-pressed={sfida === i} onClick={() => vaiSfida(i)}>
              {superate.includes(i) && <Icona nome="check" dimensione={16} />} {fmt(C.sfida, { n: i + 1, tot: attivita.sfide.length })}
            </button>
          ))}
          <button type="button" className="scelta" aria-pressed={sfida === -1} onClick={() => vaiSfida(-1)}>
            {C.libero}
          </button>
        </div>
      )}
      {sfidaCorrente && <p className="sfida-testo leggibile"><strong>{sfidaCorrente.testo}</strong></p>}
      <ZoomPan>
      <div className="circuito-tavola" ref={tavola}>
        <svg viewBox="0 0 800 500" role="group" aria-label={T.attivita.circuito.istruzioni}>
          <defs>
            <radialGradient id="bagliore-lampadina">
              <stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" />
              <stop offset="0.35" stopColor="#ffe27a" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffb340" stopOpacity="0" />
            </radialGradient>
            <filter id="filamento" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="filo-luce" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <pattern id="legno-tavola" width="120" height="40" patternUnits="userSpaceOnUse">
              <rect width="120" height="40" fill="#e9d6b0" />
              <path d="M0 10 Q30 6 60 12 T120 10 M0 28 Q40 24 80 30 T120 27" fill="none" stroke="#d2b98a" strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect x="6" y="6" width="788" height="488" rx="20" fill="url(#legno-tavola)" stroke="#a88a5c" strokeWidth="3" />
          {/* fili */}
          {fili.map(([a, b], i) => {
            const [x1, y1] = coord(a), [x2, y2] = coord(b);
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + Math.min(60, Math.hypot(x2 - x1, y2 - y1) * 0.15);
            const corrente = r.cortocircuito ? 0 : r.correntiFili[i] ?? 0;
            const attivo = Math.abs(corrente) > 0.02;
            const dPath = `M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
            // gli elettroni vanno dal polo − al polo +: al contrario del verso convenzionale della corrente
            const durata = Math.max(0.6, 3.2 - Math.abs(corrente) * 4);
            return (
              <g key={`${a}-${b}`} className={`filo ${attivo ? 'filo-attivo' : ''}`} role="button" tabIndex={0} aria-label={`Filo da ${a} a ${b}: premi per toglierlo`} onClick={() => setFili(fili.filter((_, k) => k !== i))} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setFili(fili.filter((_, k) => k !== i))}>
                <path d={`M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke="transparent" strokeWidth="22" />
                {attivo && <path d={dPath} fill="none" stroke="#ffd36b" strokeWidth="14" strokeLinecap="round" opacity="0.45" filter="url(#filo-luce)" />}
                <path d={dPath} fill="none" stroke="#3b2f2a" strokeWidth="8" strokeLinecap="round" opacity="0.35" />
                <path d={dPath} fill="none" stroke={COLORI_FILI[i % COLORI_FILI.length]} strokeWidth="6" strokeLinecap="round" />
                <path d={dPath} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.35" transform="translate(-1 -1.5)" />
                {attivo &&
                  !ridotte &&
                  [0, 1, 2, 3].map((k) => (
                    <circle key={k} r="3.4" fill="#cfe8ff" stroke="#3f6690" strokeWidth="1">
                      <animateMotion dur={`${durata}s`} repeatCount="indefinite" path={dPath} keyPoints={corrente > 0 ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" begin={`${(-k * durata) / 4}s`} />
                    </circle>
                  ))}
              </g>
            );
          })}
          {/* componenti */}
          {componenti.map((c) => {
            const p = pos[c.id];
            if (c.tipo === 'pila')
              return (
                <g key={c.id} transform={`translate(${p.x} ${p.y})`} aria-label={C.pila}>
                  <rect x="-34" y="-80" width="68" height="160" rx="10" fill="#d9a441" stroke="#3b2f2a" strokeWidth="3" />
                  <rect x="-34" y="-80" width="68" height="40" rx="10" fill="#3b2f2a" />
                  <text y="-52" textAnchor="middle" fill="#fbf7ef" fontSize="26" fontWeight="800">+</text>
                  <text y="62" textAnchor="middle" fontSize="28" fontWeight="800">−</text>
                  <text y="10" textAnchor="middle" fontSize="18" fontWeight="800">4,5 V</text>
                  <path d="M0 -80 V-100 M0 80 V100" stroke="#3b2f2a" strokeWidth="3" />
                </g>
              );
            if (c.tipo === 'lampadina')
              return (
                <g key={c.id} transform={`translate(${p.x} ${p.y - 22})`}>
                  <Lampadina luce={r.luminosita[c.id] ?? 0} />
                  <text y="56" textAnchor="middle" fontSize="16" fontWeight="800">{c.etichetta ?? c.id}</text>
                </g>
              );
            if (c.tipo === 'interruttore') {
              const chiuso = chiusi.has(c.id);
              return (
                <g
                  key={c.id}
                  transform={`translate(${p.x} ${p.y})`}
                  role="switch"
                  aria-checked={chiuso}
                  tabIndex={0}
                  aria-label={`${C.interruttore} ${c.etichetta ?? c.id}: ${chiuso ? C.chiuso : C.aperto}`}
                  className="cliccabile"
                  onClick={() => setChiusi((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setChiusi((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; }); } }}
                >
                  <rect x="-44" y="-30" width="88" height="50" rx="10" fill="#fbf7ef" stroke="#3b2f2a" strokeWidth="2" opacity="0.8" />
                  <path d="M-62 0 H-26 M26 0 H62" stroke="#3b2f2a" strokeWidth="3" />
                  <circle cx="-26" cy="0" r="5" fill="#3b2f2a" />
                  <circle cx="26" cy="0" r="5" fill="#3b2f2a" />
                  <path d={chiuso ? 'M-26 0 L26 0' : 'M-26 0 L20 -24'} stroke="#b5532d" strokeWidth="6" strokeLinecap="round" className="leva" />
                  <text y="44" textAnchor="middle" fontSize="15" fontWeight="800">{chiuso ? C.chiuso : C.aperto}</text>
                </g>
              );
            }
            // pinze di prova
            const m = materiali[materiale];
            return (
              <g key={c.id} transform={`translate(${p.x} ${p.y})`}>
                <path d="M-62 0 H-30 M30 0 H62" stroke="#3b2f2a" strokeWidth="3" />
                <path d="M-30 -10 L-18 0 L-30 10 M30 -10 L18 0 L30 10" fill="none" stroke="#7a7a7a" strokeWidth="4" />
                <rect x="-18" y="-12" width="36" height="24" rx="5" fill={m?.conduce ? '#b0b7bf' : '#e9d8b8'} stroke="#3b2f2a" strokeWidth="2" />
                <text y="38" textAnchor="middle" fontSize="14" fontWeight="800">{m ? m.nome : C.prova}</text>
              </g>
            );
          })}
          {/* morsetti */}
          {componenti.flatMap((c) =>
            terminali(c).map((t) => {
              const [x, y] = coord(t);
              const sel = selezionato === t;
              return (
                <g key={t} className="morsetto" role="button" tabIndex={0} aria-label={`${fmt(C.morsetto, { n: t })}${sel ? ' (selezionato)' : ''}`} aria-pressed={sel} onClick={() => tocca(t)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocca(t); } }}>
                  <circle cx={x} cy={y} r={raggioTocco} fill="transparent" />
                  <circle cx={x} cy={y} r={sel ? 13 : 10} fill={sel ? '#ffe27a' : '#fbf7ef'} stroke="#3b2f2a" strokeWidth="3" />
                  <circle cx={x} cy={y} r="3.5" fill="#3b2f2a" />
                </g>
              );
            }),
          )}
        </svg>
      </div>
      </ZoomPan>
      {r.cortocircuito && <p className="avviso avviso-errore" role="alert">{C.cortocircuito}</p>}
      <div className="riga-spazio">
        <div className="riga">
          {materiali.length > 0 && (
            <label className="campo campo-riga">
              {C.scegliMateriale}
              <select value={materiale} onChange={(e) => setMateriale(Number(e.target.value))}>
                {materiali.map((m, i) => (
                  <option key={i} value={i}>
                    {m.icona ? `${m.icona} ` : ''}
                    {m.nome}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="tenue piccolo">{fmt(C.fili, { n: fili.length })}</span>
          <button type="button" className="pulsante pulsante-piccolo" onClick={() => { setFili([]); setEsito(null); }}>
            {C.togliFili}
          </button>
        </div>
        <div className="riga">
          {sfidaCorrente?.soluzione && (
            <button type="button" className="pulsante pulsante-piccolo" onClick={mostraSoluzione}>
              {lim && passoSoluzione > 0 && passoSoluzione < sfidaCorrente.soluzione.length ? T.attivita.passoSuccessivo : T.attivita.soluzione}
            </button>
          )}
          {sfidaCorrente && (
            <button type="button" className="pulsante pulsante-primario" onClick={controlla}>
              <Icona nome="check" /> {C.controlla}
            </button>
          )}
        </div>
      </div>
      <p className={`esito ${esito ? (esito.ok ? 'esito-ok' : 'esito-no') : ''}`} role="status" aria-live="polite">
        {esito?.testo}
      </p>
      {attivita.sfide.length > 0 && superate.length === attivita.sfide.length && <p className="avviso avviso-ok">{C.fine}</p>}
    </div>
  );
}
