// Outfit dell'avatar semi-realistico: pieghe, materiali e luci.
// Ogni outfit ha "corpo" (busto e gambe) e "braccio" (una manica per lato, così il braccio può salutare).
// I colori arrivano dal registro degli outfit (src/avatar/outfit.tsx): cambiandoli si ricolora tutto.
import type { ReactNode } from 'react';
import { specchia, tono } from '../avatar/forme';
import type { Colori } from '../avatar/outfit';
import type { IdOutfit } from '../contenuti/elenchi';
import { BordoLuce, Ombra, Riflesso, type Pittore } from './pittore';
import { BRACCIO_SX, BUSTO, GAMBA_SX, GambeNude, VESTE_LUNGA } from './corpo';

type Taglio = 'pantaloni' | 'veste';
export interface Parametri {
  p: Pittore;
  taglio: Taglio;
  c: Colori;
  pelle: string;
}
export interface DisegnoOutfit2 {
  corpo: (x: Parametri) => ReactNode;
  braccio: (x: Parametri & { lato: 's' | 'd' }) => ReactNode;
  copricapo?: (x: Parametri) => ReactNode;
}

const coppia = (d: string) => [d, specchia(d)];
const lato = (d: string, l: 's' | 'd') => (l === 'd' ? specchia(d) : d);
const ROSA = '#e9b4b0';
const BIANCO = '#f6f1e6';

function Scarpe({ p, colore, suola, punta = false, fibbia }: { p: Pittore; colore: string; suola?: string; punta?: boolean; fibbia?: string }) {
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
      {fibbia &&
        coppia('M83 375 H92 V381 H83 Z').map((d, i) => <path key={`f${i}`} d={d} fill="none" stroke={fibbia} strokeWidth="1.6" />)}
    </g>
  );
}

function Sandali({ p, pelle, colore }: { p: Pittore; pelle: string; colore: string }) {
  return (
    <g>
      {coppia('M80 374 Q88 370 96 374 L97 388 Q97 392 90 392 L76 392 Q70 391 72 386 Q74 381 81 380 Z').map((d, i) => (
        <path key={i} d={d} fill={p.lin(pelle)} {...p.tratto} />
      ))}
      {coppia('M70 391 Q70 396 76 396 L92 396 Q98 396 98 391 Z').map((d, i) => (
        <path key={`s${i}`} d={d} fill={p.luc(colore)} {...p.tratto} strokeWidth={0.8} />
      ))}
      {coppia('M80 382 L95 378 M78 388 L96 384 M88 372 L88 360').map((d, i) => (
        <path key={`c${i}`} d={d} fill="none" stroke={tono(colore, -0.2)} strokeWidth="1.6" />
      ))}
    </g>
  );
}

function Gambe({ p, sinistra, destra }: { p: Pittore; sinistra: string; destra: string }) {
  return (
    <g>
      <path d={GAMBA_SX} fill={p.lin(sinistra)} {...p.tratto} />
      <path d={specchia(GAMBA_SX)} fill={p.lin(destra)} {...p.tratto} />
      {coppia('M81 288 Q88 293 95 288').map((d, i) => (
        <Ombra key={i} p={p} d={`${d} Q88 297 81 288 Z`} forza={1.2} />
      ))}
      <path d="M99 214 Q100 205 101 214" fill="none" {...p.tratto} strokeWidth={0.8} />
      <Ombra p={p} d={specchia('M73 194 L100 199 L98 214 L96 296 L95 378 Q91 380 88 379 L90 296 L92 214 Z')} forza={0.6} />
      <BordoLuce p={p} d="M126 200 L122 300 L119 376" />
    </g>
  );
}

/** Manica intera fino al polso (o fino a "fino"). */
function Manica({ p, l, colore, fino = 226, velluto }: { p: Pittore; l: 's' | 'd'; colore: string; fino?: number; velluto?: boolean }) {
  const d = BRACCIO_SX.replace('L52 226 L64 229', `L52 ${fino} L64 ${fino + 3}`);
  return (
    <g>
      <path d={lato(d, l)} fill={velluto ? p.vel(colore) : p.lin(colore)} {...p.tratto} />
      <path d={lato('M55 166 Q61 172 68 168', l)} fill="none" stroke={tono(colore, -0.35)} strokeWidth="1" opacity="0.8" />
      {l === 'd' && <BordoLuce p={p} d="M141 104 Q144 120 145 170 L147 222" />}
    </g>
  );
}

