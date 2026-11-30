// Esperimento "Simmetria": completa la figura sulla griglia, oppure crea un modulo che si ripete da solo.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { Icona } from '../../componenti/Icone';
import { reagisci } from '../../avatar2/reazioni';
import { MATITA_2H } from '../matita';
import type { PropsAttivita } from '../registro';
import { chiaveCella, confronta, figuraCompleta, immagini, type Cella, type Griglia, type Trasformazione } from './regole';

const S = T.attivita.simmetria;
const L = 34; // lato del quadretto in pixel
const COLORI = ['#3f6690', '#c8643b', '#d9a43a', '#5b8a4a'];
const NOMI: Record<Trasformazione, { nome: string; spiega: string }> = {
  'assiale-verticale': { nome: S.assialeVerticale, spiega: S.spiegaAssialeVerticale },
  'assiale-orizzontale': { nome: S.assialeOrizzontale, spiega: S.spiegaAssialeOrizzontale },
  centrale: { nome: S.centrale, spiega: S.spiegaCentrale },
  rotazione: { nome: S.rotazione, spiega: S.spiegaRotazione },
  traslazione: { nome: S.traslazione, spiega: S.spiegaTraslazione },
};

export default function Simmetria({ attivita, onCompletata, lim }: PropsAttivita<AttivitaDi<'simmetria'>>) {
  const [modo, setModo] = useState<'sfide' | 'libera'>('sfide');
  const [indice, setIndice] = useState(0);
  const [risolte, setRisolte] = useState<Set<number>>(new Set());

  function risolta(i: number) {
    if (risolte.has(i)) return;
    const nuove = new Set(risolte).add(i);
    setRisolte(nuove);
    reagisci('gioia', 1800);
    if (nuove.size === attivita.sfide.length) onCompletata();
  }

  return (
    <div className="simmetria">
      {attivita.libera && (
        <div className="gruppo-scelte" role="group" aria-label={S.modo}>
          <button type="button" className="scelta" aria-pressed={modo === 'sfide'} onClick={() => setModo('sfide')}>
            {S.sfide}
          </button>
          <button type="button" className="scelta" aria-pressed={modo === 'libera'} onClick={() => setModo('libera')}>
            {S.libera}
          </button>
        </div>
      )}
      {modo === 'sfide' ? (
        <>
          <div className="gruppo-scelte" role="group" aria-label={S.scegliSfida}>
            {attivita.sfide.map((_, i) => (
              <button key={i} type="button" className="scelta" aria-pressed={indice === i} onClick={() => setIndice(i)}>
                {risolte.has(i) && <Icona nome="check" dimensione={14} />} {fmt(S.sfida, { n: i + 1 })}
              </button>
            ))}
          </div>
          <Sfida
            key={indice}
            sfida={attivita.sfide[indice]}
            lim={lim}
            onRiuscita={() => risolta(indice)}
            onSuccessiva={indice < attivita.sfide.length - 1 ? () => setIndice(indice + 1) : undefined}
          />
        </>
      ) : (
        <Libera />
      )}
    </div>
  );
}

type DatiSfida = AttivitaDi<'simmetria'>['sfide'][number];

function Sfida({ sfida, lim, onRiuscita, onSuccessiva }: { sfida: DatiSfida; lim: boolean; onRiuscita: () => void; onSuccessiva?: () => void }) {
  const g: Griglia = sfida;
  const date = useMemo(() => new Set(sfida.celle.map((c) => chiaveCella(c as Cella))), [sfida]);
  const obiettivo = useMemo(() => figuraCompleta(g, sfida.celle as Cella[]), [sfida]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mie, setMie] = useState<Set<string>>(new Set());
  const [esito, setEsito] = useState<{ mancano: number; troppi: number } | null>(null);
  const colore = sfida.colore ?? COLORI[0];

  function cambia(k: string, valore?: boolean) {
    if (date.has(k)) return;
    setEsito(null);
    setMie((m) => {
      const n = new Set(m);
      const accendi = valore ?? !n.has(k);
      if (accendi) n.add(k);
      else n.delete(k);
      return n;
    });
  }

  function controlla() {
    const figura = new Set([...date, ...mie]);
    const e = confronta(obiettivo, figura);
    setEsito(e);
    if (!e.mancano && !e.troppi) onRiuscita();
    else reagisci('concentrazione', 1500);
  }

  const ok = esito && !esito.mancano && !esito.troppi;
  return (
    <div className="simmetria-sfida">
      <p className="leggibile">
        <strong>{NOMI[sfida.trasformazione].nome}.</strong> {sfida.testo ?? NOMI[sfida.trasformazione].spiega}
      </p>
      <GrigliaSvg
        g={g}
        piene={(k) => (date.has(k) ? colore : mie.has(k) ? colore : null)}
        bloccate={date}
        tratteggio={lim && esito && !ok ? obiettivo : undefined}
        onCella={cambia}
        etichetta={NOMI[sfida.trasformazione].nome}
      />
      <div className="riga" aria-live="polite">
        <button type="button" className="pulsante pulsante-primario" onClick={controlla}>
          {S.controlla}
        </button>
        <button type="button" className="pulsante" onClick={() => { setMie(new Set()); setEsito(null); }}>
          {S.ricomincia}
        </button>
        {lim && (
          <button type="button" className="pulsante" onClick={() => { setMie(new Set([...obiettivo].filter((k) => !date.has(k)))); setEsito(null); }}>
            {T.attivita.soluzione}
          </button>
        )}
        {esito && (
          <span className={ok ? 'chip chip-ok' : 'chip'}>
            {ok ? S.riuscita : [esito.mancano ? fmt(S.mancano, { n: esito.mancano }) : '', esito.troppi ? fmt(S.troppi, { n: esito.troppi }) : ''].filter(Boolean).join(' · ')}
          </span>
        )}
        {ok && onSuccessiva && (
          <button type="button" className="pulsante" onClick={onSuccessiva}>
            {S.successiva} <Icona nome="destra" />
          </button>
        )}
      </div>
    </div>
  );
}

