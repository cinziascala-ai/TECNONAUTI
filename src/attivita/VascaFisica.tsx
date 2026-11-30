// Vasca d'acqua con una piccola simulazione fisica (matter.js): l'oggetto cade,
// entra in acqua e galleggia o affonda in base alla sua densità (spinta di Archimede).
import { useEffect, useRef } from 'react';
import { movimentoRidotto } from '../stato/qualita';

const L = 240, H = 200, LIVELLO = 82, FONDO = 188, BORDO_SX = 30, BORDO_DX = 210;

export function VascaFisica({ galleggia, colore, lascia }: { galleggia: boolean; colore: string; lascia: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    let attivo = true, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = L * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let onde: { x: number; t: number }[] = [];

    const disegna = (x: number, y: number, angolo: number) => {
      ctx.clearRect(0, 0, L, H);
      const acqua = ctx.createLinearGradient(0, LIVELLO, 0, FONDO);
      acqua.addColorStop(0, 'rgba(140, 195, 215, 0.75)');
      acqua.addColorStop(1, 'rgba(60, 120, 150, 0.85)');
      // oggetto (dietro all'acqua se è immerso, per l'effetto di trasparenza)
      const disegnaOggetto = () => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angolo);
        ctx.fillStyle = colore;
        ctx.strokeStyle = '#3b2f2a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-22, -14, 44, 28, 6);
        else ctx.rect(-22, -14, 44, 28);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(-15, -9, 18, 3);
        ctx.restore();
      };
      disegnaOggetto();
      ctx.fillStyle = acqua;
      ctx.fillRect(BORDO_SX, LIVELLO, BORDO_DX - BORDO_SX, FONDO - LIVELLO);
      // superficie con le onde
      ctx.strokeStyle = '#3f6690';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let xx = BORDO_SX; xx <= BORDO_DX; xx += 4) {
        let dy = 0;
        for (const o of onde) dy += Math.sin((xx - o.x) * 0.18 - o.t * 0.3) * Math.max(0, 4 - o.t * 0.05) * Math.exp(-Math.abs(xx - o.x) * 0.02);
        if (xx === BORDO_SX) ctx.moveTo(xx, LIVELLO + dy);
        else ctx.lineTo(xx, LIVELLO + dy);
      }
      ctx.stroke();
      // vasca di vetro
      ctx.strokeStyle = '#3b2f2a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(BORDO_SX, 20);
      ctx.lineTo(BORDO_SX, FONDO);
      ctx.lineTo(BORDO_DX, FONDO);
      ctx.lineTo(BORDO_DX, 20);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(BORDO_SX + 6, 30);
      ctx.lineTo(BORDO_SX + 6, FONDO - 10);
      ctx.stroke();
    };

    if (!lascia) {
      disegna(120, 40, 0);
      return;
    }
    if (movimentoRidotto()) {
      disegna(120, galleggia ? LIVELLO + 4 : FONDO - 16, 0);
      return;
    }
    import('matter-js').then((M) => {
      if (!attivo) return;
      const motore = M.Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 } });
      const pareti = [
        M.Bodies.rectangle(L / 2, FONDO + 10, L, 20, { isStatic: true }),
        M.Bodies.rectangle(BORDO_SX - 10, H / 2, 20, H * 2, { isStatic: true }),
        M.Bodies.rectangle(BORDO_DX + 10, H / 2, 20, H * 2, { isStatic: true }),
      ];
      const densita = galleggia ? 0.00055 : 0.0028;
      const corpo = M.Bodies.rectangle(118, 30, 44, 28, { density: densita, frictionAir: 0.01, chamfer: { radius: 6 }, angle: 0.15 });
      M.Composite.add(motore.world, [...pareti, corpo]);
      let entrato = false;
      M.Events.on(motore, 'beforeUpdate', () => {
        const b = corpo.bounds;
        const altezza = b.max.y - b.min.y;
        const immerso = Math.max(0, Math.min(1, (b.max.y - LIVELLO) / altezza));
        if (immerso > 0) {
          if (!entrato) {
            entrato = true;
            onde.push({ x: corpo.position.x, t: 0 });
          }
          // spinta di Archimede: peso dell'acqua spostata (densità dell'acqua = 0.001)
          const spinta = immerso * corpo.area * 0.001 * motore.gravity.y * motore.gravity.scale;
          M.Body.applyForce(corpo, corpo.position, { x: 0, y: -spinta });
          // attrito dell'acqua
          M.Body.setVelocity(corpo, { x: corpo.velocity.x * 0.96, y: corpo.velocity.y * 0.94 });
          M.Body.setAngularVelocity(corpo, corpo.angularVelocity * 0.9 - corpo.angle * 0.02);
        }
      });
      let ultimo = performance.now();
      const passo = (ora: number) => {
        if (!attivo) return;
        M.Engine.update(motore, Math.min(32, ora - ultimo));
        ultimo = ora;
        onde = onde.map((o) => ({ ...o, t: o.t + 1 })).filter((o) => o.t < 80);
        disegna(corpo.position.x, corpo.position.y, corpo.angle);
        raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    });
    return () => {
      attivo = false;
      cancelAnimationFrame(raf);
    };
  }, [galleggia, colore, lascia]);
  return <canvas ref={ref} className="lab-svg vasca-fisica" style={{ aspectRatio: `${L} / ${H}` }} aria-hidden="true" />;
}
