// Effetti d'ambiente in <canvas>: leggeri, si fermano quando la scena non è visibile
// e non partono se è attiva "Riduci animazioni". L'intensità scende sui dispositivi lenti.
import { segnalaFotogramma } from '../stato/qualita';

export type TipoEffetto = 'scintille' | 'pulviscolo' | 'raggi' | 'lumi';

export interface OpzioniEffetto {
  tipo: TipoEffetto;
  /** punti d'origine in proporzione alla scena (0…1) */
  origini: { x: number; y: number }[];
  /** zona del mare per i riflessi (solo pulviscolo) */
  mare?: { x1: number; x2: number; y1: number; y2: number };
  intensita: number; // 0…1
}

interface Particella {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vita: number;
  durata: number;
  r: number;
}

export function avviaEffetto(canvas: HTMLCanvasElement, opz: OpzioniEffetto): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let w = 0, h = 0, raf = 0, attivo = true, visibile = true;
  const dpr = Math.min(window.devicePixelRatio || 1, opz.intensita > 0.6 ? 1.5 : 1);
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
  const quante = { scintille: 70, pulviscolo: 45, raggi: 35, lumi: 14 }[opz.tipo];
  const max = Math.max(4, Math.round(quante * opz.intensita));
  const o = (i = 0) => opz.origini[i % opz.origini.length] ?? { x: 0.5, y: 0.5 };
  let t = 0;
  let scarica = { fine: 0, punti: [] as [number, number][] };
  let ultimo = performance.now();

  const nuova = (): Particella => {
    switch (opz.tipo) {
      case 'scintille': {
        const c = o(Math.floor(Math.random() * opz.origini.length));
        return { x: c.x * w + (Math.random() - 0.5) * w * 0.07, y: c.y * h + (Math.random() - 0.5) * h * 0.04, vx: (Math.random() - 0.5) * 0.6, vy: -(0.6 + Math.random() * 1.6), vita: 0, durata: 60 + Math.random() * 90, r: 0.8 + Math.random() * 1.8 };
      }
      case 'lumi': {
        const c = o(Math.floor(Math.random() * opz.origini.length));
        return { x: c.x * w + (Math.random() - 0.5) * 6, y: c.y * h, vx: (Math.random() - 0.5) * 0.2, vy: -(0.2 + Math.random() * 0.5), vita: 0, durata: 40 + Math.random() * 40, r: 0.6 + Math.random() };
      }
      default:
        // pulviscolo e raggi: granelli che fluttuano piano nella luce
        return { x: Math.random() * w, y: Math.random() * h * 0.85, vx: 0.08 + Math.random() * 0.18, vy: (Math.random() - 0.5) * 0.12, vita: 0, durata: 300 + Math.random() * 400, r: 0.6 + Math.random() * 1.4 };
    }
  };

  const disegna = () => {
    raf = requestAnimationFrame(disegna);
    const ora = performance.now();
    if (!visibile || document.hidden || !attivo) {
      ultimo = ora;
      return;
    }
    segnalaFotogramma(ora - ultimo);
    ultimo = ora;
    t++;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    if (opz.tipo === 'scintille' || opz.tipo === 'lumi') {
      opz.origini.forEach((c, i) => {
        const pulsa = 0.75 + Math.sin(t * 0.07 + i) * 0.12 + Math.sin(t * 0.23 + i * 2) * 0.06 + Math.random() * 0.05;
        const raggio = Math.max(w, h) * (opz.tipo === 'scintille' ? 0.32 : 0.09);
        const g = ctx.createRadialGradient(c.x * w, c.y * h, 0, c.x * w, c.y * h, raggio);
        g.addColorStop(0, `rgba(255, 190, 90, ${(opz.tipo === 'scintille' ? 0.32 : 0.45) * pulsa * opz.intensita})`);
        g.addColorStop(1, 'rgba(255, 120, 30, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(c.x * w - raggio, c.y * h - raggio, raggio * 2, raggio * 2);
      });
    }
    if (opz.tipo === 'raggi') {
      for (let i = 0; i < 3; i++) {
        const a = 0.05 + 0.035 * Math.sin(t * 0.012 + i * 1.7);
        const x0 = w * (0.08 + i * 0.13);
        const g = ctx.createLinearGradient(x0, 0, x0 + w * 0.3, h);
        g.addColorStop(0, `rgba(255, 244, 214, ${a * 2 * opz.intensita})`);
        g.addColorStop(1, 'rgba(255, 244, 214, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + w * 0.06, 0);
        ctx.lineTo(x0 + w * 0.42, h);
        ctx.lineTo(x0 + w * 0.26, h);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (opz.tipo === 'pulviscolo' && opz.mare) {
      const m = opz.mare;
      ctx.strokeStyle = 'rgba(255, 250, 225, 0.55)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < Math.round(26 * opz.intensita); i++) {
        const fase = (t * 0.02 + i * 0.77) % 1;
        const x = (m.x1 + ((i * 0.618) % 1) * (m.x2 - m.x1)) * w;
        const y = (m.y1 + ((i * 0.381) % 1) * (m.y2 - m.y1)) * h;
        ctx.globalAlpha = Math.sin(fase * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.moveTo(x - 6 - fase * 6, y);
        ctx.lineTo(x + 6 + fase * 6, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (opz.tipo === 'lumi') {
      // piccole scintille elettriche tra i fili della pila
      const s = opz.origini[opz.origini.length - 1];
      if (t > scarica.fine + 90 + Math.random() * 120 && s) {
        const punti: [number, number][] = [];
        let x = s.x * w, y = s.y * h;
        for (let k = 0; k < 6; k++) {
          punti.push([x, y]);
          x += (Math.random() - 0.3) * 10;
          y += (Math.random() - 0.5) * 10;
        }
        scarica = { fine: t + 8, punti };
      }
      if (t < scarica.fine) {
        ctx.strokeStyle = 'rgba(190, 225, 255, 0.95)';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#9fd0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        scarica.punti.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    if (particelle.length < max && Math.random() < 0.5) particelle.push(nuova());
    for (let i = particelle.length - 1; i >= 0; i--) {
      const p = particelle[i];
      p.vita++;
      p.vx += (Math.random() - 0.5) * (opz.tipo === 'scintille' ? 0.08 : 0.02);
      p.x += p.vx;
      p.y += p.vy;
      const k = 1 - p.vita / p.durata;
      if (k <= 0 || p.x > w + 10) {
        particelle.splice(i, 1);
        continue;
      }
      if (opz.tipo === 'scintille' || opz.tipo === 'lumi') {
        ctx.fillStyle = `rgba(255, ${170 + Math.round(70 * k)}, ${80 * k}, ${k})`;
      } else {
        const lampeggia = 0.35 + 0.35 * Math.sin(p.vita * 0.05 + i);
        ctx.fillStyle = `rgba(255, 246, 220, ${lampeggia * Math.min(1, k * 3) * opz.intensita})`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (opz.tipo === 'scintille' ? 0.6 + k * 0.6 : 1), 0, Math.PI * 2);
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