function Libera() {
  const [tr, setTr] = useState<Trasformazione>('assiale-verticale');
  const [colore, setColore] = useState(COLORI[1]);
  const [celle, setCelle] = useState<Map<string, string>>(new Map());
  const g: Griglia = { trasformazione: tr, colonne: tr === 'traslazione' ? 16 : 10, righe: tr === 'traslazione' ? 6 : 10, passo: 4 };
  // ogni cella disegnata genera le sue immagini, più chiare
  const riflesse = new Map<string, string>();
  for (const [k, c] of celle) {
    const [x, y] = k.split(',').map(Number);
    for (const i of immagini(g, [x, y])) if (i[0] < g.colonne && i[1] < g.righe && !celle.has(chiaveCella(i))) riflesse.set(chiaveCella(i), c);
  }
  return (
    <div className="simmetria-libera">
      <p className="leggibile">{S.spiegaLibera}</p>
      <div className="riga">
        <span className="gruppo-scelte" role="group" aria-label={S.scegliTrasformazione}>
          {(Object.keys(NOMI) as Trasformazione[]).map((t) => (
            <button key={t} type="button" className="scelta" aria-pressed={tr === t} onClick={() => { setTr(t); setCelle(new Map()); }}>
              {NOMI[t].nome}
            </button>
          ))}
        </span>
        <span className="gruppo-scelte" role="group" aria-label={S.colore}>
          {COLORI.map((c) => (
            <button key={c} type="button" className="scelta simmetria-colore" aria-pressed={colore === c} onClick={() => setColore(c)} style={{ ['--c' as string]: c }} aria-label={`${S.colore} ${c}`}>
              <span />
            </button>
          ))}
        </span>
        <button type="button" className="pulsante pulsante-piccolo" onClick={() => setCelle(new Map())}>
          {S.ricomincia}
        </button>
      </div>
      <GrigliaSvg
        g={g}
        piene={(k) => celle.get(k) ?? riflesse.get(k) ?? null}
        chiare={riflesse}
        onCella={(k, v) =>
          setCelle((m) => {
            const n = new Map(m);
            const accendi = v ?? !n.has(k);
            if (accendi) n.set(k, colore);
            else n.delete(k);
            return n;
          })
        }
        etichetta={S.libera}
      />
    </div>
  );
}

