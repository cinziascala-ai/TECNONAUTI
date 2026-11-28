// Costruzione geometrica guidata: animazione passo passo, poi "prova tu" con riga e compasso virtuali.
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdCostruzione } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { Icona } from '../../componenti/Icone';
import { COSTRUZIONI_DISPONIBILI, type Costruzione } from './costruzioni';
import { dist, puntiDisponibili, type Oggetto, type P } from './geometria';

const K = T.attivita.costruzione;
const TOLLERANZA = 4;

function Griglia() {
  return (
    <g aria-hidden="true">
      <rect width="600" height="450" fill="#fffdf8" />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={450} stroke="#e8dcc6" strokeWidth="1" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <line key={`o${i}`} x1={0} y1={i * 50} x2={600} y2={i * 50} stroke="#e8dcc6" strokeWidth="1" />
      ))}
    </g>
  );
}

function Disegno({ o, nuovo, evidenzia }: { o: Oggetto; nuovo?: boolean; evidenzia?: boolean }) {
  if (o.tipo === 'cerchio') {
    return <circle cx={o.c.x} cy={o.c.y} r={o.r} fill="none" stroke="#7a8796" strokeWidth="1.6" className={nuovo ? 'traccia' : ''} pathLength={1} strokeDasharray={nuovo ? 1 : undefined} />;
  }
  return <line x1={o.a.x} y1={o.a.y} x2={o.b.x} y2={o.b.y} stroke={evidenzia ? '#b5532d' : '#3b2f2a'} strokeWidth={evidenzia ? 3.5 : 2.4} strokeLinecap="round" className={nuovo ? 'traccia' : ''} pathLength={1} strokeDasharray={nuovo ? 1 : undefined} />;
}

function Punto({ p, nome, attivo }: { p: P; nome?: string; attivo?: boolean }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={attivo ? 7 : 4.5} fill={attivo ? '#ffe27a' : '#3b2f2a'} stroke="#3b2f2a" strokeWidth="1.5" />
      {nome && (
        <text x={p.x + 9} y={p.y - 9} fontSize="18" fontWeight="800" fill="#3b2f2a" stroke="#fffdf8" strokeWidth="4" paintOrder="stroke" style={{ fontFamily: 'var(--font-titoli)' }}>
          {nome}
        </text>
      )}
    </g>
  );
}

function Guarda({ c, lim, onFine }: { c: Costruzione; lim: boolean; onFine?: () => void }) {
  const [passo, setPasso] = useState(0);
  useEffect(() => {
    if (passo === c.passi.length - 1) onFine?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo]);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!auto) return;
    if (passo >= c.passi.length - 1) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => setPasso((p) => p + 1), 2600);
    return () => window.clearTimeout(t);
  }, [auto, passo, c.passi.length]);
  const P = c.punti;
  const elementi: { o: Oggetto; passo: number; evidenzia?: boolean }[] = c.segmentiDati.map(([a, b]) => ({ o: { tipo: 'segmento', a: P[a], b: P[b] }, passo: -1 }));
  const nomiVisibili = new Set(c.dati);
  c.passi.forEach((s, i) => {
    if (i > passo) return;
    s.azioni.forEach((a) => {
      if (a.tipo === 'compasso') elementi.push({ o: { tipo: 'cerchio', c: P[a.centro], r: dist(P[a.centro], P[a.per]) }, passo: i });
      if (a.tipo === 'riga') elementi.push({ o: { tipo: 'segmento', a: P[a.da], b: P[a.a] }, passo: i, evidenzia: a.evidenzia });
      if (a.tipo === 'punti') a.nomi.forEach((n) => nomiVisibili.add(n));
    });
  });
  const ultimo = c.passi[passo].azioni.find((a) => a.tipo === 'compasso');
  return (
    <div className="costruzione-guarda">
      <svg viewBox="0 0 600 450" className="foglio-disegno" role="img" aria-label={`${c.titolo}. ${c.passi[passo].testo}`}>
        <Griglia />
        {elementi.map((e, i) => (
          <Disegno key={`${passo}-${i}`} o={e.o} nuovo={e.passo === passo} evidenzia={e.evidenzia} />
        ))}
        {[...nomiVisibili].map((n) => (
          <Punto key={n} p={P[n]} nome={n} />
        ))}
        {ultimo && ultimo.tipo === 'compasso' && (
          <g className="compasso-icona" transform={`translate(${P[ultimo.centro].x} ${P[ultimo.centro].y})`} aria-hidden="true">
            <path d="M0 0 L-12 -60 M0 0 L0 0" stroke="#3b2f2a" strokeWidth="3" />
            <circle cx="-12" cy="-64" r="5" fill="#c98d1e" stroke="#3b2f2a" strokeWidth="2" />
          </g>
        )}
      </svg>
      <div className="passo-testo" aria-live="polite">
        <span className="chip">{fmt(T.attivita.passo, { n: passo + 1, tot: c.passi.length })}</span>
        <p className="leggibile">{c.passi[passo].testo}</p>
      </div>
      <div className="riga">
        <button type="button" className="pulsante" disabled={passo === 0} onClick={() => { setAuto(false); setPasso(passo - 1); }}>
          <Icona nome="sinistra" /> {T.attivita.passoPrecedente}
        </button>
        <button type="button" className="pulsante pulsante-primario" disabled={passo >= c.passi.length - 1} onClick={() => { setAuto(false); setPasso(passo + 1); }}>
          {T.attivita.passoSuccessivo} <Icona nome="destra" />
        </button>
        {!lim && (
          <button type="button" className="pulsante" onClick={() => { setPasso(0); setAuto(true); }}>
            {K.guarda} ▶
          </button>
        )}
      </div>
    </div>
  );
}

