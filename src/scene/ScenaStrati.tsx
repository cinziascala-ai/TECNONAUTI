// Scena della tappa a livelli, con parallasse ed effetti d'ambiente.
// Ordine di scelta delle immagini:
//  1. sfondo-fondo.png + sfondo-medio.png (+ sfondo-primo-piano.png) nella cartella immagini della tappa
//  2. sfondo.png (un livello solo)
//  3. le scene dipinte in SVG dall'app (una per tipo di luogo)
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { Tappa } from '../contenuti/schemi';
import { immagineTappa, type SorgenteImmagine } from '../contenuti/media';
import { stileAttivo } from '../stile/stile';
import { useImpostazioni } from '../stato/impostazioni';
import { INTENSITA, movimentoRidotto, useQualita } from '../stato/qualita';
import { useLim } from '../stato/usi';
import { avviaEffetto, type OpzioniEffetto } from './effetti';
import { LivelloFondo, LivelloMedio, LivelloPrimoPiano, ORIGINE_SCINTILLE } from './MuranoStrati';
import { SCENE_DIPINTE } from './AltreScene';

const PROFONDITA = [0.25, 0.6, 1.2];

const EFFETTI: Record<string, Omit<OpzioniEffetto, 'intensita'>> = {
  vetro: { tipo: 'scintille', origini: [ORIGINE_SCINTILLE] },
  compasso: { tipo: 'pulviscolo', origini: [], mare: { x1: 0.56, x2: 0.98, y1: 0.54, y2: 0.68 } },
  cubo: { tipo: 'raggi', origini: [] },
  fulmine: { tipo: 'lumi', origini: [{ x: 300 / 1600, y: 385 / 900 }, { x: 820 / 1600, y: 385 / 900 }, { x: 448 / 1600, y: 290 / 900 }] },
};

type Modo = 'mouse' | 'sensore' | 'auto' | 'spento';
let permessoSensore = false;

/** Sposta i livelli con il mouse, con l'inclinazione del dispositivo o, in mancanza, con un leggero movimento automatico. */
function useParallasse(contenitore: RefObject<HTMLDivElement | null>, attiva: boolean) {
  const [chiediPermesso, setChiediPermesso] = useState(false);
  const [prova, setProva] = useState(0);
  useEffect(() => {
    const el = contenitore.current;
    if (!el || !attiva || movimentoRidotto()) return;
    const livelli = Array.from(el.querySelectorAll<HTMLElement>('[data-livello]'));
    let mx = 0, my = 0, x = 0, y = 0, raf = 0, t = 0;
    const puntatoreFine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    type DOE = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    const DO = (window as unknown as { DeviceOrientationEvent?: DOE }).DeviceOrientationEvent;
    let modo: Modo = puntatoreFine ? 'mouse' : DO ? 'sensore' : 'auto';
    if (modo === 'sensore' && typeof DO?.requestPermission === 'function' && !permessoSensore) {
      modo = 'auto';
      setChiediPermesso(true);
    }
    const muovi = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const esci = () => {
      mx = 0;
      my = 0;
    };
    let datiSensore = false;
    const inclina = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      datiSensore = true;
      mx = Math.max(-1, Math.min(1, e.gamma / 25));
      my = Math.max(-1, Math.min(1, (e.beta - 40) / 25));
    };
    const controllo = window.setTimeout(() => {
      if (modo === 'sensore' && !datiSensore) modo = 'auto';
    }, 1500);
    if (modo === 'mouse') {
      el.addEventListener('pointermove', muovi);
      el.addEventListener('pointerleave', esci);
    }
    if (modo === 'sensore') window.addEventListener('deviceorientation', inclina);
    const passo = () => {
      t += 0.008;
      if (modo === 'auto') {
        mx = Math.sin(t) * 0.5;
        my = Math.sin(t * 0.7) * 0.25;
      }
      x += (mx - x) * 0.06;
      y += (my - y) * 0.06;
      livelli.forEach((l) => {
        const k = PROFONDITA[Number(l.dataset.livello)] ?? 0.5;
        l.style.transform = `translate3d(${-x * 10 * k}px, ${-y * 6 * k}px, 0) scale(1.05)`;
      });
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(controllo);
      el.removeEventListener('pointermove', muovi);
      el.removeEventListener('pointerleave', esci);
      window.removeEventListener('deviceorientation', inclina);
      livelli.forEach((l) => (l.style.transform = ''));
    };
  }, [contenitore, attiva, prova]);

  const richiedi = async () => {
    const DO = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
    try {
      permessoSensore = (await DO?.requestPermission?.()) === 'granted';
    } catch {
      permessoSensore = false;
    }
    setChiediPermesso(false);
    setProva((n) => n + 1);
  };
  return { chiediPermesso, richiedi };
}

