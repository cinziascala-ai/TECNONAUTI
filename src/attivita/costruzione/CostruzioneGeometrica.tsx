// Costruzione geometrica guidata: animazione passo passo, poi "prova tu" con riga e compasso virtuali.
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import type { IdCostruzione } from '../../contenuti/elenchi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import { Icona } from '../../componenti/Icone';
import { ZoomPan } from '../../componenti/ZoomPan';
import { COSTRUZIONI_DISPONIBILI, type Costruzione } from './costruzioni';
import { angolo, dist, puntiDisponibili, type Oggetto, type P } from './geometria';

const K = T.attivita.costruzione;
const TOLLERANZA = 4;

const DURATA = 1.4; // secondi per tracciare un elemento

function Griglia() {
  return (
    <g aria-hidden="true">
      <defs>
        {/* segno di grafite: tratto appena irregolare ma sempre continuo */}
        {/* filterUnits in coordinate del foglio: altrimenti le linee orizzontali o verticali (altezza zero) sparirebbero */}
        <filter id="grafite" filterUnits="userSpaceOnUse" x="0" y="0" width="600" height="450">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="grana" />
          <feDisplacementMap in="SourceGraphic" in2="grana" scale="0.8" />
        </filter>
        <pattern id="carta-disegno" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="#fffdf8" />
          <path d="M50 0 V50 M0 50 H50" stroke="#e8dcc6" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="600" height="450" fill="url(#carta-disegno)" />
    </g>
  );
}

function Disegno({ o, nuovo, evidenzia, ritardo = 0 }: { o: Oggetto; nuovo?: boolean; evidenzia?: boolean; ritardo?: number }) {
  const stile = nuovo ? { animationDelay: `${ritardo}s` } : undefined;
  if (o.tipo === 'cerchio') {
    // linea di costruzione: matita 2H, sottile, chiara e continua
    return <circle cx={o.c.x} cy={o.c.y} r={o.r} fill="none" stroke="#a3a9b1" strokeWidth="0.9" className={nuovo ? 'traccia' : ''} style={stile} pathLength={1} strokeDasharray={nuovo ? 1 : undefined} />;
  }
  if (o.tipo === 'arco') {
    // arco in senso antiorario sul foglio: nell'SVG (asse y in giù) è sweep-flag 0
    const giro = Math.PI * 2;
    const ampiezza = (((o.a - o.da) % giro) + giro) % giro;
    const p0 = { x: o.c.x + o.r * Math.cos(o.da), y: o.c.y - o.r * Math.sin(o.da) };
    const p1 = { x: o.c.x + o.r * Math.cos(o.a), y: o.c.y - o.r * Math.sin(o.a) };
    return (
      <path
        d={`M${p0.x} ${p0.y} A${o.r} ${o.r} 0 ${ampiezza > Math.PI ? 1 : 0} 0 ${p1.x} ${p1.y}`}
        fill="none"
        stroke={evidenzia ? '#9a4a26' : '#a3a9b1'}
        strokeWidth={evidenzia ? 3.2 : 0.9}
        strokeLinecap="round"
        filter={evidenzia ? 'url(#grafite)' : undefined}
        className={nuovo ? 'traccia' : ''}
        style={stile}
        pathLength={1}
        strokeDasharray={nuovo ? 1 : undefined}
      />
    );
  }
  return (
    <line
      x1={o.a.x}
      y1={o.a.y}
      x2={o.b.x}
      y2={o.b.y}
      stroke={evidenzia ? '#9a4a26' : '#3e4248'}
      strokeWidth={evidenzia ? 3.2 : 2.2}
      strokeLinecap="round"
      filter="url(#grafite)"
      className={nuovo ? 'traccia' : ''}
      style={stile}
      pathLength={1}
      strokeDasharray={nuovo ? 1 : undefined}
    />
  );
}

