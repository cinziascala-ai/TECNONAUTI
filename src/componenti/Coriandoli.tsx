// Pioggia di coriandoli (canvas), leggera e breve.
import { useEffect, useRef } from 'react';
import { INTENSITA, livelloQualita, movimentoRidotto } from '../stato/qualita';

const COLORI = ['#e88a52', '#e3b24f', '#5f7f58', '#3f6690', '#b56a6a', '#fff3cf'];

export function Coriandoli({ durata = 3200 }: { durata?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx || movimentoRidotto()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = c.clientWidth, h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(160 * INTENSITA[livelloQualita()]);
    const pezzi = Array.from({ length: n }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 80,
      y: h * 0.4,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 12,
      a: Math.random() * Math.PI,
      va: (Math.random() - 0.5) * 0.3,
      s: 5 + Math.random() * 6,
      c: COLORI[Math.floor(Math.random() * COLORI.length)],
    }));
    const inizio = performance.now();
    let raf = 0;
    const passo = (ora: number) => {
      const t = ora - inizio;
      ctx.clearRect(0, 0, w, h);
      for (const p of pezzi) {
        p.vy += 0.32;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.globalAlpha = Math.max(0, 1 - t / durata);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (t < durata) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [durata]);
  return <canvas ref={ref} className="coriandoli" aria-hidden="true" />;
}