function Immagine({ s, alt }: { s: SorgenteImmagine; alt: string }) {
  return <img src={s.src} srcSet={s.srcSet} sizes="(max-width: 900px) 100vw, 1400px" alt={alt} className="scena-immagine" decoding="async" />;
}

export function ScenaStrati({ tappa, chiaveTappa, children, alt }: { tappa: Tappa; chiaveTappa: string; children?: ReactNode; alt: string }) {
  const id = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const parallasse = useImpostazioni((s) => s.parallasse);
  const ridotte = useImpostazioni((s) => s.animazioniRidotte);
  const qualita = useQualita();
  const lim = useLim();
  const simbolo = tappa.timbro.simbolo;

  const fondo = immagineTappa(chiaveTappa, 'sfondo-fondo.png');
  const medio = immagineTappa(chiaveTappa, 'sfondo-medio.png');
  const primo = immagineTappa(chiaveTappa, 'sfondo-primo-piano.png');
  const unico = immagineTappa(chiaveTappa, 'sfondo.png');
  let livelli: ReactNode[];
  if (fondo && medio) livelli = [<Immagine key="f" s={fondo} alt="" />, <Immagine key="m" s={medio} alt="" />, primo ? <Immagine key="p" s={primo} alt="" /> : null];
  else if (unico) livelli = [<Immagine key="u" s={unico} alt="" />, null, null];
  else if (simbolo === 'vetro')
    livelli = [<LivelloFondo key="f" stile={stileAttivo} id={`${id}f`} />, <LivelloMedio key="m" stile={stileAttivo} id={`${id}m`} />, <LivelloPrimoPiano key="p" stile={stileAttivo} id={`${id}p`} />];
  else {
    const scena = SCENE_DIPINTE[simbolo] ?? SCENE_DIPINTE.generico;
    livelli = scena.livelli.map((L, i) => (L ? <L key={i} id={`${id}${i}`} /> : null));
  }
  const piuLivelli = livelli.filter(Boolean).length > 1;
  const { chiediPermesso, richiedi } = useParallasse(ref, parallasse && piuLivelli);

  useEffect(() => {
    if (!tela.current || movimentoRidotto()) return;
    const e = EFFETTI[simbolo] ?? { tipo: 'pulviscolo' as const, origini: [] };
    return avviaEffetto(tela.current, { ...e, intensita: Math.min(1, INTENSITA[qualita] * (lim ? 1.2 : 1)) });
  }, [simbolo, qualita, lim, ridotte]);

  return (
    <div className="scena scena-strati" ref={ref} role="img" aria-label={alt}>
      {livelli[0] && (
        <div className="scena-livello" data-livello="0">
          {livelli[0]}
        </div>
      )}
      {livelli[1] && (
        <div className="scena-livello" data-livello="1">
          {livelli[1]}
        </div>
      )}
      <canvas ref={tela} className="scena-effetti" aria-hidden="true" />
      <div className="scena-contenuto">{children}</div>
      {livelli[2] && (
        <div className="scena-livello scena-primo-piano" data-livello="2">
          {livelli[2]}
        </div>
      )}
      {chiediPermesso && (
        <button type="button" className="pulsante pulsante-piccolo scena-permesso" onClick={richiedi}>
          📱 Effetto profondità
        </button>
      )}
    </div>
  );
}
