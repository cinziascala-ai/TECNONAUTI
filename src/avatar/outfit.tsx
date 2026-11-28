// Registro degli outfit. Per aggiungerne uno nuovo:
//  1. aggiungi l'id in src/contenuti/elenchi.ts (OUTFIT)
//  2. aggiungi qui la sua voce con il disegno a livelli (corpo e copricapo)
// I colori sono in "colori": cambiandoli si ricolora tutto l'outfit.
import type { ReactNode } from 'react';
import type { IdOutfit } from '../contenuti/elenchi';
import { BUSTO, GAMBA_CORTA_DX, GAMBA_CORTA_SX, GAMBA_DX, GAMBA_SX, INCHIOSTRO, MANICA_DX, MANICA_SX, SCARPA_DX, SCARPA_SX, TRATTO, VESTE_LUNGA, specchia, tono } from './forme';
import { GambeNude } from './parti';

type Taglio = 'pantaloni' | 'veste';
export interface Colori {
  principale: string;
  secondario: string;
  accento: string;
  gambe: string;
  scarpe: string;
}
export interface DisegnoOutfit {
  nome: string;
  descrizione: string;
  colori: Colori;
  /** abiti del corpo (sotto la testa) */
  corpo: (p: { taglio: Taglio; colori: Colori; pelle: string }) => ReactNode;
  /** cappello o copricapo (sopra i capelli), se c'è */
  copricapo?: (p: { taglio: Taglio; colori: Colori }) => ReactNode;
}

