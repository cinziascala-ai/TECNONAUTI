// Esperimento "La centrale": dalla fonte di energia alle case, per cinque tipi di centrale.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { ZoomPan } from '../../componenti/ZoomPan';
import type { PropsAttivita } from '../registro';
import {
  COMBUSTIBILI,
  ORE,
  ROTORI,
  RENDIMENTO_POMPAGGIO,
  caseAlimentate,
  energiaGiorno,
  eolica,
  fotovoltaico,
  idro,
  rifiuti,
  termo,
  type Combustibile,
  type Orientamento,
  type Stagione,
  type TipoCentrale,
} from './fisica';

const C = T.attivita.centrale;
const num = (v: number, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('it-IT');

/** Catena delle trasformazioni: ogni anello è una macchina; lo spessore delle frecce cresce con la potenza. */
function Catena({ anelli, intensita, perdite }: { anelli: { icona: string; nome: string }[]; intensita: number; perdite?: string }) {
  const w = 600, passo = w / anelli.length;
  const spessore = 2 + 10 * Math.min(1, intensita);
  return (
    <svg viewBox={`0 0 ${w} 150`} className="foglio-centrale" role="img" aria-label={anelli.map((a) => a.nome).join(' → ')}>
      <rect width={w} height="150" fill="#fffdf8" />
      {anelli.slice(0, -1).map((_, i) => (
        <line key={i} x1={passo * i + passo / 2 + 34} y1="62" x2={passo * (i + 1) + passo / 2 - 34} y2="62" stroke="#c98d1e" strokeWidth={spessore} strokeLinecap="round" strokeDasharray="10 8" className={intensita > 0 ? 'flusso' : ''} />
      ))}
      {anelli.map((a, i) => (
        <g key={a.nome} transform={`translate(${passo * i + passo / 2} 62)`}>
          <circle r="32" fill="#f4efe6" stroke="#5a4a36" strokeWidth="2" />
          <text y="11" textAnchor="middle" fontSize="30">{a.icona}</text>
          <text y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3b2f2a">{a.nome}</text>
        </g>
      ))}
      {perdite && <text x={w / 2} y="146" textAnchor="middle" fontSize="11" fill="#a8432f">{perdite}</text>}
    </svg>
  );
}

function Uscita({ righe }: { righe: string[] }) {
  return (
    <ul className="centrale-uscita senza-punti">
      {righe.map((r) => <li key={r}>{r}</li>)}
    </ul>
  );
}

function Cursore({ etichetta, v, min, max, passo, onCambia }: { etichetta: string; v: number; min: number; max: number; passo: number; onCambia: (v: number) => void }) {
  return (
    <label className="campo campo-riga piccolo">
      {etichetta}
      <input type="range" min={min} max={max} step={passo} value={v} onChange={(e) => onCambia(Number(e.target.value))} />
    </label>
  );
}

function Idro({ onRiuscita }: { onRiuscita: () => void }) {
  const [Q, setQ] = useState(10), [H, setH] = useState(200), [pompa, setPompa] = useState(false);
  const P = idro(Q, H);
  useEffect(() => { if (P >= 100) onRiuscita(); }, [P >= 100]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="riga">
        <Cursore etichetta={fmt(C.portata, { q: Q })} v={Q} min={1} max={50} passo={1} onCambia={setQ} />
        <Cursore etichetta={fmt(C.salto, { h: H })} v={H} min={10} max={1200} passo={10} onCambia={setH} />
        <label className="campo-riga piccolo"><input type="checkbox" checked={pompa} onChange={(e) => setPompa(e.target.checked)} /> {C.pompaggio}</label>
      </div>
      <ZoomPan>
        <Catena intensita={P / 300} anelli={pompa ? [{ icona: '🔌', nome: C.anelli.rete }, { icona: '⚙️', nome: C.anelli.pompa }, { icona: '🏞️', nome: C.anelli.lagoAlto }] : [{ icona: '🏞️', nome: C.anelli.lagoAlto }, { icona: '🚇', nome: C.anelli.condotta }, { icona: '🌀', nome: C.anelli.turbina }, { icona: '🔋', nome: C.anelli.alternatore }, { icona: '🏘️', nome: C.anelli.case }]} perdite={pompa ? fmt(C.pompaggioSpiega, { r: Math.round(RENDIMENTO_POMPAGGIO * 100) }) : undefined} />
      </ZoomPan>
      <Uscita righe={[fmt(C.potenza, { p: num(P) }), fmt(C.case, { n: caseAlimentate(P, ORE.idroelettrica).toLocaleString('it-IT') }), C.formulaIdro]} />
    </>
  );
}

function Eolica({ onRiuscita }: { onRiuscita: () => void }) {
  const [v, setV] = useState(6), [D, setD] = useState(80), [n, setN] = useState(1);
  const p1 = eolica(v, D), P = p1 * n;
  const ok = v === 8 && P >= 10;
  useEffect(() => { if (ok) onRiuscita(); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  const stato = v < 3 ? C.ventoPoco : v > 25 ? C.ventoTroppo : p1 >= (ROTORI.find((r) => r.diametro === D)?.nominale ?? 0) ? C.ventoNominale : '';
  return (
    <>
      <div className="riga">
        <Cursore etichetta={fmt(C.vento, { v })} v={v} min={0} max={30} passo={1} onCambia={setV} />
        <label className="campo campo-riga piccolo">{C.rotore}
          <select value={D} onChange={(e) => setD(Number(e.target.value))}>{ROTORI.map((r) => <option key={r.diametro} value={r.diametro}>{fmt(C.diametro, { d: r.diametro, p: num(r.nominale) })}</option>)}</select>
        </label>
        <Cursore etichetta={fmt(C.numeroPale, { n })} v={n} min={1} max={20} passo={1} onCambia={setN} />
      </div>
      <ZoomPan>
        <Catena intensita={P / 30} anelli={[{ icona: '🌬️', nome: C.anelli.vento }, { icona: '🌀', nome: C.anelli.rotore }, { icona: '⚙️', nome: C.anelli.moltiplicatore }, { icona: '🔋', nome: C.anelli.generatore }, { icona: '🏘️', nome: C.anelli.case }]} perdite={stato || undefined} />
      </ZoomPan>
      <Uscita righe={[fmt(C.potenzaPala, { p: num(p1, 2) }), fmt(C.potenza, { p: num(P) }), fmt(C.case, { n: caseAlimentate(P, ORE.eolica).toLocaleString('it-IT') }), C.formulaEolica]} />
    </>
  );
}

function Solare({ onRiuscita }: { onRiuscita: () => void }) {
  const [n, setN] = useState(4), [ora, setOra] = useState(12), [st, setSt] = useState<Stagione>('estate'), [or, setOr] = useState<Orientamento>('sud');
  const P = fotovoltaico(n, ora, st, or), E = energiaGiorno(n, st, or);
  const ok = st === 'inverno' && or === 'sud' && E >= 8;
  useEffect(() => { if (ok) onRiuscita(); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="riga">
        <Cursore etichetta={fmt(C.pannelli, { n })} v={n} min={1} max={20} passo={1} onCambia={setN} />
        <Cursore etichetta={fmt(C.ora, { h: ora })} v={ora} min={0} max={23} passo={1} onCambia={setOra} />
        <span className="gruppo-scelte" role="group" aria-label={C.stagione}>
          {(['estate', 'inverno'] as Stagione[]).map((s) => <button key={s} type="button" className="scelta" aria-pressed={st === s} onClick={() => setSt(s)}>{C.stagioni[s]}</button>)}
        </span>
        <label className="campo campo-riga piccolo">{C.orientamento}
          <select value={or} onChange={(e) => setOr(e.target.value as Orientamento)}>{(['sud', 'est', 'ovest', 'nord'] as Orientamento[]).map((o) => <option key={o} value={o}>{C.orientamenti[o]}</option>)}</select>
        </label>
      </div>
      <ZoomPan>
        <Catena intensita={P / 6} anelli={[{ icona: P > 0 ? '☀️' : '🌙', nome: C.anelli.sole }, { icona: '🟦', nome: C.anelli.pannelli }, { icona: '🔄', nome: C.anelli.inverter }, { icona: '🏠', nome: C.anelli.casa }]} />
      </ZoomPan>
      <Uscita righe={[fmt(C.potenzaKw, { p: num(P, 2) }), fmt(C.energiaGiorno, { e: num(E) }), fmt(C.casaGiorno, { g: num(E / 7.4) }), C.spiegaSolare]} />
    </>
  );
}

function Termo({ onRiuscita }: { onRiuscita: () => void }) {
  const [P, setP] = useState(200), [c, setC] = useState<Combustibile>('carbone');
  const r = termo(P, c);
  const ok = P >= 500 && c === 'cicloCombinato';
  useEffect(() => { if (ok) onRiuscita(); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="riga">
        <Cursore etichetta={fmt(C.potenzaRichiesta, { p: P })} v={P} min={50} max={800} passo={50} onCambia={setP} />
        <label className="campo campo-riga piccolo">{C.combustibile}
          <select value={c} onChange={(e) => setC(e.target.value as Combustibile)}>{(Object.keys(COMBUSTIBILI) as Combustibile[]).map((x) => <option key={x} value={x}>{C.combustibili[x]}</option>)}</select>
        </label>
      </div>
      <ZoomPan>
        <Catena intensita={P / 800} anelli={[{ icona: c === 'carbone' ? '⚫' : c === 'olio' ? '🛢️' : '🔥', nome: C.anelli.combustibile }, { icona: '♨️', nome: C.anelli.caldaia }, { icona: '🌀', nome: C.anelli.turbina }, { icona: '🔋', nome: C.anelli.alternatore }, { icona: '⚡', nome: C.anelli.trasformatore }, { icona: '🏘️', nome: C.anelli.case }]} perdite={fmt(C.perdite, { p: num(r.perso, 0), r: Math.round(COMBUSTIBILI[c].rendimento * 100) })} />
      </ZoomPan>
      <Uscita righe={[fmt(C.consumoOra, { t: num(r.combustibile) }), fmt(C.co2Ora, { t: num(r.co2, 0) }), fmt(C.case, { n: caseAlimentate(P, ORE.termoelettrica).toLocaleString('it-IT') })]} />
    </>
  );
}

function Rifiuti({ onRiuscita }: { onRiuscita: () => void }) {
  const [d, setD] = useState(40), [tele, setTele] = useState(false);
  const r = rifiuti(d / 100, tele);
  const ok = d >= 65 && tele;
  useEffect(() => { if (ok) onRiuscita(); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="riga">
        <Cursore etichetta={fmt(C.differenziata, { d })} v={d} min={0} max={90} passo={5} onCambia={setD} />
        <label className="campo-riga piccolo"><input type="checkbox" checked={tele} onChange={(e) => setTele(e.target.checked)} /> {C.teleriscaldamento}</label>
      </div>
      <ZoomPan>
        <Catena intensita={r.tonnellate / 120000} anelli={[{ icona: '🗑️', nome: C.anelli.rifiuti }, { icona: '🔥', nome: C.anelli.forno }, { icona: '♨️', nome: C.anelli.caldaia }, { icona: '🌀', nome: C.anelli.turbina }, { icona: tele ? '🏘️' : '🔌', nome: tele ? C.anelli.casaCalda : C.anelli.rete }]} perdite={C.fumi} />
      </ZoomPan>
      <Uscita righe={[fmt(C.tonnellate, { t: Math.round(r.tonnellate).toLocaleString('it-IT') }), fmt(C.caseElettriche, { n: r.caseElettricita.toLocaleString('it-IT') }), ...(tele ? [fmt(C.caseRiscaldate, { n: r.caseRiscaldate.toLocaleString('it-IT') })] : []), fmt(C.ceneri, { t: Math.round(r.ceneri).toLocaleString('it-IT') }), C.spiegaRifiuti]} />
    </>
  );
}

export default function Centrale({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'centrale'>>) {
  const [riuscita, setRiuscita] = useState(false);
  const fatto = useRef(false);
  const ok = () => {
    setRiuscita(true);
    if (!fatto.current) {
      fatto.current = true;
      onCompletata();
    }
  };
  const tipo: TipoCentrale = attivita.centrale;
  return (
    <div className="centrale">
      <p className="sfida-testo"><strong>{C.sfide[tipo]}</strong></p>
      {tipo === 'idroelettrica' && <Idro onRiuscita={ok} />}
      {tipo === 'eolica' && <Eolica onRiuscita={ok} />}
      {tipo === 'solare' && <Solare onRiuscita={ok} />}
      {tipo === 'termoelettrica' && <Termo onRiuscita={ok} />}
      {tipo === 'rifiuti' && <Rifiuti onRiuscita={ok} />}
      <p className={`esito ${riuscita ? 'esito-ok' : ''}`} role="status" aria-live="polite">{riuscita ? C.riuscita : ''}</p>
    </div>
  );
}
