// Contenitore che permette di ingrandire un disegno pizzicando con due dita (tablet, telefono)
// o con il trackpad (pizzico = rotella + Ctrl). Con un dito solo la pagina scorre normalmente
// e i tocchi arrivano al disegno.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icona } from './Icone';

export function ZoomPan({ children, max = 3 }: { children: ReactNode; max?: number }) {
  const esterno = useRef<HTMLDivElement>(null);
  const [vista, setVista] = useState({ s: 1, x: 0, y: 0 });
  const dita = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const el = esterno.current;
    if (!el) return;
    const limita = (v: { s: number; x: number; y: number }) => {
      const s = Math.min(max, Math.max(1, v.s));
      const w = el.clientWidth, h = el.clientHeight;
      return { s, x: Math.min(0, Math.max(w - w * s, v.x)), y: Math.min(0, Math.max(h - h * s, v.y)) };
    };
    const zoomIntorno = (fattore: number, cx: number, cy: number) =>
      setVista((v) => {
        const s = Math.min(max, Math.max(1, v.s * fattore));
        const k = s / v.s;
        return limita({ s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k });
      });
    const giu = (e: PointerEvent) => {
      if (e.pointerType === 'touch') dita.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const muovi = (e: PointerEvent) => {
      const d = dita.current;
      if (!d.has(e.pointerId)) return;
      if (d.size === 2) {
        const [a, b] = [...d.entries()];
        const altro = a[0] === e.pointerId ? b[1] : a[1];
        const prima = d.get(e.pointerId)!;
        const r = el.getBoundingClientRect();
        const distPrima = Math.hypot(prima.x - altro.x, prima.y - altro.y);
        const distOra = Math.hypot(e.clientX - altro.x, e.clientY - altro.y);
        const cx = (e.clientX + altro.x) / 2 - r.left, cy = (e.clientY + altro.y) / 2 - r.top;
        if (distPrima > 0) zoomIntorno(distOra / distPrima, cx, cy);
        // spostamento con due dita
        setVista((v) => limita({ ...v, x: v.x + (e.clientX - prima.x) / 2, y: v.y + (e.clientY - prima.y) / 2 }));
      }
      d.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const su = (e: PointerEvent) => dita.current.delete(e.pointerId);
    const rotella = (e: WheelEvent) => {
      if (!e.ctrlKey) return; // senza Ctrl la rotella fa scorrere la pagina
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomIntorno(e.deltaY < 0 ? 1.1 : 0.9, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('pointerdown', giu, true);
    el.addEventListener('pointermove', muovi, true);
    el.addEventListener('pointerup', su, true);
    el.addEventListener('pointercancel', su, true);
    el.addEventListener('wheel', rotella, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', giu, true);
      el.removeEventListener('pointermove', muovi, true);
      el.removeEventListener('pointerup', su, true);
      el.removeEventListener('pointercancel', su, true);
      el.removeEventListener('wheel', rotella);
    };
  }, [max]);

  const ingrandito = vista.s > 1.01;
  const cambia = (f: number) => {
    const el = esterno.current;
    if (!el) return;
    setVista((v) => {
      const s = Math.min(max, Math.max(1, v.s * f));
      const k = s / v.s, cx = el.clientWidth / 2, cy = el.clientHeight / 2;
      const w = el.clientWidth, h = el.clientHeight;
      return { s, x: Math.min(0, Math.max(w - w * s, cx - (cx - v.x) * k)), y: Math.min(0, Math.max(h - h * s, cy - (cy - v.y) * k)) };
    });
  };
  return (
    <div className="zoompan" ref={esterno}>
      <div className="zoompan-interno" style={{ transform: `translate(${vista.x}px, ${vista.y}px) scale(${vista.s})` }}>
        {children}
      </div>
      <div className="zoompan-comandi">
        <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label="Ingrandisci il disegno" onClick={() => cambia(1.4)}>
          <Icona nome="piu" />
        </button>
        <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label="Rimpicciolisci il disegno" disabled={!ingrandito} onClick={() => cambia(1 / 1.4)}>
          <Icona nome="meno" />
        </button>
      </div>
    </div>
  );
}
