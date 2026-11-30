// Outfit dell'avatar semi-realistico: pieghe, materiali e luci.
// I colori arrivano dal registro degli outfit (src/avatar/outfit.tsx): cambiandoli si ricolora tutto.
import type { ReactNode } from 'react';
import { specchia, tono } from '../avatar/forme';
import type { Colori } from '../avatar/outfit';
import type { IdOutfit } from '../contenuti/elenchi';
import { BordoLuce, Ombra, Riflesso, type Pittore } from './pittore';
import { BRACCIO_SX, BUSTO, GAMBA_SX, GambeNude, VESTE_LUNGA } from './corpo';

type Taglio = 'pantaloni' | 'veste';
interface Parametri {
  p: Pittore;
  taglio: Taglio;
  c: Colori;
  pelle: string;
}
export interface DisegnoOutfit2 {
  corpo: (x: Parametri) => ReactNode;
  copricapo?: (x: Parametri) => ReactNode;
}

const coppia = (d: string) => [d, specchia(d)];

function Scarpe({ p, colore, suola, punta = false }: { p: Pittore; colore: string; suola?: string; punta?: boolean }) {
  const forma = punta
    ? 'M81 372 Q88 368 96 372 L98 386 Q98 393 88 393 L68 393 Q63 392 67 388 Q74 384 81 380 Z'
    : 'M80 372 Q88 368 96 372 L98 384 Q99 392 90 393 L74 393 Q68 392 70 386 Q72 380 80 378 Z';
  return (
    <g>
      {coppia(forma).map((d, i) => (
        <path key={i} d={d} fill={p.luc(colore)} {...p.tratto} />
      ))}
      {suola &&
        coppia('M69 389 Q70 396 76 396 L92 396 Q99 396 99 390 L99 387 Q99 392 90 392 L74 392 Q70 392 69 389 Z').map((d, i) => (
          <path key={`s${i}`} d={d} fill={suola} {...p.tratto} strokeWidth={0.9} />
        ))}
    </g>
  );
}

function Gambe({ p, sinistra, destra }: { p: Pittore; sinistra: string; destra: string }) {
  return (
    <g>
      <path d={GAMBA_SX} fill={p.lin(sinistra)} {...p.tratto} />
      <path d={specchia(GAMBA_SX)} fill={p.lin(destra)} {...p.tratto} />
      {/* pieghe al ginocchio e all'inguine */}
      {coppia('M81 288 Q88 293 95 288').map((d, i) => (
        <Ombra key={i} p={p} d={`${d} Q88 297 81 288 Z`} forza={1.2} />
      ))}
      <path d="M99 214 Q100 205 101 214" fill="none" {...p.tratto} strokeWidth={0.8} />
      <Ombra p={p} d={specchia('M73 194 L100 199 L98 214 L96 296 L95 378 Q91 380 88 379 L90 296 L92 214 Z')} forza={0.6} />
      <BordoLuce p={p} d="M126 200 L122 300 L119 376" />
    </g>
  );
}

function Maniche({ p, colore, fino = 226 }: { p: Pittore; colore: string; fino?: number }) {
  const d = BRACCIO_SX.replace('L52 226 L64 229', `L52 ${fino} L64 ${fino + 3}`);
  return (
    <g>
      {coppia(d).map((x, i) => (
        <path key={i} d={x} fill={p.lin(colore)} {...p.tratto} />
      ))}
      {coppia('M55 166 Q61 172 68 168').map((x, i) => (
        <path key={`p${i}`} d={x} fill="none" stroke={tono(colore, -0.35)} strokeWidth="1" opacity="0.8" />
      ))}
      <BordoLuce p={p} d="M141 104 Q144 120 145 170 L147 222" />
    </g>
  );
}

