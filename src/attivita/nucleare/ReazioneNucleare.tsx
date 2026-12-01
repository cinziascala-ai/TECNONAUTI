// Esperimenti "Il reattore" (fissione e reazione a catena) e "La macchina del Sole" (fusione in un plasma confinato).
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import type { PropsAttivita } from '../registro';
import {
  BARRE,
  H,
  MEV_FISSIONE,
  MEV_FUSIONE,
  W,
  creaFissione,
  creaFusione,
  passoFissione,
  passoFusione,
  spara,
  type ParametriFissione,
  type ParametriFusione,
  type StatoFissione,
  type StatoFusione,
} from './simulazioni';

const N = T.attivita.nucleare;
const num = (v: number) => Math.round(v).toLocaleString('it-IT');

/** Tela con la giusta risoluzione per gli schermi ad alta densità. */
function usaTela(disegna: (g: CanvasRenderingContext2D) => void, passo: (dt: number) => void, attiva: boolean) {
  const tela = useRef<HTMLCanvasElement>(null);
  const funzioni = useRef({ disegna, passo });
  funzioni.current = { disegna, passo };
  useEffect(() => {
    const c = tela.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * dpr;
    c.height = H * dpr;
    const g = c.getContext('2d');
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // circa 30 fotogrammi al secondo; se il browser rallenta i timer, si recupera il tempo con tanti passi piccoli (al massimo un secondo)
    let ultimo = performance.now();
    const giro = () => {
      const ora = performance.now();
      let resto = Math.min(1, (ora - ultimo) / 1000);
      ultimo = ora;
      if (attiva)
        while (resto > 1e-4) {
          const dt = Math.min(1 / 30, resto);
          funzioni.current.passo(dt);
          resto -= dt;
        }
      funzioni.current.disegna(g);
    };
    giro();
    const id = window.setInterval(giro, 33);
    return () => window.clearInterval(id);
  }, [attiva]);
  return tela;
}

/** Aggiorna i numeri sotto la simulazione qualche volta al secondo, non a ogni fotogramma. */
function useBattito(ms = 250) {
  const [, setN] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setN((n) => n + 1), ms);
    return () => window.clearInterval(t);
  }, [ms]);
}

function cerchio(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, stroke?: string) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.2;
    g.stroke();
  }
}

function Fissione({ onCompletata }: { onCompletata: () => void }) {
  const [p, setP] = useState<ParametriFissione>({ arricchimento: 0.8, moderatore: true, barre: 0 });
  const [pausa, setPausa] = useState(false);
  const stato = useRef<StatoFissione>(creaFissione(Math.random, p.arricchimento));
  const fatto = useRef(false);
  useBattito();

  const tela = usaTela(
    (g) => {
      const s = stato.current;
      g.fillStyle = p.moderatore ? '#dcebf3' : '#f4efe6';
      g.fillRect(0, 0, W, H);
      for (const b of BARRE) {
        g.fillStyle = '#4a4d52';
        g.fillRect(b.x, 0, b.w, p.barre * H);
      }
      for (const k of s.nuclei) if (!k.spezzato) cerchio(g, k.x, k.y, 10, k.tipo === 'U235' ? '#e09a3e' : '#9aa6b2', '#3b2f2a');
      for (const f of s.frammenti) cerchio(g, f.x, f.y, 6, `rgba(201,107,46,${Math.min(1, f.vita + 0.2)})`);
      for (const l of s.lampi) cerchio(g, l.x, l.y, 10 + (0.35 - l.vita) * 80, `rgba(255,214,90,${l.vita * 2})`);
      for (const n of s.neutroni) cerchio(g, n.x, n.y, 3.2, n.lento ? '#2f6db3' : '#d0412f');
    },
    (dt) => {
      passoFissione(stato.current, p, dt, Math.random);
      if (!fatto.current && stato.current.fissioni >= 12) {
        fatto.current = true;
        onCompletata();
      }
    },
    !pausa,
  );

  const s = stato.current;
  const messaggio = s.neutroni.length > 70 ? N.cresce : s.neutroni.length > 0 ? N.inCorso : s.fissioni > 0 ? N.ferma : N.pronto;
  const ricarica = (a = p.arricchimento) => { stato.current = creaFissione(Math.random, a); };
  return (
    <div className="nucleare">
      <div className="riga">
        <label className="campo campo-riga piccolo">
          {fmt(N.arricchimento, { p: Math.round(p.arricchimento * 100) })}
          <input type="range" min={10} max={100} step={5} value={p.arricchimento * 100} onChange={(e) => { const a = Number(e.target.value) / 100; setP({ ...p, arricchimento: a }); ricarica(a); }} />
        </label>
        <label className="campo campo-riga piccolo">
          {fmt(N.barre, { p: Math.round(p.barre * 100) })}
          <input type="range" min={0} max={100} step={5} value={p.barre * 100} onChange={(e) => setP({ ...p, barre: Number(e.target.value) / 100 })} />
        </label>
        <label className="campo-riga piccolo">
          <input type="checkbox" checked={p.moderatore} onChange={(e) => setP({ ...p, moderatore: e.target.checked })} /> {N.moderatore}
        </label>
      </div>
      <div className="riga">
        <button type="button" className="pulsante pulsante-primario" onClick={() => { spara(stato.current, Math.random); setPausa(false); }}>
          {N.spara}
        </button>
        <button type="button" className="pulsante" onClick={() => setPausa(!pausa)}>{pausa ? N.riprendi : N.pausa}</button>
        <button type="button" className="pulsante" onClick={() => ricarica()}>{N.ricarica}</button>
      </div>
      <canvas ref={tela} className="tela-nucleare" role="img" aria-label={N.descrizioneFissione} />
      <p className="legenda-nucleare piccolo">
        <span><i style={{ background: '#e09a3e' }} /> {N.u235}</span>
        <span><i style={{ background: '#9aa6b2' }} /> {N.u238}</span>
        <span><i style={{ background: '#d0412f' }} /> {N.veloce}</span>
        <span><i style={{ background: '#2f6db3' }} /> {N.lento}</span>
        <span><i style={{ background: '#4a4d52' }} /> {N.barreLegenda}</span>
      </p>
      <div className="leggibile" aria-live="polite">
        <p><strong>{messaggio}</strong></p>
        <p>{fmt(N.contiFissione, { f: s.fissioni, e: num(s.fissioni * MEV_FISSIONE), n: s.neutroni.length, b: s.assorbitiBarre, u: s.catturatiU238, p: s.persi })}</p>
      </div>
    </div>
  );
}

