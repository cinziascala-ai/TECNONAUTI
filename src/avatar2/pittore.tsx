// "Pittore": crea le sfumature (gradienti) dell'avatar semi-realistico e le raccoglie in <defs>.
import type { ReactElement } from 'react';
import { tono } from '../avatar/forme';
import type { Luce } from '../stile/stile';

export interface Pittore {
  luce: Luce;
  /** sfumatura dall'alto a sinistra (luce) verso il basso a destra (ombra) */
  lin: (colore: string) => string;
  /** sfumatura tonda, per volti e superfici curve */
  rad: (colore: string) => string;
  /** velluto: bordi scuri e riflesso al centro */
  vel: (colore: string) => string;
  /** riflesso lucido (capelli, cuoio, vetro) */
  luc: (colore: string) => string;
  tratto: { stroke: string; strokeWidth: number; strokeLinejoin: 'round'; strokeLinecap: 'round' };
  defs: () => ReactElement[];
}

export function creaPittore(uid: string, luce: Luce): Pittore {
  const defs = new Map<string, ReactElement>();
  const chiave = (tipo: string, c: string) => `${uid}-${tipo}-${c.replace(/[^a-z0-9]/gi, '')}`;
  const registra = (id: string, el: ReactElement) => {
    if (!defs.has(id)) defs.set(id, el);
    return `url(#${id})`;
  };
  return {
    luce,
    tratto: { stroke: luce.contorno, strokeWidth: luce.spessore, strokeLinejoin: 'round', strokeLinecap: 'round' },
    lin: (c) => {
      const id = chiave('l', c);
      return registra(
        id,
        <linearGradient key={id} id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={tono(c, luce.chiaro)} />
          <stop offset="0.5" stopColor={c} />
          <stop offset="1" stopColor={tono(c, luce.scuro)} />
        </linearGradient>,
      );
    },
    rad: (c) => {
      const id = chiave('r', c);
      return registra(
        id,
        <radialGradient key={id} id={id} cx="0.4" cy="0.36" r="0.72">
          <stop offset="0" stopColor={tono(c, luce.chiaro * 0.9)} />
          <stop offset="0.62" stopColor={c} />
          <stop offset="1" stopColor={tono(c, luce.scuro)} />
        </radialGradient>,
      );
    },
    vel: (c) => {
      const id = chiave('v', c);
      return registra(
        id,
        <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={tono(c, luce.scuro * 1.2)} />
          <stop offset="0.35" stopColor={tono(c, luce.chiaro * 1.1)} />
          <stop offset="0.55" stopColor={c} />
          <stop offset="1" stopColor={tono(c, luce.scuro * 1.4)} />
        </linearGradient>,
      );
    },
    luc: (c) => {
      const id = chiave('h', c);
      return registra(
        id,
        <linearGradient key={id} id={id} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={tono(c, luce.scuro * 0.6)} />
          <stop offset="0.3" stopColor={tono(c, luce.chiaro * 1.6)} />
          <stop offset="0.45" stopColor={c} />
          <stop offset="1" stopColor={tono(c, luce.scuro * 1.3)} />
        </linearGradient>,
      );
    },
    defs: () => [...defs.values()],
  };
}

/** Le sfumature vanno scritte DOPO tutte le parti (che le registrano mentre vengono disegnate). */
export function DefsPittore({ p }: { p: Pittore }) {
  return <defs>{p.defs()}</defs>;
}

/** Ombra morbida sopra un colore. */
export function Ombra({ d, p, forza = 1 }: { d: string; p: Pittore; forza?: number }) {
  return <path d={d} fill="#1a0f0a" opacity={p.luce.ombra * forza} stroke="none" />;
}

/** Riflesso di luce. */
export function Riflesso({ d, p, forza = 1, larghezza }: { d: string; p: Pittore; forza?: number; larghezza?: number }) {
  return larghezza ? (
    <path d={d} fill="none" stroke="#fff" strokeWidth={larghezza} strokeLinecap="round" opacity={p.luce.riflesso * forza} />
  ) : (
    <path d={d} fill="#fff" opacity={p.luce.riflesso * forza * 0.6} stroke="none" />
  );
}

/** Luce di contorno fredda (solo nello stile cinematografico). */
export function BordoLuce({ d, p }: { d: string; p: Pittore }) {
  if (!p.luce.bordo) return null;
  return <path d={d} fill="none" stroke={p.luce.bordo} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />;
}