function ProvaTu({ c, onRiuscita }: { c: Costruzione; onRiuscita: () => void }) {
  const [strumento, setStrumento] = useState<'compasso' | 'riga'>('compasso');
  const [oggetti, setOggetti] = useState<Oggetto[]>([]);
  const [primo, setPrimo] = useState<P | null>(null);
  const [riuscita, setRiuscita] = useState(false);
  const [msg, setMsg] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const dati = c.dati.map((n) => c.punti[n]);
  const segmentiDati: Oggetto[] = c.segmentiDati.map(([a, b]) => ({ tipo: 'segmento', a: c.punti[a], b: c.punti[b] }));
  const tutti = [...segmentiDati, ...oggetti];
  const punti = useMemo(() => puntiDisponibili(dati, tutti), [oggetti]); // eslint-disable-line react-hooks/exhaustive-deps
  const nomePunto = (p: P) => Object.entries(c.punti).find(([n, q]) => c.dati.includes(n) && dist(p, q) < 2)?.[0];

  function verifica(lista: Oggetto[]) {
    const ok = c.obiettivo.segmenti.every(([a, b]) => {
      const pa = c.punti[a], pb = c.punti[b];
      return lista.some((o) => o.tipo === 'segmento' && ((dist(o.a, pa) < TOLLERANZA && dist(o.b, pb) < TOLLERANZA) || (dist(o.a, pb) < TOLLERANZA && dist(o.b, pa) < TOLLERANZA)));
    });
    if (ok && !riuscita) {
      setRiuscita(true);
      onRiuscita();
    }
  }

  function scegli(p: P) {
    setMsg('');
    if (!primo) {
      setPrimo(p);
      return;
    }
    if (dist(primo, p) < 1) {
      setPrimo(null);
      return;
    }
    const nuovo: Oggetto = strumento === 'compasso' ? { tipo: 'cerchio', c: primo, r: dist(primo, p) } : { tipo: 'segmento', a: primo, b: p };
    const lista = [...oggetti, nuovo];
    setOggetti(lista);
    setPrimo(null);
    verifica(lista);
  }

  function tocca(e: PE<SVGSVGElement>) {
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 600, y = ((e.clientY - r.top) / r.height) * 450;
    const scala = 600 / r.width;
    let migliore: P | null = null, d = 22 * scala;
    for (const p of punti) {
      const dd = Math.hypot(p.x - x, p.y - y);
      if (dd < d) { d = dd; migliore = p; }
    }
    if (migliore) scegli(migliore);
    else setMsg(K.toccaPunto);
  }

  return (
    <div className="costruzione-prova">
      <p className="sfida-testo"><strong>{fmt(K.obiettivo, { testo: c.obiettivo.testo })}</strong></p>
      <div className="riga">
        <button type="button" className="scelta" aria-pressed={strumento === 'compasso'} onClick={() => { setStrumento('compasso'); setPrimo(null); }}>
          <Icona nome="compasso" dimensione={18} /> {K.compasso}
        </button>
        <button type="button" className="scelta" aria-pressed={strumento === 'riga'} onClick={() => { setStrumento('riga'); setPrimo(null); }}>
          📏 {K.riga}
        </button>
        <button type="button" className="pulsante pulsante-piccolo" disabled={!oggetti.length} onClick={() => { setOggetti(oggetti.slice(0, -1)); setPrimo(null); }}>
          {K.annulla}
        </button>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => { setOggetti([]); setPrimo(null); setRiuscita(false); }}>
          {T.generale.ricomincia}
        </button>
      </div>
      <p className="tenue piccolo">{strumento === 'compasso' ? K.istruzioniCompasso : K.istruzioniRiga}</p>
      <svg ref={svg} viewBox="0 0 600 450" className="foglio-disegno cliccabile" onPointerDown={tocca} role="application" aria-label={c.obiettivo.testo}>
        <Griglia />
        {tutti.map((o, i) => (
          <Disegno key={i} o={o} evidenzia={o.tipo === 'segmento' && i >= segmentiDati.length} />
        ))}
        {punti.map((p, i) => (
          <Punto key={i} p={p} nome={nomePunto(p)} attivo={primo !== null && dist(p, primo) < 1} />
        ))}
        {primo && strumento === 'compasso' && <circle cx={primo.x} cy={primo.y} r="14" fill="none" stroke="#c98d1e" strokeWidth="2" strokeDasharray="4 3" />}
      </svg>
      <details className="punti-tastiera">
        <summary>{K.punti}</summary>
        <div className="gruppo-scelte">
          {punti.map((p, i) => (
            <button key={i} type="button" className="scelta" aria-pressed={primo !== null && dist(p, primo) < 1} onClick={() => scegli(p)}>
              {nomePunto(p) ?? `P${i + 1}`} ({Math.round(p.x)}, {Math.round(p.y)})
            </button>
          ))}
        </div>
      </details>
      <p className={`esito ${riuscita ? 'esito-ok' : ''}`} role="status" aria-live="polite">
        {riuscita ? K.riuscita : msg}
      </p>
    </div>
  );
}