const l = { stroke: INCHIOSTRO, strokeWidth: TRATTO, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const ombra = (d: string) => <path d={d} fill="#3b2f2a" opacity="0.1" stroke="none" />;

function Gambe({ colore, corte = false }: { colore: string; corte?: boolean }) {
  return (
    <g fill={colore} {...l}>
      <path d={corte ? GAMBA_CORTA_SX : GAMBA_SX} />
      <path d={corte ? GAMBA_CORTA_DX : GAMBA_DX} />
    </g>
  );
}
function Scarpe({ colore, fibbia }: { colore: string; fibbia?: string }) {
  return (
    <g {...l}>
      <path d={SCARPA_SX} fill={colore} />
      <path d={SCARPA_DX} fill={colore} />
      {fibbia && (
        <g fill={fibbia} strokeWidth={1.2}>
          <rect x="85" y="287" width="6" height="4" rx="1" />
          <rect x="109" y="287" width="6" height="4" rx="1" />
        </g>
      )}
    </g>
  );
}
function Maniche({ colore }: { colore: string }) {
  return (
    <g fill={colore} {...l}>
      <path d={MANICA_SX} />
      <path d={MANICA_DX} />
    </g>
  );
}

export const REGISTRO_OUTFIT: Record<IdOutfit, DisegnoOutfit> = {
  'contemporaneo-laboratorio': {
    nome: 'Laboratorio di oggi',
    descrizione: 'Camice bianco, maglietta e scarpe comode.',
    colori: { principale: '#fbfbf7', secondario: '#5b7fa3', accento: '#c8643b', gambe: '#3f5f86', scarpe: '#e9e2d0' },
    corpo: ({ taglio, colori }) => (
      <g>
        {taglio === 'pantaloni' ? <Gambe colore={colori.gambe} /> : <path d="M72 200 L68 250 Q100 258 132 250 L128 200 Z" fill={colori.secondario} {...l} />}
        {taglio === 'veste' && <GambeNude pelle="#7d8fa8" corte />}
        <Scarpe colore={colori.scarpe} />
        <path d={BUSTO} fill={colori.secondario} {...l} />
        {/* camice aperto */}
        <path d="M70 132 Q84 126 92 130 L90 236 Q76 238 64 234 Z" fill={colori.principale} {...l} />
        <path d={specchia('M70 132 Q84 126 92 130 L90 236 Q76 238 64 234 Z')} fill={colori.principale} {...l} />
        <path d="M92 130 L100 150 L108 130" fill="none" {...l} />
        <Maniche colore={colori.principale} />
        <rect x="114" y="160" width="11" height="12" rx="2" fill="none" {...l} strokeWidth={1.6} />
        <path d="M117 158 L117 165" stroke={colori.accento} strokeWidth="2.4" strokeLinecap="round" />
        {ombra('M64 234 L70 132 Q74 131 76 132 L74 236 Z')}
      </g>
    ),
  },
  rinascimento: {
    nome: 'Rinascimento',
    descrizione: 'Farsetto o gamurra, calze colorate e berretto di velluto.',
    colori: { principale: '#a8432f', secondario: '#d9a441', accento: '#3d5a80', gambe: '#3d5a80', scarpe: '#5a3a26' },
    corpo: ({ taglio, colori }) =>
      taglio === 'pantaloni' ? (
        <g>
          {/* calzebrache bicolori */}
          <path d={GAMBA_SX} fill={colori.gambe} {...l} />
          <path d={GAMBA_DX} fill={colori.secondario} {...l} />
          <Scarpe colore={colori.scarpe} />
          <path d="M68 130 Q100 122 132 130 L136 222 Q100 232 64 222 Z" fill={colori.principale} {...l} />
          <path d="M66 204 Q100 212 134 204" fill="none" stroke={colori.secondario} strokeWidth="5" />
          <path d="M100 132 L100 222" stroke={tono(colori.principale, -0.3)} strokeWidth="1.5" />
          {[146, 162, 178, 194].map((y) => (
            <circle key={y} cx="100" cy={y} r="2.2" fill={colori.secondario} stroke={INCHIOSTRO} strokeWidth="1" />
          ))}
          {/* maniche a sbuffo */}
          <g fill={colori.secondario} {...l}>
            <path d="M71 131 C56 132 52 150 58 160 C64 164 72 160 74 150 Z" />
            <path d={specchia('M71 131 C56 132 52 150 58 160 C64 164 72 160 74 150 Z')} />
          </g>
          <g fill={colori.principale} {...l}>
            <path d="M58 158 L56 205 Q63 210 70 206 L72 156 Z" />
            <path d={specchia('M58 158 L56 205 Q63 210 70 206 L72 156 Z')} />
          </g>
          {ombra('M64 222 L68 130 Q74 128 78 128 L76 226 Z')}
        </g>
      ) : (
        <g>
          <path d={VESTE_LUNGA} fill={colori.accento} {...l} />
          <path d="M70 178 Q100 172 130 178 L134 200 Q100 194 66 200 Z" fill={tono(colori.accento, -0.15)} stroke="none" />
          <Scarpe colore={colori.scarpe} />
          <path d={BUSTO} fill={colori.accento} {...l} />
          <path d="M86 134 L100 180 L114 134" fill={colori.secondario} {...l} />
          {[144, 154, 164].map((y) => (
            <path key={y} d={`M${90 + (y - 140) * 0.2} ${y} L${110 - (y - 140) * 0.2} ${y + 4} M${110 - (y - 140) * 0.2} ${y} L${90 + (y - 140) * 0.2} ${y + 4}`} stroke={INCHIOSTRO} strokeWidth="1" />
          ))}
          <Maniche colore={colori.principale} />
          <g fill={colori.secondario} {...l} strokeWidth={1.5}>
            <path d="M58 180 L70 182 L70 190 L57 188 Z" />
            <path d={specchia('M58 180 L70 182 L70 190 L57 188 Z')} />
          </g>
          {ombra('M54 291 L70 178 Q74 178 78 178 L66 296 Z')}
        </g>
      ),
    copricapo: ({ colori }) => (
      <g {...l}>
        <path d="M60 58 C62 36 86 28 104 30 C126 32 142 42 140 56 C130 62 72 64 60 58 Z" fill={tono(colori.principale, -0.25)} />
        <path d="M62 58 C80 64 120 64 140 56" fill="none" stroke={colori.secondario} strokeWidth="3" />
      </g>
    ),
  },
  'grecia-antica': {
    nome: 'Grecia antica',
    descrizione: 'Chitone di lino con cintura, mantello e sandali (Alessandria ellenistica).',
    colori: { principale: '#f3ead6', secondario: '#3f6690', accento: '#c98d1e', gambe: '#f3ead6', scarpe: '#8a5a34' },
    corpo: ({ taglio, colori, pelle }) => (
      <g>
        {taglio === 'pantaloni' ? (
          <>
            <GambeNude pelle={pelle} corte={false} />
            <path d="M66 130 Q100 122 134 130 L142 246 Q100 256 58 246 Z" fill={colori.principale} {...l} />
            {[80, 92, 108, 120].map((x) => (
              <path key={x} d={`M${x} 206 L${x + (x - 100) * 0.15} 248`} stroke={tono(colori.principale, -0.18)} strokeWidth="1.3" />
            ))}
          </>
        ) : (
          <path d="M66 130 Q100 122 134 130 L146 291 Q100 301 54 291 Z" fill={colori.principale} {...l} />
        )}
        {/* sandali */}
        <g {...l} fill={colori.scarpe} strokeWidth={1.6}>
          <path d="M77 292 Q88 289 99 292 L99 297 Q88 299 77 297 Z" />
          <path d={specchia('M77 292 Q88 289 99 292 L99 297 Q88 299 77 297 Z')} />
          <path d="M82 286 L88 292 L94 286 M106 286 L112 292 L118 286" fill="none" />
        </g>
        <path d="M68 200 Q100 208 132 200" fill="none" stroke={colori.accento} strokeWidth="4" />
        {/* braccia scoperte con maniche corte */}
        <g fill={colori.principale} {...l}>
          <path d="M71 131 C60 134 56 146 56 158 L70 160 L74 140 Z" />
          <path d={specchia('M71 131 C60 134 56 146 56 158 L70 160 L74 140 Z')} />
        </g>
        <g fill={pelle} {...l}>
          <path d="M56 158 L56 206 Q63 210 70 206 L70 160 Z" />
          <path d={specchia('M56 158 L56 206 Q63 210 70 206 L70 160 Z')} />
        </g>
        {/* mantello (himation) drappeggiato */}
        <path d="M74 130 Q96 126 128 138 L136 230 Q120 236 108 226 Q100 186 74 150 Z" fill={colori.secondario} {...l} />
        <path d="M84 140 Q104 160 112 220 M96 134 Q118 156 124 228" fill="none" stroke={tono(colori.secondario, -0.25)} strokeWidth="1.3" />
        <circle cx="76" cy="136" r="3.5" fill={colori.accento} stroke={INCHIOSTRO} strokeWidth="1.2" />
      </g>
    ),
  },
  settecento: {
    nome: 'Settecento',
    descrizione: 'Marsina con panciotto, calze bianche e tricorno; oppure abito con ampia gonna.',
    colori: { principale: '#3f6690', secondario: '#f2d9a2', accento: '#fbfbf7', gambe: '#fbfbf7', scarpe: '#2b211d' },
    corpo: ({ taglio, colori }) =>
      taglio === 'pantaloni' ? (
        <g>
          <path d={GAMBA_SX} fill={colori.gambe} {...l} />
          <path d={GAMBA_DX} fill={colori.gambe} {...l} />
          {/* culottes al ginocchio */}
          <g fill={tono(colori.principale, -0.2)} {...l}>
            <path d="M74 203 L76 246 Q87 250 98 246 L99.5 210 Z" />
            <path d={specchia('M74 203 L76 246 Q87 250 98 246 L99.5 210 Z')} />
          </g>
          <Scarpe colore={colori.scarpe} fibbia="#d9a441" />
          <path d={BUSTO} fill={colori.secondario} {...l} />
          {[150, 165, 180, 195].map((y) => <circle key={y} cx="100" cy={y} r="1.8" fill="#c98d1e" stroke={INCHIOSTRO} strokeWidth="0.8" />)}
          {/* marsina lunga e aperta */}
          <path d="M70 131 Q84 127 90 132 L88 186 Q82 220 84 252 Q70 254 60 246 Z" fill={colori.principale} {...l} />
          <path d={specchia('M70 131 Q84 127 90 132 L88 186 Q82 220 84 252 Q70 254 60 246 Z')} fill={colori.principale} {...l} />
          <Maniche colore={colori.principale} />
          <g fill={tono(colori.principale, 0.3)} {...l} strokeWidth={1.5}>
            <path d="M55 192 L71 192 L70 206 L56 205 Z" />
            <path d={specchia('M55 192 L71 192 L70 206 L56 205 Z')} />
          </g>
          {/* jabot */}
          <path d="M94 128 Q100 150 106 128 Q104 142 100 148 Q96 142 94 128 Z" fill={colori.accento} {...l} strokeWidth={1.5} />
          {ombra('M60 246 L70 131 Q73 130 76 130 L72 250 Z')}
        </g>
      ) : (
        <g>
          <path d="M68 178 Q100 170 132 178 L158 292 Q100 304 42 292 Z" fill="#e9b4b0" {...l} />
          <path d="M88 180 L80 292 M112 180 L120 292" stroke={tono('#e9b4b0', -0.2)} strokeWidth="1.3" />
          <path d="M84 180 Q100 186 116 180 L124 292 Q100 298 76 292 Z" fill={colori.secondario} {...l} />
          <Scarpe colore="#8a5a34" />
          <path d={BUSTO} fill="#e9b4b0" {...l} />
          {/* fichu sulle spalle */}
          <path d="M72 132 Q100 126 128 132 Q118 150 100 160 Q82 150 72 132 Z" fill={colori.accento} {...l} />
          <g fill="#e9b4b0" {...l}>
            <path d="M71 133 C62 137 58 150 57 170 L58 182 L72 182 L72 168 Z" />
            <path d={specchia('M71 133 C62 137 58 150 57 170 L58 182 L72 182 L72 168 Z')} />
          </g>
          <g fill={colori.accento} {...l} strokeWidth={1.5}>
            <path d="M56 180 Q64 190 73 180 L72 192 Q64 198 56 192 Z" />
            <path d={specchia('M56 180 Q64 190 73 180 L72 192 Q64 198 56 192 Z')} />
          </g>
          <path d="M70 192 L70 206 Q63 210 56 205 L56 192" fill="#f0d2cc" {...l} />
          <path d={specchia('M70 192 L70 206 Q63 210 56 205 L56 192')} fill="#f0d2cc" {...l} />
        </g>
      ),
    copricapo: ({ taglio, colori }) =>
      taglio === 'pantaloni' ? (
        <g {...l}>
          <path d="M56 54 Q100 22 144 54 Q130 44 100 46 Q70 44 56 54 Z" fill="#2b211d" />
          <path d="M70 50 Q72 30 100 28 Q128 30 130 50 Z" fill="#2b211d" />
          <path d="M56 54 Q100 64 144 54" fill="none" stroke={colori.secondario} strokeWidth="2" />
        </g>
      ) : (
        <g {...l}>
          <path d="M70 52 Q72 36 100 34 Q128 36 130 52 Q116 46 100 46 Q84 46 70 52 Z" fill={colori.accento} />
          <path d="M74 46 Q100 40 126 46" fill="none" stroke="#e9b4b0" strokeWidth="3" />
        </g>
      ),
  },
  ottocento: {
    nome: 'Inizio Ottocento',
    descrizione: 'Redingote, gilet, cravatta bianca e cilindro; oppure abito a vita alta.',
    colori: { principale: '#4a5d3f', secondario: '#e8d8b0', accento: '#fbfbf7', gambe: '#d8ccb0', scarpe: '#2b211d' },
    corpo: ({ taglio, colori }) =>
      taglio === 'pantaloni' ? (
        <g>
          <Gambe colore={colori.gambe} />
          {/* stivali */}
          <g fill={colori.scarpe} {...l}>
            <path d="M78 262 L79 289 Q88 293 97 289 L97.5 262 Z" />
            <path d={specchia('M78 262 L79 289 Q88 293 97 289 L97.5 262 Z')} />
          </g>
          <Scarpe colore={colori.scarpe} />
          <path d={BUSTO} fill={colori.secondario} {...l} />
          <path d="M70 131 Q84 127 92 133 L90 182 L84 236 Q72 238 62 232 Z" fill={colori.principale} {...l} />
          <path d={specchia('M70 131 Q84 127 92 133 L90 182 L84 236 Q72 238 62 232 Z')} fill={colori.principale} {...l} />
          {/* bavero alto */}
          <path d="M80 128 L92 150 L90 130 Z M120 128 L108 150 L110 130 Z" fill={tono(colori.principale, -0.25)} {...l} strokeWidth={1.5} />
          <Maniche colore={colori.principale} />
          <path d="M90 126 Q100 134 110 126 L108 140 Q100 146 92 140 Z" fill={colori.accento} {...l} strokeWidth={1.6} />
          {ombra('M62 232 L70 131 Q73 130 76 130 L72 236 Z')}
        </g>
      ) : (
        <g>
          <path d="M72 156 Q100 150 128 156 L140 292 Q100 300 60 292 Z" fill="#b9cfe4" {...l} />
          <path d="M88 160 L84 292 M112 160 L116 292" stroke={tono('#b9cfe4', -0.2)} strokeWidth="1.2" />
          <Scarpe colore="#5a3a26" />
          <path d="M70 132 Q100 124 130 132 L130 158 Q100 164 70 158 Z" fill="#b9cfe4" {...l} />
          <path d="M70 156 Q100 162 130 156" fill="none" stroke="#3f6690" strokeWidth="4" />
          {/* manica corta a sbuffo */}
          <g fill="#b9cfe4" {...l}>
            <path d="M71 131 C58 132 54 148 60 156 C66 160 74 154 74 146 Z" />
            <path d={specchia('M71 131 C58 132 54 148 60 156 C66 160 74 154 74 146 Z')} />
          </g>
          {/* guanti lunghi */}
          <g fill={colori.accento} {...l}>
            <path d="M58 156 L56 205 Q63 210 70 206 L71 154 Z" />
            <path d={specchia('M58 156 L56 205 Q63 210 70 206 L71 154 Z')} />
          </g>
        </g>
      ),
    copricapo: ({ taglio, colori }) =>
      taglio === 'pantaloni' ? (
        <g {...l}>
          <path d="M60 52 Q100 60 140 52 Q142 58 136 60 Q100 66 64 60 Q58 58 60 52 Z" fill="#2b211d" />
          <path d="M74 54 L76 14 Q100 8 124 14 L126 54 Q100 60 74 54 Z" fill="#2b211d" />
          <path d="M75 46 Q100 52 125 46" fill="none" stroke={colori.principale} strokeWidth="3" />
        </g>
      ) : (
        <g {...l}>
          <path d="M60 70 Q58 34 100 30 Q142 34 140 70 Q132 52 100 50 Q68 52 60 70 Z" fill="#f2d9a2" />
          <path d="M70 52 Q100 44 130 52" fill="none" stroke="#3f6690" strokeWidth="3" />
          <path d="M66 70 Q60 84 70 96 M134 70 Q140 84 130 96" fill="none" stroke="#3f6690" strokeWidth="2" />
        </g>
      ),
  },
};

export function disegnoOutfit(id: string | undefined): DisegnoOutfit {
  return REGISTRO_OUTFIT[(id ?? '') as IdOutfit] ?? REGISTRO_OUTFIT['contemporaneo-laboratorio'];
}