export const REGISTRO_OUTFIT2: Partial<Record<IdOutfit, DisegnoOutfit2>> = {
  'contemporaneo-laboratorio': {
    corpo: ({ p, taglio, c }) => (
      <g>
        {taglio === 'pantaloni' ? (
          <>
            <Gambe p={p} sinistra={c.gambe} destra={c.gambe} />
            {coppia('M86 214 L88 296 L88 374').map((d, i) => (
              <path key={i} d={d} fill="none" stroke={tono(c.gambe, 0.3)} strokeWidth="0.8" strokeDasharray="2 2" />
            ))}
          </>
        ) : (
          <>
            <GambeNude p={p} pelle={tono(c.gambe, -0.1)} da={240} />
            <path d="M72 194 Q100 188 128 194 L134 262 Q100 270 66 262 Z" fill={p.lin(c.secondario)} {...p.tratto} />
            {[80, 92, 108, 120].map((x) => (
              <path key={x} d={`M${x} 200 L${x + (x - 100) * 0.12} 262`} fill="none" stroke={tono(c.secondario, -0.3)} strokeWidth="0.9" opacity="0.7" />
            ))}
          </>
        )}
        <Scarpe p={p} colore={c.scarpe} suola="#c9c2b4" />
        {coppia('M82 377 L90 375 M83 381 L91 379').map((d, i) => (
          <path key={`l${i}`} d={d} fill="none" stroke={c.accento} strokeWidth="1.2" />
        ))}
        {/* maglietta */}
        <path d={BUSTO} fill={p.lin(c.secondario)} {...p.tratto} />
        <path d="M91 96 Q100 104 109 96" fill="none" stroke={tono(c.secondario, -0.35)} strokeWidth="2.2" />
        {/* camice aperto, lungo fino a metà coscia */}
        {coppia('M69 98 Q82 93 91 96 L94 118 L94 252 Q80 255 66 250 L64 160 L65 112 Q64 102 69 98 Z').map((d, i) => (
          <path key={`c${i}`} d={d} fill={p.lin(c.principale)} {...p.tratto} />
        ))}
        {coppia('M91 96 Q87 108 84 124 L94 134 L94 116 Z').map((d, i) => (
          <path key={`r${i}`} d={d} fill={p.lin(tono(c.principale, -0.06))} {...p.tratto} strokeWidth={1} />
        ))}
        {coppia('M71 196 L86 196 L86 214 L71 214 Z').map((d, i) => (
          <path key={`t${i}`} d={d} fill="none" stroke={tono(c.principale, -0.25)} strokeWidth="1" />
        ))}
        <rect x="113" y="126" width="11" height="12" rx="1.5" fill="none" stroke={tono(c.principale, -0.25)} strokeWidth="1" />
        <rect x="115.5" y="121" width="2.2" height="9" rx="1" fill={c.accento} />
        {[150, 175, 200, 225].map((y) => (
          <circle key={y} cx="98" cy={y} r="1.6" fill={tono(c.principale, -0.2)} />
        ))}
        {/* pieghe del tessuto */}
        <Ombra p={p} d={specchia('M66 250 Q70 200 66 160 L64 112 Q66 102 70 99 L72 150 Q76 200 74 251 Z')} forza={1.1} />
        <Ombra p={p} d="M76 150 Q80 190 78 248 L82 249 Q84 190 80 150 Z" forza={0.6} />
        <Riflesso p={p} d="M72 110 Q70 160 72 240" larghezza={2.4} forza={0.8} />
        <Maniche p={p} colore={c.principale} fino={222} />
        {coppia('M52 214 L66 217 L66 225 L52 222 Z').map((d, i) => (
          <path key={`p${i}`} d={d} fill={tono(c.principale, -0.08)} {...p.tratto} strokeWidth={0.9} />
        ))}
      </g>
    ),
  },
  rinascimento: {
    corpo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g>
          {/* calzebrache bicolori */}
          <Gambe p={p} sinistra={c.gambe} destra={c.secondario} />
          <Scarpe p={p} colore={c.scarpe} punta />
          {/* farsetto di velluto con falde */}
          <path d="M68 97 Q100 89 132 97 Q138 102 136 114 L132 172 Q140 196 141 216 Q100 226 59 216 Q60 196 68 172 L64 114 Q62 102 68 97 Z" fill={p.vel(c.principale)} {...p.tratto} />
          {[76, 88, 100, 112, 124].map((x) => (
            <path key={x} d={`M${x} 178 L${x + (x - 100) * 0.35} 220`} fill="none" stroke={tono(c.principale, -0.38)} strokeWidth="1.1" opacity="0.8" />
          ))}
          <path d="M100 100 L100 172" fill="none" stroke={tono(c.principale, -0.4)} strokeWidth="1.2" />
          {[110, 124, 138, 152, 164].map((y) => (
            <g key={y}>
              <circle cx="100" cy={y} r="1.9" fill={p.luc(c.secondario)} stroke="#3b2f2a" strokeWidth="0.6" />
            </g>
          ))}
          {/* cintura di cuoio con fibbia */}
          <path d="M67 168 Q100 176 133 168 L133 177 Q100 185 67 177 Z" fill={p.luc('#5a3a26')} {...p.tratto} strokeWidth={1} />
          <rect x="95" y="171" width="10" height="9" rx="1.5" fill="none" stroke={c.secondario} strokeWidth="1.8" />
          {/* colletto della camicia */}
          <path d="M89 92 Q100 99 111 92 L111 100 Q100 105 89 100 Z" fill={p.lin('#f4efe4')} {...p.tratto} strokeWidth={1} />
          <Riflesso p={p} d="M84 104 Q80 140 82 166" larghezza={3} forza={0.7} />
          <Ombra p={p} d="M120 104 Q130 140 128 170 L132 168 L136 114 Q134 104 128 100 Z" forza={1} />
          {/* maniche: sbuffo con tagli e avambraccio aderente */}
          {coppia('M69 98 Q53 100 51 118 Q51 137 61 143 Q72 141 74 124 Z').map((d, i) => (
            <path key={`s${i}`} d={d} fill={p.vel(c.secondario)} {...p.tratto} />
          ))}
          {coppia('M57 106 Q55 120 59 136 M64 104 Q62 120 66 138').map((d, i) => (
            <path key={`t${i}`} d={d} fill="none" stroke="#f4efe4" strokeWidth="2.2" opacity="0.9" />
          ))}
          {coppia('M59 140 L54 222 Q60 227 66 224 L72 140 Z').map((d, i) => (
            <path key={`a${i}`} d={d} fill={p.vel(c.principale)} {...p.tratto} />
          ))}
          <BordoLuce p={p} d="M137 116 L133 172 Q140 196 140 214" />
        </g>
      ) : (
        <g>
          {/* gamurra: abito lungo con corpetto allacciato */}
          <path d={VESTE_LUNGA} fill={p.vel(c.accento)} {...p.tratto} />
          {[70, 84, 100, 116, 130].map((x) => (
            <path key={x} d={`M${x + (100 - x) * 0.1} 176 Q${x} 280 ${x + (x - 100) * 0.55} 388`} fill="none" stroke={tono(c.accento, -0.4)} strokeWidth="1.2" opacity="0.7" />
          ))}
          <Scarpe p={p} colore={c.scarpe} punta />
          <path d={BUSTO.replace('L127 198 L73 198', 'L128 172 L72 172')} fill={p.vel(c.accento)} {...p.tratto} />
          <path d="M86 98 L88 112 L112 112 L114 98 Q100 94 86 98 Z" fill={p.lin('#f4efe4')} {...p.tratto} strokeWidth={1} />
          <path d="M94 114 L100 168 L106 114" fill="none" stroke={tono(c.accento, -0.45)} strokeWidth="1" />
          {[120, 132, 144, 156].map((y) => (
            <path key={y} d={`M${95 + (y - 114) * 0.09} ${y} L${105 - (y - 114) * 0.09} ${y + 6} M${105 - (y - 114) * 0.09} ${y} L${95 + (y - 114) * 0.09} ${y + 6}`} stroke={c.secondario} strokeWidth="1.1" />
          ))}
          <path d="M72 168 Q100 176 128 168" fill="none" stroke={c.secondario} strokeWidth="3" />
          <Riflesso p={p} d="M80 190 Q74 280 70 370" larghezza={4} forza={0.55} />
          {coppia('M69 98 Q55 101 53 118 Q53 134 62 140 Q72 138 74 124 Z').map((d, i) => (
            <path key={`s${i}`} d={d} fill={p.vel(c.principale)} {...p.tratto} />
          ))}
          {coppia('M60 138 L54 222 Q60 227 66 224 L72 138 Z').map((d, i) => (
            <path key={`a${i}`} d={d} fill={p.vel(c.principale)} {...p.tratto} />
          ))}
          {coppia('M58 176 L71 178').map((d, i) => (
            <path key={`n${i}`} d={d} fill="none" stroke={c.secondario} strokeWidth="2" />
          ))}
          <BordoLuce p={p} d="M128 176 L145 380" />
        </g>
      ),
    copricapo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g transform="rotate(-6 100 26)">
          <path d="M72 31 Q74 11 100 9 Q126 11 128 31 Q126 38 100 38 Q74 38 72 31 Z" fill={p.vel(tono(c.principale, -0.3))} {...p.tratto} />
          <path d="M73 31 Q100 40 127 31" fill="none" stroke={c.secondario} strokeWidth="2.4" />
          <Riflesso p={p} d="M84 18 Q96 12 110 14" larghezza={2.5} forza={0.7} />
        </g>
      ) : (
        <g>
          <path d="M78 27 Q80 12 100 11 Q120 12 122 27 Q112 22 100 22 Q88 22 78 27 Z" fill={p.vel(tono(c.principale, -0.2))} {...p.tratto} />
          {[84, 92, 100, 108, 116].map((x) => (
            <circle key={x} cx={x} cy={22 - Math.abs(x - 100) * 0.12} r="1.3" fill="#f6efe0" />
          ))}
        </g>
      ),
  },
};