function BraccioNudo({ p, l, pelle, da = 100 }: { p: Pittore; l: 's' | 'd'; pelle: string; da?: number }) {
  const d = da > 100 ? `M58 ${da} L54 172 L52 226 L64 229 L68 174 L71 ${da} Z` : BRACCIO_SX;
  return <path d={lato(d, l)} fill={p.lin(pelle)} {...p.tratto} />;
}

export const REGISTRO_OUTFIT2: Record<IdOutfit, DisegnoOutfit2> = {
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
        <path d={BUSTO} fill={p.lin(c.secondario)} {...p.tratto} />
        <path d="M91 96 Q100 104 109 96" fill="none" stroke={tono(c.secondario, -0.35)} strokeWidth="2.2" />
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
        <Ombra p={p} d={specchia('M66 250 Q70 200 66 160 L64 112 Q66 102 70 99 L72 150 Q76 200 74 251 Z')} forza={1.1} />
        <Ombra p={p} d="M76 150 Q80 190 78 248 L82 249 Q84 190 80 150 Z" forza={0.6} />
        <Riflesso p={p} d="M72 110 Q70 160 72 240" larghezza={2.4} forza={0.8} />
      </g>
    ),
    braccio: ({ p, c, lato: l }) => (
      <g>
        <Manica p={p} l={l} colore={c.principale} fino={222} />
        <path d={lato('M52 214 L66 217 L66 225 L52 222 Z', l)} fill={tono(c.principale, -0.08)} {...p.tratto} strokeWidth={0.9} />
      </g>
    ),
  },

  rinascimento: {
    corpo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Gambe p={p} sinistra={c.gambe} destra={c.secondario} />
          <Scarpe p={p} colore={c.scarpe} punta />
          <path d="M68 97 Q100 89 132 97 Q138 102 136 114 L132 172 Q140 196 141 216 Q100 226 59 216 Q60 196 68 172 L64 114 Q62 102 68 97 Z" fill={p.vel(c.principale)} {...p.tratto} />
          {[76, 88, 100, 112, 124].map((x) => (
            <path key={x} d={`M${x} 178 L${x + (x - 100) * 0.35} 220`} fill="none" stroke={tono(c.principale, -0.38)} strokeWidth="1.1" opacity="0.8" />
          ))}
          <path d="M100 100 L100 172" fill="none" stroke={tono(c.principale, -0.4)} strokeWidth="1.2" />
          {[110, 124, 138, 152, 164].map((y) => (
            <circle key={y} cx="100" cy={y} r="1.9" fill={p.luc(c.secondario)} stroke="#3b2f2a" strokeWidth="0.6" />
          ))}
          <path d="M67 168 Q100 176 133 168 L133 177 Q100 185 67 177 Z" fill={p.luc('#5a3a26')} {...p.tratto} strokeWidth={1} />
          <rect x="95" y="171" width="10" height="9" rx="1.5" fill="none" stroke={c.secondario} strokeWidth="1.8" />
          <path d="M89 92 Q100 99 111 92 L111 100 Q100 105 89 100 Z" fill={p.lin(BIANCO)} {...p.tratto} strokeWidth={1} />
          <Riflesso p={p} d="M84 104 Q80 140 82 166" larghezza={3} forza={0.7} />
          <Ombra p={p} d="M120 104 Q130 140 128 170 L132 168 L136 114 Q134 104 128 100 Z" forza={1} />
          <BordoLuce p={p} d="M137 116 L133 172 Q140 196 140 214" />
        </g>
      ) : (
        <g>
          <path d={VESTE_LUNGA} fill={p.vel(c.accento)} {...p.tratto} />
          {[70, 84, 100, 116, 130].map((x) => (
            <path key={x} d={`M${x + (100 - x) * 0.1} 176 Q${x} 280 ${x + (x - 100) * 0.55} 388`} fill="none" stroke={tono(c.accento, -0.4)} strokeWidth="1.2" opacity="0.7" />
          ))}
          <Scarpe p={p} colore={c.scarpe} punta />
          <path d={BUSTO.replace('L127 198 L73 198', 'L128 172 L72 172')} fill={p.vel(c.accento)} {...p.tratto} />
          <path d="M86 98 L88 112 L112 112 L114 98 Q100 94 86 98 Z" fill={p.lin(BIANCO)} {...p.tratto} strokeWidth={1} />
          <path d="M94 114 L100 168 L106 114" fill="none" stroke={tono(c.accento, -0.45)} strokeWidth="1" />
          {[120, 132, 144, 156].map((y) => (
            <path key={y} d={`M${95 + (y - 114) * 0.09} ${y} L${105 - (y - 114) * 0.09} ${y + 6} M${105 - (y - 114) * 0.09} ${y} L${95 + (y - 114) * 0.09} ${y + 6}`} stroke={c.secondario} strokeWidth="1.1" />
          ))}
          <path d="M72 168 Q100 176 128 168" fill="none" stroke={c.secondario} strokeWidth="3" />
          <Riflesso p={p} d="M80 190 Q74 280 70 370" larghezza={4} forza={0.55} />
          <BordoLuce p={p} d="M128 176 L145 380" />
        </g>
      ),
    braccio: ({ p, taglio, c, lato: l }) =>
      taglio === 'pantaloni' ? (
        <g>
          <path d={lato('M59 140 L54 222 Q60 227 66 224 L72 140 Z', l)} fill={p.vel(c.principale)} {...p.tratto} />
          <path d={lato('M69 98 Q53 100 51 118 Q51 137 61 143 Q72 141 74 124 Z', l)} fill={p.vel(c.secondario)} {...p.tratto} />
          <path d={lato('M57 106 Q55 120 59 136 M64 104 Q62 120 66 138', l)} fill="none" stroke={BIANCO} strokeWidth="2.2" opacity="0.9" />
        </g>
      ) : (
        <g>
          <path d={lato('M60 138 L54 222 Q60 227 66 224 L72 138 Z', l)} fill={p.vel(c.principale)} {...p.tratto} />
          <path d={lato('M69 98 Q55 101 53 118 Q53 134 62 140 Q72 138 74 124 Z', l)} fill={p.vel(c.principale)} {...p.tratto} />
          <path d={lato('M58 176 L71 178', l)} fill="none" stroke={c.secondario} strokeWidth="2" />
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

  'grecia-antica': {
    corpo: ({ p, taglio, c, pelle }) => (
      <g>
        {taglio === 'pantaloni' ? (
          <>
            <GambeNude p={p} pelle={pelle} da={200} />
            <path d="M66 98 Q100 90 134 98 L142 252 Q100 264 58 252 Z" fill={p.lin(c.principale)} {...p.tratto} />
            {[72, 82, 92, 100, 108, 118, 128].map((x) => (
              <path key={x} d={`M${x + (x - 100) * 0.05} 182 Q${x} 220 ${x + (x - 100) * 0.18} 254`} fill="none" stroke={tono(c.principale, -0.22)} strokeWidth="1" opacity="0.8" />
            ))}
          </>
        ) : (
          <>
            <path d="M66 98 Q100 90 134 98 L146 390 Q100 400 54 390 Z" fill={p.lin(c.principale)} {...p.tratto} />
            {[66, 78, 90, 100, 110, 122, 134].map((x) => (
              <path key={x} d={`M${x + (100 - x) * 0.05} 182 Q${x} 290 ${x + (x - 100) * 0.4} 392`} fill="none" stroke={tono(c.principale, -0.22)} strokeWidth="1" opacity="0.75" />
            ))}
          </>
        )}
        <Sandali p={p} pelle={pelle} colore={c.scarpe} />
        {/* cintura di corda e stoffa che ricade sopra */}
        <path d="M70 168 Q100 160 130 168 Q118 182 100 180 Q82 182 70 168 Z" fill={p.lin(tono(c.principale, -0.05))} stroke="none" />
        <path d="M68 174 Q100 182 132 174" fill="none" stroke={c.accento} strokeWidth="3" />
        {[84, 100, 116].map((x) => (
          <path key={x} d={`M${x} 104 Q${x + 2} 140 ${x} 166`} fill="none" stroke={tono(c.principale, -0.2)} strokeWidth="1" opacity="0.7" />
        ))}
        {/* himation drappeggiato */}
        <path d="M72 98 Q98 92 130 112 L141 240 Q124 247 110 234 Q102 188 74 152 Z" fill={p.vel(c.secondario)} {...p.tratto} />
        <path d="M84 112 Q104 150 112 228 M98 106 Q120 150 126 238 M112 110 Q130 160 136 240" fill="none" stroke={tono(c.secondario, -0.4)} strokeWidth="1.1" />
        <circle cx="76" cy="104" r="3.6" fill={p.luc(c.accento)} stroke="#3b2f2a" strokeWidth="0.8" />
        <Riflesso p={p} d="M72 120 Q68 180 66 240" larghezza={3} forza={0.6} />
      </g>
    ),
    braccio: ({ p, c, pelle, lato: l }) => (
      <g>
        <BraccioNudo p={p} l={l} pelle={pelle} da={150} />
        <path d={lato('M70 99 Q60 103 58 118 L57 154 L71 156 L74 124 Z', l)} fill={l === 'd' ? p.vel(c.secondario) : p.lin(c.principale)} {...p.tratto} />
        <path d={lato('M60 112 Q62 132 61 150', l)} fill="none" stroke={tono(c.principale, -0.25)} strokeWidth="0.9" />
      </g>
    ),
  },

  settecento: {
    corpo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Gambe p={p} sinistra={c.gambe} destra={c.gambe} />
          {/* culottes al ginocchio */}
          {coppia('M73 194 L100 199 L98 214 L96 300 Q88 305 79 300 L72 232 Z').map((d, i) => (
            <path key={i} d={d} fill={p.vel(tono(c.principale, -0.25))} {...p.tratto} />
          ))}
          {coppia('M79 296 Q88 301 96 296').map((d, i) => (
            <path key={`g${i}`} d={d} fill="none" stroke={c.secondario} strokeWidth="2" />
          ))}
          <Scarpe p={p} colore="#2b211d" fibbia="#e3b24f" />
          {/* panciotto */}
          <path d={BUSTO.replace('L127 198 L73 198', 'L129 212 L71 212')} fill={p.vel(c.secondario)} {...p.tratto} />
          {[112, 126, 140, 154, 168, 182, 196].map((y) => (
            <circle key={y} cx="100" cy={y} r="1.7" fill={p.luc('#e3b24f')} stroke="#3b2f2a" strokeWidth="0.5" />
          ))}
          {coppia('M78 190 L92 188 L92 194 L78 196 Z').map((d, i) => (
            <path key={`t${i}`} d={d} fill="none" stroke={tono(c.secondario, -0.35)} strokeWidth="1" />
          ))}
          {/* marsina lunga con falde */}
          {coppia('M69 98 Q82 93 91 97 L92 150 Q86 200 92 286 Q76 292 58 282 Q62 230 66 170 L64 112 Q64 102 69 98 Z').map((d, i) => (
            <path key={`m${i}`} d={d} fill={p.vel(c.principale)} {...p.tratto} />
          ))}
          {coppia('M66 205 L86 203 L86 213 L66 215 Z').map((d, i) => (
            <path key={`p${i}`} d={d} fill={p.lin(tono(c.principale, 0.08))} {...p.tratto} strokeWidth={0.9} />
          ))}
          {[112, 124, 136, 148, 160].map((y) => (
            <circle key={`b${y}`} cx="90" cy={y} r="1.6" fill="#e3b24f" />
          ))}
          {coppia('M76 230 Q80 260 78 284 M84 228 Q88 258 88 286').map((d, i) => (
            <path key={`f${i}`} d={d} fill="none" stroke={tono(c.principale, -0.4)} strokeWidth="1" />
          ))}
          {/* jabot di pizzo */}
          <path d="M93 92 Q100 132 107 92 Q106 112 100 122 Q94 112 93 92 Z" fill={p.lin(BIANCO)} {...p.tratto} strokeWidth={0.9} />
          <path d="M95 100 Q100 104 105 100 M95.5 108 Q100 112 104.5 108" fill="none" stroke="#cfc6b4" strokeWidth="0.8" />
          <Riflesso p={p} d="M70 110 Q66 180 64 270" larghezza={3} forza={0.6} />
          <BordoLuce p={p} d="M136 112 L134 170 Q138 230 142 282" />
        </g>
      ) : (
        <g>
          <path d="M68 168 Q100 158 132 168 L160 388 Q100 400 40 388 Z" fill={p.vel(ROSA)} {...p.tratto} />
          {[52, 66, 134, 148].map((x) => (
            <path key={x} d={`M${x + (100 - x) * 0.3} 178 Q${x} 290 ${x + (x - 100) * 0.12} 390`} fill="none" stroke={tono(ROSA, -0.3)} strokeWidth="1.1" />
          ))}
          <path d="M86 172 Q100 176 114 172 L126 388 Q100 394 74 388 Z" fill={p.vel(c.secondario)} {...p.tratto} />
          {[200, 240, 280, 320, 360].map((y) => (
            <path key={y} d={`M${86 - (y - 172) * 0.05} ${y} Q100 ${y + 6} ${114 + (y - 172) * 0.05} ${y}`} fill="none" stroke={tono(c.secondario, -0.25)} strokeWidth="1" />
          ))}
          <Scarpe p={p} colore="#8a5a34" />
          <path d={BUSTO.replace('L127 198 L73 198', 'L128 172 L72 172')} fill={p.vel(ROSA)} {...p.tratto} />
          <path d="M88 104 L100 170 L112 104 Z" fill={p.vel(c.secondario)} {...p.tratto} strokeWidth={0.9} />
          {[118, 134, 150].map((y) => (
            <path key={y} d={`M96 ${y} Q100 ${y - 4} 104 ${y} Q100 ${y + 4} 96 ${y} Z`} fill={tono(ROSA, -0.15)} />
          ))}
          <path d="M70 99 Q100 92 130 99 Q120 120 100 128 Q80 120 70 99 Z" fill={p.lin(BIANCO)} {...p.tratto} />
          <Riflesso p={p} d="M62 200 Q52 290 46 380" larghezza={4} forza={0.5} />
        </g>
      ),
    braccio: ({ p, taglio, c, pelle, lato: l }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Manica p={p} l={l} colore={c.principale} fino={218} velluto />
          <path d={lato('M50 192 L70 189 L69 220 L51 222 Z', l)} fill={p.vel(tono(c.principale, 0.12))} {...p.tratto} />
          <path d={lato('M51 220 Q57 228 69 220 L68 226 Q58 232 52 226 Z', l)} fill={BIANCO} stroke="#cfc6b4" strokeWidth="0.8" />
        </g>
      ) : (
        <g>
          <BraccioNudo p={p} l={l} pelle={pelle} da={168} />
          <path d={lato('M70 99 Q60 103 58 118 L57 176 L71 178 L74 124 Z', l)} fill={p.vel(ROSA)} {...p.tratto} />
          <path d={lato('M55 172 Q63 186 73 174 L72 188 Q63 196 55 186 Z', l)} fill={BIANCO} stroke="#cfc6b4" strokeWidth="0.8" />
        </g>
      ),
    copricapo: ({ p, taglio }) =>
      taglio === 'pantaloni' ? (
        <g>
          <path d="M74 30 Q76 10 100 8 Q124 10 126 30 Z" fill={p.vel('#2b211d')} {...p.tratto} />
          <path d="M56 32 Q100 2 144 32 Q132 22 100 26 Q68 22 56 32 Z" fill={p.vel('#2b211d')} {...p.tratto} />
          <path d="M57 32 Q100 4 143 32" fill="none" stroke="#e3b24f" strokeWidth="1.6" />
        </g>
      ) : (
        <g>
          <path d="M74 34 Q76 14 100 12 Q124 14 126 34 Q114 28 100 28 Q86 28 74 34 Z" fill={p.lin(BIANCO)} {...p.tratto} />
          {[78, 86, 94, 102, 110, 118].map((x) => (
            <circle key={x} cx={x + 2} cy={30 - Math.abs(x - 98) * 0.1} r="2" fill="none" stroke="#cfc6b4" strokeWidth="0.8" />
          ))}
          <path d="M96 13 Q100 8 104 13" fill="none" stroke={ROSA} strokeWidth="2.4" />
        </g>
      ),
  },

  ottocento: {
    corpo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Gambe p={p} sinistra={c.gambe} destra={c.gambe} />
          {coppia('M80 328 L96 328 L96 376 Q100 386 98 392 L70 393 Q66 391 70 386 Q76 382 81 378 Z').map((d, i) => (
            <path key={i} d={d} fill={p.luc('#2b211d')} {...p.tratto} />
          ))}
          {coppia('M80 328 L96 328 L96 334 L80 334 Z').map((d, i) => (
            <path key={`r${i}`} d={d} fill="#5a3a26" />
          ))}
          {/* gilet corto e doppiopetto */}
          <path d={BUSTO.replace('L127 198 L73 198', 'L130 172 L70 172')} fill={p.vel(c.secondario)} {...p.tratto} />
          {[118, 134, 150, 164].flatMap((y) => [92, 108].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#8a7a5a" />))}
          {/* frac verde con le code ai lati */}
          {coppia('M69 98 Q82 93 90 97 L88 168 L74 172 L70 300 Q62 298 58 292 L62 170 L64 112 Q64 102 69 98 Z').map((d, i) => (
            <path key={`f${i}`} d={d} fill={p.vel(c.principale)} {...p.tratto} />
          ))}
          {coppia('M80 96 L90 132 L86 98 Z').map((d, i) => (
            <path key={`v${i}`} d={d} fill={tono(c.principale, -0.25)} {...p.tratto} strokeWidth={0.9} />
          ))}
          <path d="M89 89 Q100 98 111 89 L111 104 Q100 111 89 104 Z" fill={p.lin(BIANCO)} {...p.tratto} strokeWidth={0.9} />
          <path d="M96 104 Q100 112 104 104" fill="none" stroke="#cfc6b4" strokeWidth="1" />
          <Riflesso p={p} d="M68 112 Q64 200 64 290" larghezza={2.6} forza={0.6} />
          <BordoLuce p={p} d="M136 112 L138 170 L142 292" />
        </g>
      ) : (
        <g>
          <path d="M74 126 Q100 120 126 126 L142 388 Q100 398 58 388 Z" fill={p.lin('#b9cfe4')} {...p.tratto} />
          {[78, 90, 100, 110, 122].map((x) => (
            <path key={x} d={`M${x + (100 - x) * 0.4} 134 Q${x} 260 ${x + (x - 100) * 0.6} 390`} fill="none" stroke={tono('#b9cfe4', -0.25)} strokeWidth="1" />
          ))}
          <Scarpe p={p} colore="#5a3a26" />
          <path d="M70 98 Q100 90 130 98 L131 128 Q100 134 69 128 Z" fill={p.lin('#b9cfe4')} {...p.tratto} />
          <path d="M84 100 Q100 112 116 100" fill="none" stroke={tono('#b9cfe4', -0.3)} strokeWidth="1" />
          <path d="M69 126 Q100 134 131 126" fill="none" stroke="#3f6690" strokeWidth="4" />
          <path d="M100 130 L94 146 M100 130 L106 146" stroke="#3f6690" strokeWidth="2" />
          <Riflesso p={p} d="M76 150 Q70 260 66 380" larghezza={4} forza={0.5} />
        </g>
      ),
    braccio: ({ p, taglio, c, pelle, lato: l }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Manica p={p} l={l} colore={c.principale} fino={224} velluto />
          <path d={lato('M52 220 Q58 226 66 224 L66 228 Q58 230 52 226 Z', l)} fill={BIANCO} />
        </g>
      ) : (
        <g>
          <BraccioNudo p={p} l={l} pelle={pelle} da={128} />
          <path d={lato('M56 150 L52 226 Q49 236 52 245 Q56 252 62 248 Q66 241 65 229 L68 152 Z', l)} fill={p.lin(BIANCO)} {...p.tratto} />
          <path d={lato('M70 99 Q56 101 55 116 Q56 128 66 130 Q74 126 74 116 Z', l)} fill={p.lin('#b9cfe4')} {...p.tratto} />
        </g>
      ),
    copricapo: ({ p, taglio, c }) =>
      taglio === 'pantaloni' ? (
        <g>
          <path d="M78 33 L80 -6 Q100 -10 120 -6 L122 33 Q100 38 78 33 Z" fill={p.vel('#241b17')} {...p.tratto} />
          <path d="M79 25 Q100 30 121 25 L121 31 Q100 36 79 31 Z" fill={tono(c.principale, -0.2)} />
          <path d="M64 31 Q100 42 136 31 Q138 37 131 39 Q100 47 69 39 Q62 37 64 31 Z" fill={p.vel('#241b17')} {...p.tratto} />
          <Riflesso p={p} d="M86 -4 L86 22" larghezza={2.4} forza={0.6} />
        </g>
      ) : (
        <g>
          <path d="M66 62 Q60 20 100 14 Q140 20 134 62 Q128 40 100 36 Q72 40 66 62 Z" fill={p.lin('#e8d3a0')} {...p.tratto} />
          {[24, 32, 40].map((y) => (
            <path key={y} d={`M${70 + (y - 24) * 0.2} ${y + 6} Q100 ${y - 4} ${130 - (y - 24) * 0.2} ${y + 6}`} fill="none" stroke="#c9b07a" strokeWidth="0.8" />
          ))}
          <path d="M68 46 Q100 34 132 46" fill="none" stroke="#3f6690" strokeWidth="3.5" />
          <path d="M70 56 Q78 82 94 86 M130 56 Q122 82 106 86" fill="none" stroke="#3f6690" strokeWidth="2" />
        </g>
      ),
  },
};
