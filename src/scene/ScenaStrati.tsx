// Scena a livelli con parallasse ed effetti d'ambiente.
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import type { IdStile } from '../stile/stile';
import { useImpostazioni } from '../stato/impostazioni';
import { avviaEffetto } from './effetti';
import { LivelloFondo, LivelloMedio, LivelloPrimoPiano, ORIGINE_SCINTILLE } from './MuranoStrati';

const PROFONDITA = [0.25, 0.6, 1.2];

function movimentoRidotto(): boolean {
  return useImpostazioni.getState().animazioniRidotte || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Sposta i livelli seguendo il mouse (o il dito), con un movimento morbido. */
function useParallasse(contenitore: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = contenitore.current;
    if (!el || movimentoRidotto()) return;
    const livelli = Array.from(el.querySelectorAll<HTMLElement>('[data-livello]'));
    let mx = 0, my = 0, x = 0, y = 0, raf = 0;
    const muovi = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const esci = () => {
      mx = 0;
      my = 0;
    };
    const passo = () => {
      x += (mx - x) * 0.06;
      y += (my - y) * 0.06;
      livelli.forEach((l) => {
        const k = PROFONDITA[Number(l.dataset.livello)] ?? 0.5;
        l.style.transform = `translate3d(${-x * 10 * k}px, ${-y * 6 * k}px, 0) scale(1.05)`;
      });
      raf = requestAnimationFrame(passo);
    };
    el.addEventListener('pointermove', muovi);
    el.addEventListener('pointerleave', esci);
    raf = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', muovi);
      el.removeEventListener('pointerleave', esci);
    };
  }, [contenitore]);
}

export function ScenaMurano({ stile, children, alt }: { stile: IdStile; children?: ReactNode; alt: string }) {
  const id = useId().replace(/:/g, '');
  const ref = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  useParallasse(ref);
  useEffect(() => {
    if (!tela.current || movimentoRidotto()) return;
    return avviaEffetto(tela.current, { tipo: 'scintille', origine: ORIGINE_SCINTILLE, intensita: stile === 'B' ? 1 : 0.7 });
  }, [stile]);
  return (
    <div className="scena scena-strati" ref={ref} role="img" aria-label={alt}>
      <div className="scena-livello" data-livello="0">
        <LivelloFondo stile={stile} id={`${id}f`} />
      </div>
      <div className="scena-livello" data-livello="1">
        <LivelloMedio stile={stile} id={`${id}m`} />
      </div>
      <canvas ref={tela} className="scena-effetti" aria-hidden="true" />
      <div className="scena-contenuto">{children}</div>
      <div className="scena-livello scena-primo-piano" data-livello="2">
        <LivelloPrimoPiano stile={stile} id={`${id}p`} />
      </div>
    </div>
  );
}