function GrigliaSvg({
  g,
  piene,
  bloccate,
  chiare,
  tratteggio,
  onCella,
  etichetta,
}: {
  g: Griglia;
  piene: (k: string) => string | null;
  bloccate?: Set<string>;
  chiare?: Map<string, string>;
  tratteggio?: Set<string>;
  onCella: (k: string, valore?: boolean) => void;
  etichetta: string;
}) {
  const [cursore, setCursore] = useState<Cella>([0, 0]);
  const trascina = useRef<boolean | null>(null);
  useEffect(() => {
    const fine = () => (trascina.current = null);
    window.addEventListener('pointerup', fine);
    return () => window.removeEventListener('pointerup', fine);
  }, []);
  const W = g.colonne * L, H = g.righe * L;

  const cellaDa = (e: PointerEvent<SVGSVGElement>): string | null => {
    // coordinate del viewBox, che ha 6 unità di margine per lato
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * (W + 12) - 6;
    const y = ((e.clientY - r.top) / r.height) * (H + 12) - 6;
    const c = Math.floor(x / L);
    const rr = Math.floor(y / L);
    return c >= 0 && rr >= 0 && c < g.colonne && rr < g.righe ? `${c},${rr}` : null;
  };
  const giu = (e: PointerEvent<SVGSVGElement>) => {
    const k = cellaDa(e);
    if (!k || bloccate?.has(k)) return;
    const accendi = !piene(k) || !!chiare?.has(k);
    trascina.current = accendi;
    onCella(k, accendi);
  };
  const muovi = (e: PointerEvent<SVGSVGElement>) => {
    if (trascina.current === null) return;
    const k = cellaDa(e);
    if (k && !bloccate?.has(k)) onCella(k, trascina.current);
  };
  const tasto = (e: KeyboardEvent<SVGSVGElement>) => {
    const [c, r] = cursore;
    const mosse: Record<string, Cella> = { ArrowLeft: [c - 1, r], ArrowRight: [c + 1, r], ArrowUp: [c, r - 1], ArrowDown: [c, r + 1] };
    if (mosse[e.key]) {
      e.preventDefault();
      const [x, y] = mosse[e.key];
      setCursore([Math.max(0, Math.min(g.colonne - 1, x)), Math.max(0, Math.min(g.righe - 1, y))]);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onCella(chiaveCella(cursore));
    }
  };

  const celle = [];
  for (let r = 0; r < g.righe; r++)
    for (let c = 0; c < g.colonne; c++) {
      const k = `${c},${r}`;
      const f = piene(k);
      celle.push(
        <rect
          key={k}
          x={c * L + 1}
          y={r * L + 1}
          width={L - 2}
          height={L - 2}
          rx="3"
          fill={f ?? 'transparent'}
          opacity={f && chiare?.has(k) ? 0.45 : 1}
          stroke={bloccate?.has(k) ? '#2b1a10' : 'none'}
          strokeWidth="1.5"
        />,
      );
      if (tratteggio?.has(k) && !f) celle.push(<rect key={`t${k}`} x={c * L + 6} y={r * L + 6} width={L - 12} height={L - 12} fill="none" stroke="#c8643b" strokeDasharray="3 3" />);
    }

  return (
    <div className="simmetria-griglia">
      <svg
        viewBox={`-6 -6 ${W + 12} ${H + 12}`}
        role="application"
        aria-label={`${etichetta}. ${S.tastiera}`}
        tabIndex={0}
        onPointerDown={giu}
        onPointerMove={muovi}
        onKeyDown={tasto}
        style={{ touchAction: 'none', maxWidth: `${Math.max(320, W)}px` }}
      >
        <rect x={-6} y={-6} width={W + 12} height={H + 12} fill="#fffdf8" rx="8" />
        <g stroke={MATITA_2H.colore} strokeWidth={MATITA_2H.spessore}>
          {Array.from({ length: g.colonne + 1 }, (_, i) => <line key={`v${i}`} x1={i * L} y1={0} x2={i * L} y2={H} />)}
          {Array.from({ length: g.righe + 1 }, (_, i) => <line key={`o${i}`} x1={0} y1={i * L} x2={W} y2={i * L} />)}
        </g>
        {celle}
        <Assi g={g} W={W} H={H} />
        <rect className="simmetria-cursore" x={cursore[0] * L} y={cursore[1] * L} width={L} height={L} fill="none" stroke="#2b1a10" strokeWidth="2.5" rx="4" />
      </svg>
      <p className="tenue piccolo">{S.tastiera}</p>
    </div>
  );
}

function Assi({ g, W, H }: { g: Griglia; W: number; H: number }) {
  const asse = { stroke: '#c8643b', strokeWidth: 2.5, strokeDasharray: '10 5 2 5' };
  switch (g.trasformazione) {
    case 'assiale-verticale':
      return <line x1={W / 2} y1={-6} x2={W / 2} y2={H + 6} {...asse} />;
    case 'assiale-orizzontale':
      return <line x1={-6} y1={H / 2} x2={W + 6} y2={H / 2} {...asse} />;
    case 'centrale':
    case 'rotazione':
      return (
        <g>
          <circle cx={W / 2} cy={H / 2} r="6" fill="#c8643b" />
          {g.trasformazione === 'rotazione' && <circle cx={W / 2} cy={H / 2} r="16" fill="none" stroke="#c8643b" strokeWidth="1.5" strokeDasharray="4 3" />}
        </g>
      );
    case 'traslazione': {
      const p = (g.passo ?? Math.max(1, Math.floor(g.colonne / 3))) * L;
      const linee = [];
      for (let x = p; x < W; x += p) linee.push(<line key={x} x1={x} y1={-6} x2={x} y2={H + 6} stroke="#c8643b" strokeWidth="1.5" strokeDasharray="6 4" />);
      return <g>{linee}</g>;
    }
  }
}