/** Compasso che gira attorno al centro mentre la mina traccia la circonferenza. */
function CompassoAnimato({ c, r, ritardo }: { c: P; r: number; ritardo: number }) {
  const h = Math.min(110, Math.max(50, r * 0.9));
  const cerniera = { x: c.x + r / 2, y: c.y - h };
  return (
    <g className="strumento-animato compasso-anim" style={{ transformOrigin: `${c.x}px ${c.y}px`, animationDelay: `${ritardo}s, ${ritardo + DURATA}s` }} aria-hidden="true">
      <path d={`M${cerniera.x} ${cerniera.y} L${c.x} ${c.y}`} stroke="#8f969e" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${cerniera.x} ${cerniera.y} L${c.x + r} ${c.y}`} stroke="#8f969e" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${c.x + r - 4} ${c.y - 10} L${c.x + r} ${c.y}`} stroke="#3e4248" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${cerniera.x} ${cerniera.y} V${cerniera.y - 22}`} stroke="#5a3a26" strokeWidth="6" strokeLinecap="round" />
      <circle cx={cerniera.x} cy={cerniera.y} r="6" fill="#c98d1e" stroke="#3b2f2a" strokeWidth="1.5" />
    </g>
  );
}

/** Matita che scorre lungo la riga. */
function MatitaAnimata({ a, b, ritardo }: { a: P; b: P; ritardo: number }) {
  return (
    <g className="strumento-animato matita-anim" style={{ ['--dx' as string]: `${b.x - a.x}px`, ['--dy' as string]: `${b.y - a.y}px`, animationDelay: `${ritardo}s, ${ritardo + DURATA}s` }} aria-hidden="true">
      <path d={`M${a.x} ${a.y} L${a.x + 10} ${a.y - 30} L${a.x + 18} ${a.y - 26} Z`} fill="#e9c25a" stroke="#3b2f2a" strokeWidth="1.5" />
      <path d={`M${a.x} ${a.y} L${a.x + 3} ${a.y - 9} L${a.x + 6} ${a.y - 7} Z`} fill="#3e4248" />
      <path d={`M${a.x + 10} ${a.y - 30} L${a.x + 14} ${a.y - 40} L${a.x + 22} ${a.y - 36} L${a.x + 18} ${a.y - 26} Z`} fill="#e9a0a0" stroke="#3b2f2a" strokeWidth="1.5" />
    </g>
  );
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

/** Frecce della tastiera per andare avanti e indietro (non mentre si scrive in un campo). */
function useFrecce(avanti: () => void, indietro: () => void) {
  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        avanti();
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        indietro();
      }
    };
    window.addEventListener('keydown', tasto);
    return () => window.removeEventListener('keydown', tasto);
  });
}

function Guarda({ c, lim, onFine }: { c: Costruzione; lim: boolean; onFine?: () => void }) {
  const [passo, setPasso] = useState(0);
  useEffect(() => {
    if (passo === c.passi.length - 1) onFine?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passo]);
  const [auto, setAuto] = useState(false);
  const azioniPasso = c.passi[passo].azioni.filter((a) => a.tipo !== 'punti').length;
  useEffect(() => {
    if (!auto) return;
    if (passo >= c.passi.length - 1) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => setPasso((p) => p + 1), (azioniPasso * DURATA + 1.4) * 1000);
    return () => window.clearTimeout(t);
  }, [auto, passo, c.passi.length, azioniPasso]);
  useFrecce(
    () => setPasso((p) => Math.min(c.passi.length - 1, p + 1)),
    () => setPasso((p) => Math.max(0, p - 1)),
  );
  const P = c.punti;
  const elementi: { o: Oggetto; passo: number; evidenzia?: boolean; ritardo: number }[] = c.segmentiDati.map(([a, b]) => ({ o: { tipo: 'segmento', a: P[a], b: P[b] }, passo: -1, ritardo: 0 }));
  const nomiVisibili = new Set(c.dati);
  c.passi.forEach((s, i) => {
    if (i > passo) return;
    let k = 0;
    s.azioni.forEach((a) => {
      if (a.tipo === 'compasso') elementi.push({ o: { tipo: 'cerchio', c: P[a.centro], r: dist(P[a.centro], P[a.per]) }, passo: i, ritardo: k++ * DURATA });
      if (a.tipo === 'riga') elementi.push({ o: { tipo: 'segmento', a: P[a.da], b: P[a.a] }, passo: i, evidenzia: a.evidenzia, ritardo: k++ * DURATA });
      if (a.tipo === 'arco') elementi.push({ o: { tipo: 'arco', c: P[a.centro], r: dist(P[a.centro], P[a.da]), da: angolo(P[a.centro], P[a.da]), a: angolo(P[a.centro], P[a.a]) }, passo: i, evidenzia: a.evidenzia, ritardo: k++ * DURATA });
      if (a.tipo === 'punti') a.nomi.forEach((n) => nomiVisibili.add(n));
    });
  });
  const nuovi = elementi.filter((e) => e.passo === passo);
  return (
    <div className="costruzione-guarda">
      <ZoomPan>
      <svg viewBox="0 0 600 450" className="foglio-disegno" role="img" aria-label={`${c.titolo}. ${c.passi[passo].testo}`}>
        <Griglia />
        {elementi.map((e, i) => (
          <Disegno key={`${passo}-${i}`} o={e.o} nuovo={e.passo === passo} evidenzia={e.evidenzia} ritardo={e.ritardo} />
        ))}
        {[...nomiVisibili].map((n) => (
          <Punto key={n} p={P[n]} nome={n} />
        ))}
        {nuovi.map((e, i) =>
          e.o.tipo === 'cerchio' ? (
            <CompassoAnimato key={`s${passo}-${i}`} c={e.o.c} r={e.o.r} ritardo={e.ritardo} />
          ) : e.o.tipo === 'segmento' ? (
            <MatitaAnimata key={`s${passo}-${i}`} a={e.o.a} b={e.o.b} ritardo={e.ritardo} />
          ) : null,
        )}
      </svg>
      </ZoomPan>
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
        <span className="tenue piccolo suggerimento-tastiera">{K.frecce}</span>
      </div>
    </div>
  );
}

interface Tratto {
  punti: { x: number; y: number; p: number }[];
}

function ProvaTu({ c, onRiuscita }: { c: Costruzione & { obiettivo: NonNullable<Costruzione['obiettivo']> }; onRiuscita: () => void }) {
  const [strumento, setStrumento] = useState<'compasso' | 'riga' | 'matita'>('compasso');
  const [oggetti, setOggetti] = useState<Oggetto[]>([]);
  const [tratti, setTratti] = useState<Tratto[]>([]);
  const [primo, setPrimo] = useState<P | null>(null);
  const [riuscita, setRiuscita] = useState(false);
  const [msg, setMsg] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const gesto = useRef<{ id: number; x: number; y: number; dita: number } | null>(null);
  const penna = useRef(false);
  const dita = useRef(new Set<number>());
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

  const inFoglio = (e: PE<SVGSVGElement>) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 600, y: ((e.clientY - r.top) / r.height) * 450, scala: 600 / r.width };
  };

  function tocca(x: number, y: number, scala: number) {
    let migliore: P | null = null, d = 24 * scala;
    for (const p of punti) {
      const dd = Math.hypot(p.x - x, p.y - y);
      if (dd < d) {
        d = dd;
        migliore = p;
      }
    }
    if (migliore) scegli(migliore);
    else setMsg(K.toccaPunto);
  }

  // con la penna (Apple Pencil, pennino) il palmo appoggiato sullo schermo non disegna
  const ignora = (e: PE<SVGSVGElement>) => e.pointerType === 'touch' && penna.current;

  function giu(e: PE<SVGSVGElement>) {
    if (e.pointerType === 'pen') penna.current = true;
    if (ignora(e)) return;
    if (e.pointerType === 'touch') dita.current.add(e.pointerId);
    if (dita.current.size > 1) {
      // due dita: è un gesto per ingrandire, non un disegno
      gesto.current = null;
      return;
    }
    const q = inFoglio(e);
    gesto.current = { id: e.pointerId, x: q.x, y: q.y, dita: dita.current.size };
    if (strumento === 'matita') {
      try {
        svg.current?.setPointerCapture(e.pointerId);
      } catch {
        /* alcuni browser non lo permettono: si disegna lo stesso */
      }
      setTratti((t) => [...t, { punti: [{ x: q.x, y: q.y, p: e.pressure || 0.5 }] }]);
    }
  }
  function muovi(e: PE<SVGSVGElement>) {
    if (ignora(e) || !gesto.current || gesto.current.id !== e.pointerId || strumento !== 'matita') return;
    const q = inFoglio(e);
    setTratti((t) => {
      const ultimo = t[t.length - 1];
      if (!ultimo) return t;
      return [...t.slice(0, -1), { punti: [...ultimo.punti, { x: q.x, y: q.y, p: e.pressure || 0.5 }] }];
    });
  }
  function su(e: PE<SVGSVGElement>) {
    dita.current.delete(e.pointerId);
    const g = gesto.current;
    gesto.current = null;
    if (ignora(e) || !g || g.id !== e.pointerId || strumento === 'matita') return;
    const q = inFoglio(e);
    // un tocco vale solo se il dito non si è spostato (altrimenti era uno scorrimento)
    if (Math.hypot(q.x - g.x, q.y - g.y) < 12 * q.scala) tocca(q.x, q.y, q.scala);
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
        <button type="button" className="scelta" aria-pressed={strumento === 'matita'} onClick={() => { setStrumento('matita'); setPrimo(null); }}>
          ✏️ {K.matita}
        </button>
        <button type="button" className="pulsante pulsante-piccolo" disabled={!oggetti.length && !tratti.length} onClick={() => { if (strumento === 'matita' && tratti.length) setTratti(tratti.slice(0, -1)); else setOggetti(oggetti.slice(0, -1)); setPrimo(null); }}>
          {K.annulla}
        </button>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => { setOggetti([]); setTratti([]); setPrimo(null); setRiuscita(false); }}>
          {T.generale.ricomincia}
        </button>
      </div>
      <p className="tenue piccolo">{strumento === 'compasso' ? K.istruzioniCompasso : strumento === 'riga' ? K.istruzioniRiga : K.istruzioniMatita}</p>
      <ZoomPan>
      <svg
        ref={svg}
        viewBox="0 0 600 450"
        className={`foglio-disegno cliccabile ${strumento === 'matita' ? 'modo-matita' : ''}`}
        onPointerDown={giu}
        onPointerMove={muovi}
        onPointerUp={su}
        onPointerCancel={su}
        role="application"
        aria-label={c.obiettivo.testo}
      >
        <Griglia />
        {tutti.map((o, i) => (
          <Disegno key={i} o={o} evidenzia={o.tipo === 'segmento' && i >= segmentiDati.length} />
        ))}
        <g filter="url(#grafite)" stroke="#4a4d52" strokeLinecap="round" fill="none">
          {tratti.map((t, i) =>
            t.punti.slice(1).map((q, k) => (
              <line key={`${i}-${k}`} x1={t.punti[k].x} y1={t.punti[k].y} x2={q.x} y2={q.y} strokeWidth={0.8 + q.p * 3.2} opacity={0.55 + q.p * 0.4} />
            )),
          )}
        </g>
        {punti.map((p, i) => (
          <Punto key={i} p={p} nome={nomePunto(p)} attivo={primo !== null && dist(p, primo) < 1} />
        ))}
        {primo && strumento === 'compasso' && <circle cx={primo.x} cy={primo.y} r="14" fill="none" stroke="#c98d1e" strokeWidth="2" strokeDasharray="4 3" />}
      </svg>
      </ZoomPan>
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
  // le curve policentriche non hanno la modalità «prova tu»: si completano guardando tutti i passi
  const prova = attivita.provaTu && !!c.obiettivo;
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
      {prova && (
        <div className="gruppo-scelte">
          <button type="button" className="scelta" aria-pressed={modo === 'guarda'} onClick={() => setModo('guarda')}>
            <Icona nome="occhio" dimensione={18} /> {K.guarda}
          </button>
          <button type="button" className="scelta" aria-pressed={modo === 'prova'} onClick={() => setModo('prova')}>
            <Icona nome="compasso" dimensione={18} /> {K.provaTu}
          </button>
        </div>
      )}
      {modo === 'guarda' || !c.obiettivo ? (
        <Guarda key={scelta} c={c} lim={lim} onFine={prova ? undefined : onCompletata} />
      ) : (
        <ProvaTu
          key={scelta}
          c={{ ...c, obiettivo: c.obiettivo }}
          onRiuscita={() => {
            const r = [...new Set([...riuscite, scelta])];
            setRiuscite(r);
            onCompletata();
          }}
        />
      )}
      {!prova && <p className="tenue piccolo">{T.attivita.limPassoPasso}</p>}
    </div>
  );
}
