// Vortice di luce della macchina del tempo (canvas).
import { useEffect, useRef } from 'react';
import { INTENSITA, livelloQualita, movimentoRidotto } from '../stato/qualita';

export function Vortice() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx || movimentoRidotto()) return;
    const k = INTENSITA[livelloQualita()];
    const dpr = Math.min(window.devicePixelRatio || 1, k > 0.6 ? 1.5 : 1);
    let w = 0, h = 0, raf = 0, t = 0;
    const ridimensiona = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ridimensiona();
    window.addEventListener('resize', ridimensiona);
    const n = Math.round(260 * k);
    const p = Array.from({ length: n }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.004 + Math.random() * 0.01, oro: Math.random() < 0.6 }));
    const passo = () => {
      raf = requestAnimationFrame(passo);
      t++;
      ctx.fillStyle = 'rgba(10, 14, 28, 0.22)';
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.42, R = Math.hypot(w, h) * 0.6;
      ctx.globalCompositeOperation = 'lighter';
      // anelli che si allargano
      for (let i = 0; i < 4; i++) {
        const f = ((t * 0.006 + i / 4) % 1);
        ctx.strokeStyle = `rgba(255, 210, 120, ${0.25 * (1 - f)})`;
        ctx.lineWidth = 2 + f * 6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, f * R * 0.9, f * R * 0.45, t * 0.004, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const q of p) {
        q.r -= q.v;
        q.a += 0.04 + (1 - q.r) * 0.08;
        if (q.r <= 0.02) {
          q.r = 1;
          q.a = Math.random() * Math.PI * 2;
        }
        const x = cx + Math.cos(q.a) * q.r * R, y = cy + Math.sin(q.a) * q.r * R * 0.55;
        const x2 = cx + Math.cos(q.a - 0.12) * (q.r + 0.02) * R, y2 = cy + Math.sin(q.a - 0.12) * (q.r + 0.02) * R * 0.55;
        ctx.strokeStyle = q.oro ? `rgba(255, 200, 110, ${0.7 * (1 - q.r)})` : `rgba(140, 190, 255, ${0.7 * (1 - q.r)})`;
        ctx.lineWidth = 1 + (1 - q.r) * 2.5;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.25);
      g.addColorStop(0, `rgba(255, 240, 200, ${0.35 + 0.1 * Math.sin(t * 0.1)})`);
      g.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    };
    raf = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', ridimensiona);
    };
  }, []);
  return <canvas ref={ref} className="vortice" aria-hidden="true" />;
}