export default function CostruzioneGeometrica({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'costruzione-geometrica'>>) {
  const [scelta, setScelta] = useState<IdCostruzione>(attivita.costruzioni[0]);
  const [modo, setModo] = useState<'guarda' | 'prova'>('guarda');
  const [riuscite, setRiuscite] = useState<IdCostruzione[]>([]);
  const c = useMemo(() => COSTRUZIONI_DISPONIBILI[scelta](), [scelta]);
  return (
    <div className="costruzione">
      {attivita.costruzioni.length > 1 && (
        <div className="gruppo-scelte" role="group" aria-label={K.scegliCostruzione}>
          {attivita.costruzioni.map((id) => (
            <button key={id} type="button" className="scelta" aria-pressed={scelta === id} onClick={() => { setScelta(id); setModo('guarda'); }}>
              {riuscite.includes(id) && <Icona nome="check" dimensione={16} />} {COSTRUZIONI_DISPONIBILI[id]().titolo}
            </button>
          ))}
        </div>
      )}
      <h3>{c.titolo}</h3>
      {attivita.provaTu && (
        <div className="gruppo-scelte">
          <button type="button" className="scelta" aria-pressed={modo === 'guarda'} onClick={() => setModo('guarda')}>
            <Icona nome="occhio" dimensione={18} /> {K.guarda}
          </button>
          <button type="button" className="scelta" aria-pressed={modo === 'prova'} onClick={() => setModo('prova')}>
            <Icona nome="compasso" dimensione={18} /> {K.provaTu}
          </button>
        </div>
      )}
      {modo === 'guarda' ? (
        <Guarda key={scelta} c={c} lim={lim} onFine={attivita.provaTu ? undefined : onCompletata} />
      ) : (
        <ProvaTu
          key={scelta}
          c={c}
          onRiuscita={() => {
            const r = [...new Set([...riuscite, scelta])];
            setRiuscite(r);
            onCompletata();
          }}
        />
      )}
      {!attivita.provaTu && <p className="tenue piccolo">{T.attivita.limPassoPasso}</p>}
    </div>
  );
}