function Fusione({ onCompletata }: { onCompletata: () => void }) {
  const [p, setP] = useState<ParametriFusione>({ riscaldamento: 20, confinamento: true });
  const [pausa, setPausa] = useState(false);
  const stato = useRef<StatoFusione>(creaFusione(Math.random));
  const fatto = useRef(false);
  useBattito();

  const tela = usaTela(
    (g) => {
      const s = stato.current;
      g.fillStyle = '#141a2e';
      g.fillRect(0, 0, W, H);
      // bagliore del plasma: più è caldo, più è luminoso
      const t = Math.min(1, s.temperatura / 150);
      const grad = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 170);
      grad.addColorStop(0, `rgba(${180 + 75 * t},${90 + 120 * t},${200 - 60 * t},${0.15 + 0.45 * t})`);
      grad.addColorStop(1, 'rgba(20,26,46,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      if (p.confinamento) {
        g.strokeStyle = 'rgba(167,139,250,0.55)';
        g.setLineDash([6, 5]);
        g.lineWidth = 1.5;
        for (const k of [1, 1.08]) {
          g.beginPath();
          g.ellipse(W / 2, H / 2, 150 * k, 120 * k, 0, 0, Math.PI * 2);
          g.stroke();
        }
        g.setLineDash([]);
      } else {
        g.strokeStyle = '#d0412f';
        g.lineWidth = 4;
        g.strokeRect(2, 2, W - 4, H - 4);
      }
      for (const l of s.lampi) cerchio(g, l.x, l.y, 8 + (0.4 - l.vita) * 90, `rgba(255,240,170,${l.vita * 2})`);
      for (const q of s.particelle) {
        if (q.tipo === 'D') cerchio(g, q.x, q.y, 5, '#5b9bc0', '#fff');
        else if (q.tipo === 'T') cerchio(g, q.x, q.y, 6, '#5f9f58', '#fff');
        else if (q.tipo === 'He') cerchio(g, q.x, q.y, 7, '#e9c25a', '#fff');
        else cerchio(g, q.x, q.y, 3, '#d8d2c4');
      }
    },
    (dt) => {
      passoFusione(stato.current, p, dt, Math.random);
      if (!fatto.current && stato.current.fusioni >= 5) {
        fatto.current = true;
        onCompletata();
      }
    },
    !pausa,
  );

  const s = stato.current;
  const messaggio = !p.confinamento ? N.senzaCampo : s.temperatura < 45 ? N.freddo : s.temperatura < 90 ? N.tiepido : N.caldo;
  return (
    <div className="nucleare">
      <div className="riga">
        <label className="campo campo-riga piccolo">
          {fmt(N.riscaldamento, { t: p.riscaldamento })}
          <input type="range" min={5} max={200} step={5} value={p.riscaldamento} onChange={(e) => setP({ ...p, riscaldamento: Number(e.target.value) })} />
        </label>
        <label className="campo-riga piccolo">
          <input type="checkbox" checked={p.confinamento} onChange={(e) => setP({ ...p, confinamento: e.target.checked })} /> {N.confinamento}
        </label>
        <button type="button" className="pulsante" onClick={() => setPausa(!pausa)}>{pausa ? N.riprendi : N.pausa}</button>
        <button type="button" className="pulsante" onClick={() => { stato.current = creaFusione(Math.random, stato.current.temperatura); }}>{N.ricomincia}</button>
      </div>
      <canvas ref={tela} className="tela-nucleare" role="img" aria-label={N.descrizioneFusione} />
      <p className="legenda-nucleare piccolo">
        <span><i style={{ background: '#5b9bc0' }} /> {N.deuterio}</span>
        <span><i style={{ background: '#5f9f58' }} /> {N.trizio}</span>
        <span><i style={{ background: '#e9c25a' }} /> {N.elio}</span>
        <span><i style={{ background: '#d8d2c4' }} /> {N.neutrone}</span>
      </p>
      <div className="leggibile" aria-live="polite">
        <p><strong>{messaggio}</strong></p>
        <p>{fmt(N.contiFusione, { t: Math.round(s.temperatura), f: s.fusioni, e: num(s.fusioni * MEV_FUSIONE) })}</p>
      </div>
    </div>
  );
}

export default function ReazioneNucleare({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'reazione-nucleare'>>) {
  return attivita.reazione === 'fissione' ? <Fissione onCompletata={onCompletata} /> : <Fusione onCompletata={onCompletata} />;
}
