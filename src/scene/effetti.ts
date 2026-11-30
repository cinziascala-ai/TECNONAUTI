// Effetti d'ambiente in <canvas>: leggeri, si fermano quando la scena non è visibile
// e non partono se è attiva "Riduci animazioni".

export type TipoEffetto = 'scintille' | 'pulviscolo' | 'raggi' | 'lumi';

interface Particella {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vita: number;
  durata: number;
  r: number;
}

export interface OpzioniEffetto {
  tipo: TipoEffetto;
  origine: { x: number; y: number };
  intensita: number; // 0…1 (stile, LIM, qualità)
}

export function avviaEffetto(canvas: HTMLCanvasElement, opz: OpzioniEffetto): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let w = 0, h = 0, raf = 0, attivo = true, visibile = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const ridimensiona = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ridimensiona();
  const ro = new ResizeObserver(ridimensiona);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => (visibile = e.isIntersecting));
  io.observe(canvas);

  const particelle: Particella[] = [];
  const max = Math.round(70 * opz.intensita);
  const nuova = (): Particella => {
    const ox = opz.origine.x * w, oy = opz.origine.y * h;
    return {
      x: ox + (Math.random() - 0.5) * w * 0.07,
      y: oy + (Math.random() - 0.5) * h * 0.04,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -(0.6 + Math.random() * 1.6),
      vita: 0,
      durata: 60 + Math.random() * 90,
      r: 0.8 + Math.random() * 1.8,
    };
  };
  let t = 0;
  const disegna = () => {
    raf = requestAnimationFrame(disegna);
    if (!visibile || document.hidden || !attivo) return;
    t++;
    ctx.clearRect(0, 0, w, h);
    const ox = opz.origine.x * w, oy = opz.origine.y * h;
    // bagliore che pulsa
    const pulsa = 0.75 + Math.sin(t * 0.07) * 0.12 + Math.sin(t * 0.23) * 0.06 + Math.random() * 0.05;
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * 0.32);
    g.addColorStop(0, `rgba(255, 190, 90, ${0.32 * pulsa * opz.intensita})`);
    g.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (particelle.length < max && Math.random() < 0.6) particelle.push(nuova());
    for (let i = particelle.length - 1; i >= 0; i--) {
      const p = particelle[i];
      p.vita++;
      p.vx += (Math.random() - 0.5) * 0.08;
      p.vy *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      const k = 1 - p.vita / p.durata;
      if (k <= 0) {
        particelle.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(255, ${170 + Math.round(70 * k)}, ${80 * k}, ${k})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + k * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };
  raf = requestAnimationFrame(disegna);
  return () => {
    attivo = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
  };
}
