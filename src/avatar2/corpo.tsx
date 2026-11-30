// Parti del corpo dell'avatar semi-realistico (coordinate 200 × 410, asse centrale x = 100).
// Proporzioni di un ragazzo o una ragazza di 12 anni: circa 6 teste e mezzo di altezza.
import { specchia, tono } from '../avatar/forme';
import type { DatiAvatar } from '../stato/profilo';
import { BordoLuce, Ombra, Riflesso, type Pittore } from './pittore';

export type Espressione = 'neutro' | 'sorriso' | 'stupore' | 'concentrazione' | 'gioia';

// ---------- forme condivise ----------
export const BUSTO = 'M70 98 Q100 90 130 98 Q136 102 135 112 L131 160 Q130 180 127 198 L73 198 Q70 180 69 160 L65 112 Q64 102 70 98 Z';
export const BRACCIO_SX = 'M70 99 Q60 103 58 118 L54 172 L52 226 L64 229 L68 174 L74 124 Z';
export const BRACCIO_DX = specchia(BRACCIO_SX);
export const GAMBA_SX = 'M73 194 L100 199 L98 214 L96 296 L95 378 Q88 381 81 378 L79 298 L72 232 Z';
export const GAMBA_DX = specchia(GAMBA_SX);
export const GAMBA_NUDA_SX = 'M77 200 L99 204 L96 296 L95 378 L82 378 L79 298 Z';
export const VESTE_LUNGA = 'M72 168 Q100 160 128 168 L146 384 Q100 396 54 384 Z';
const VOLTO = 'M78 46 Q78 21 100 19 Q122 21 122 46 Q122 62 116 72 Q109 81 100 81 Q91 81 84 72 Q78 62 78 46 Z';

export function Collo({ p, pelle }: { p: Pittore; pelle: string }) {
  return (
    <g>
      <path d="M92 72 L92 95 Q100 100 108 95 L108 72 Z" fill={p.lin(tono(pelle, -0.06))} {...p.tratto} />
      <Ombra p={p} d="M92 74 Q100 88 108 74 L108 86 Q100 93 92 86 Z" forza={1.3} />
    </g>
  );
}

export function Mano({ p, pelle, lato }: { p: Pittore; pelle: string; lato: 's' | 'd' }) {
  const t = (d: string) => (lato === 'd' ? specchia(d) : d);
  return (
    <g>
      <path d={t('M51 224 Q49 236 52 245 Q56 252 62 248 Q66 241 65 229 Z')} fill={p.lin(pelle)} {...p.tratto} />
      <path d={t('M64 231 Q69 234 67 241')} fill="none" {...p.tratto} strokeWidth={1} />
    </g>
  );
}

export function BracciaNude({ p, pelle }: { p: Pittore; pelle: string }) {
  return (
    <g>
      {[BRACCIO_SX, BRACCIO_DX].map((d, i) => (
        <path key={i} d={d} fill={p.lin(pelle)} {...p.tratto} />
      ))}
    </g>
  );
}

export function GambeNude({ p, pelle, da = 200 }: { p: Pittore; pelle: string; da?: number }) {
  const d = GAMBA_NUDA_SX.replace('M77 200 L99 204', `M77 ${da} L99 ${da + 4}`);
  return (
    <g>
      {[d, specchia(d)].map((x, i) => (
        <path key={i} d={x} fill={p.lin(pelle)} {...p.tratto} />
      ))}
      <Ombra p={p} d="M84 290 Q89 296 95 290" forza={0.8} />
    </g>
  );
}

// ---------- testa e volto ----------

export function Testa({ p, pelle }: { p: Pittore; pelle: string }) {
  const orecchio = 'M79 45 Q71 43 71 52 Q71 62 80 63 Z';
  return (
    <g>
      {[orecchio, specchia(orecchio)].map((d, i) => (
        <g key={i}>
          <path d={d} fill={p.lin(tono(pelle, -0.04))} {...p.tratto} />
          <path d={i ? 'M124 49 Q127 52 125 57' : 'M76 49 Q73 52 75 57'} fill="none" stroke={tono(pelle, -0.3)} strokeWidth="1" />
        </g>
      ))}
      <path d={VOLTO} fill={p.rad(pelle)} {...p.tratto} />
      <Ombra p={p} d="M117 38 Q123 50 120 63 Q115 76 104 80 Q114 69 116 56 Z" forza={0.7} />
      <BordoLuce p={p} d="M121 40 Q122 58 116 70" />
      <ellipse cx="88" cy="64" rx="6" ry="3.6" fill="#e8907f" opacity="0.26" />
      <ellipse cx="112" cy="64" rx="6" ry="3.6" fill="#e8907f" opacity="0.26" />
      <path d="M101 50 Q103.5 58 103.5 62" fill="none" stroke={tono(pelle, -0.3)} strokeWidth="1.1" opacity="0.7" />
      <path d="M96.5 63.5 Q100 66 103.5 63.5" fill="none" stroke={tono(pelle, -0.35)} strokeWidth="1.2" />
      <ellipse cx="99.4" cy="60.2" rx="1.2" ry="1.8" fill="#fff" opacity={p.luce.riflesso * 0.45} />
      <Ombra p={p} d="M84 72 Q92 81 100 81 Q108 81 116 72 Q110 78 100 79 Q90 78 84 72 Z" forza={0.9} />
      <Riflesso p={p} d="M86 30 Q92 25 100 24" larghezza={3} forza={0.5} />
    </g>
  );
}

const OCCHIO: Record<DatiAvatar['occhiForma'], string> = {
  tondi: 'M84.5 52 Q90.5 45.5 96.5 52 Q90.5 57.5 84.5 52 Z',
  mandorla: 'M84.5 52.5 Q90 47.5 96.8 51 Q91 55.6 84.5 52.5 Z',
  sorridenti: 'M84.5 52 Q90.5 46.5 96.5 52 Q90.5 54.6 84.5 52 Z',
};
const PALPEBRA = 'M84.5 52 Q90.5 46 96.5 51.6';

function Occhio({ p, avatar, espr, uid, destro }: { p: Pittore; avatar: DatiAvatar; espr: Espressione; uid: string; destro: boolean }) {
  const t = (d: string) => (destro ? specchia(d) : d);
  const cx = destro ? 109.5 : 90.5;
  if (espr === 'gioia') return <path d={t('M84.5 53 Q90.5 47 96.5 53')} fill="none" {...p.tratto} strokeWidth={2.2} />;
  const forma = t(OCCHIO[avatar.occhiForma]);
  const clip = `${uid}-occhio-${destro ? 'd' : 's'}`;
  const scala = espr === 'stupore' ? 1.16 : 1;
  return (
    <g transform={`translate(${cx} 52) scale(${scala}) translate(${-cx} -52)`}>
      <defs>
        <clipPath id={clip}>
          <path d={forma} />
        </clipPath>
        <radialGradient id={`${clip}-iride`} cx="0.5" cy="0.62" r="0.6">
          <stop offset="0" stopColor={tono(avatar.occhiColore, 0.45)} />
          <stop offset="0.6" stopColor={avatar.occhiColore} />
          <stop offset="1" stopColor={tono(avatar.occhiColore, -0.55)} />
        </radialGradient>
      </defs>
      <path d={forma} fill="#fbf7f2" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={cx} cy="52.3" r="3.5" fill={`url(#${clip}-iride)`} />
        <circle cx={cx} cy="52.3" r="1.5" fill="#120c0a" />
        <circle cx={cx + 1.2} cy="50.9" r="1" fill="#fff" />
        <circle cx={cx - 1} cy="53.6" r="0.5" fill="#fff" opacity="0.7" />
        <path d={t('M84 50 Q90.5 46 97 50 L97 48 L84 48 Z')} fill="#000" opacity="0.12" />
        {espr === 'concentrazione' && <path d={t('M84 52 Q90.5 45 97 51.6 Q90.5 49.6 84 52 Z')} fill={tono(avatar.pelle, -0.08)} />}
        {/* palpebra per il battito delle ciglia */}
        <path d={forma} fill={tono(avatar.pelle, -0.08)} className="av-palpebra" style={{ animationDelay: destro ? '0.02s' : '0s' }} />
      </g>
      <path d={espr === 'concentrazione' ? t('M84.5 52 Q90.5 49.6 96.5 51.6') : t(PALPEBRA)} fill="none" {...p.tratto} strokeWidth={1.9} />
      <path d={t('M85.2 51.4 L82.6 49.9')} fill="none" {...p.tratto} strokeWidth={1.2} />
      {espr !== 'concentrazione' && <path d={t('M85.8 48.6 Q90.5 44.6 95.4 48.2')} fill="none" stroke={tono(avatar.pelle, -0.25)} strokeWidth="0.8" opacity="0.8" />}
      <path d={t('M86 54.4 Q90.5 56.6 95 54.4')} fill="none" stroke={tono(avatar.pelle, -0.28)} strokeWidth="0.7" opacity="0.7" />
    </g>
  );
}

const SOPRACCIGLIA: Record<Espressione, string> = {
  neutro: 'M84 44.5 Q90 41.5 96 43.6',
  sorriso: 'M84.5 45.2 Q89.5 41.6 95.8 43.4',
  stupore: 'M84 41 Q90 37 96 39.6',
  concentrazione: 'M84 43 Q90 42.6 96.6 45.4',
  gioia: 'M84 43.6 Q90 40 96 42.6',
};

function Bocca({ p, pelle, espr }: { p: Pittore; pelle: string; espr: Espressione }) {
  const labbro = tono(pelle, -0.42);
  switch (espr) {
    case 'stupore':
      return <ellipse cx="100" cy="71.5" rx="2.8" ry="3.4" fill="#6b2f2a" stroke={labbro} strokeWidth="0.8" />;
    case 'concentrazione':
      return <path d="M95.5 71 Q100 71.6 104.5 70.2" fill="none" stroke={labbro} strokeWidth="1.5" strokeLinecap="round" />;
    case 'gioia':
      return (
        <g>
          <path d="M92.5 68.4 Q100 69.6 107.5 68.4 Q105.4 77 100 77 Q94.6 77 92.5 68.4 Z" fill="#6b2a26" stroke={labbro} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M94 69 Q100 70.2 106 69 L105.4 70.8 Q100 71.8 94.6 70.8 Z" fill="#fff" />
          <ellipse cx="100" cy="74.8" rx="3.6" ry="1.8" fill="#d0685f" />
        </g>
      );
    case 'neutro':
      return <path d="M95 70.4 Q100 72 105 70.4" fill="none" stroke={labbro} strokeWidth="1.5" strokeLinecap="round" />;
    default:
      return (
        <g>
          <path d="M93.6 69.6 Q100 74.6 106.4 69.6" fill="none" stroke={labbro} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M97 73.6 Q100 74.6 103 73.6" fill="none" stroke="#fff" strokeWidth="0.8" opacity={p.luce.riflesso} />
        </g>
      );
  }
}

export function Volto({ p, avatar, espr, uid, lentiggini, adulto }: { p: Pittore; avatar: DatiAvatar; espr: Espressione; uid: string; lentiggini?: boolean; adulto?: boolean }) {
  const sopr = SOPRACCIGLIA[espr];
  return (
    <g>
      <Occhio p={p} avatar={avatar} espr={espr} uid={uid} destro={false} />
      <Occhio p={p} avatar={avatar} espr={espr} uid={uid} destro />
      {adulto && (
        <g fill="none" stroke={tono(avatar.pelle, -0.32)} strokeWidth="0.8" opacity="0.75" strokeLinecap="round">
          <path d="M94 64.5 Q91.5 68.5 93 72.5" />
          <path d="M106 64.5 Q108.5 68.5 107 72.5" />
          <path d="M86 55.5 Q88 57 90.5 57" />
          <path d="M114 55.5 Q112 57 109.5 57" />
          <path d="M92 38.5 Q100 37 108 38.5" opacity="0.5" />
        </g>
      )}
      <g fill="none" stroke={tono(avatar.capelliColore, -0.15)} strokeWidth={adulto ? 3 : 2.4} strokeLinecap="round">
        <path d={sopr} />
        <path d={specchia(sopr)} />
      </g>
      {lentiggini && (
        <g fill={tono(avatar.pelle, -0.35)} opacity="0.55">
          {[[86, 60], [89, 62], [92, 59.5], [84, 63], [114, 60], [111, 62], [108, 59.5], [116, 63], [95, 61], [105, 61]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="0.75" />
          ))}
        </g>
      )}
      {espr === 'gioia' && (
        <g opacity="0.35">
          <ellipse cx="87" cy="62" rx="5.5" ry="3" fill="#e8907f" />
          <ellipse cx="113" cy="62" rx="5.5" ry="3" fill="#e8907f" />
        </g>
      )}
      <Bocca p={p} pelle={avatar.pelle} espr={espr} />
    </g>
  );
}

export function Barba({ p, colore }: { p: Pittore; colore: string }) {
  return (
    <g>
      <path d="M79 54 Q80 80 100 88 Q120 80 121 54 Q117 68 108 70.5 Q100 67.5 92 70.5 Q83 68 79 54 Z" fill={p.lin(colore)} {...p.tratto} />
      <path d="M91 68.5 Q100 64.5 109 68.5 Q104 70.5 100 69 Q96 70.5 91 68.5 Z" fill={p.lin(tono(colore, -0.1))} />
      <path d="M95 72.5 Q100 75 105 72.5" fill="none" stroke="#6b2a26" strokeWidth="1.4" strokeLinecap="round" />
      {[86, 92, 100, 108, 114].map((x) => (
        <path key={x} d={`M${x} 74 Q${x + (x - 100) * 0.05} 80 ${x + (x - 100) * 0.1} 84`} fill="none" stroke={tono(colore, -0.3)} strokeWidth="0.8" opacity="0.6" />
      ))}
    </g>
  );
}

// ---------- capelli ----------

function Ciocche({ p, colore, linee, riflesso }: { p: Pittore; colore: string; linee: string[]; riflesso?: string }) {
  return (
    <g>
      {linee.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={tono(colore, -0.32)} strokeWidth="1" opacity="0.75" strokeLinecap="round" />
      ))}
      {riflesso && <Riflesso p={p} d={riflesso} larghezza={2.6} forza={0.9} />}
    </g>
  );
}

export function CapelliDietro({ p, avatar }: { p: Pittore; avatar: DatiAvatar }) {
  const c = avatar.capelliColore;
  const f = p.luc(tono(c, -0.08));
  switch (avatar.capelliForma) {
    case 'lunghi':
      return <path d="M74 40 Q67 92 72 152 Q100 162 128 152 Q133 92 126 40 Q120 17 100 15 Q80 17 74 40 Z" fill={f} {...p.tratto} />;
    case 'caschetto':
      return <path d="M73 42 Q69 78 76 87 Q100 91 124 87 Q131 78 127 42 Q122 15 100 14 Q78 15 73 42 Z" fill={f} {...p.tratto} />;
    case 'raccolti':
      return (
        <g>
          <circle cx="100" cy="12" r="11.5" fill={p.rad(c)} {...p.tratto} />
          <path d="M92 9 Q100 4 108 9 M91 15 Q100 20 109 15" fill="none" stroke={tono(c, -0.3)} strokeWidth="1" />
        </g>
      );
    case 'coda':
      return (
        <g>
          <path d="M114 22 Q134 30 132 62 Q130 92 124 118 Q120 128 116 118 Q120 90 118 60 Q116 36 106 26 Z" fill={f} {...p.tratto} />
          <path d="M120 40 Q126 70 120 112" fill="none" stroke={tono(c, -0.3)} strokeWidth="1" />
          <path d="M77 46 Q75 26 100 16 Q125 26 123 46 Z" fill={tono(c, -0.1)} />
        </g>
      );
    case 'treccia':
      return <path d="M77 46 Q75 26 100 16 Q125 26 123 46 Z" fill={tono(c, -0.1)} />;
    case 'ondulati':
      return <path d="M74 40 Q66 70 72 100 Q78 112 70 122 Q88 128 100 124 Q112 128 130 122 Q122 112 128 100 Q134 70 126 40 Q120 16 100 14 Q80 16 74 40 Z" fill={f} {...p.tratto} />;
    case 'afro':
      return <path d="M60 54 Q52 22 78 6 Q100 -6 122 6 Q148 22 140 54 Q144 76 128 86 L72 86 Q56 76 60 54 Z" fill={p.rad(tono(c, -0.1))} {...p.tratto} />;
    case 'ricci':
      return <path d="M70 56 Q63 30 82 17 Q100 5 118 17 Q137 30 130 56 Q133 72 124 79 L76 79 Q67 72 70 56 Z" fill={p.rad(tono(c, -0.12))} {...p.tratto} />;
    default:
      return <path d="M77 46 Q75 26 100 16 Q125 26 123 46 Z" fill={tono(c, -0.1)} />;
  }
}

export function CapelliDavanti({ p, avatar }: { p: Pittore; avatar: DatiAvatar }) {
  const c = avatar.capelliColore;
  const f = p.luc(c);
  switch (avatar.capelliForma) {
    case 'rasati':
      return (
        <g>
          <path d="M77 45 Q76 22 100 18 Q124 22 123 45 Q118 32 100 30 Q82 32 77 45 Z" fill={f} opacity="0.85" {...p.tratto} strokeWidth={0.9} />
          <Ciocche p={p} colore={c} linee={['M84 30 L85 33', 'M92 26 L93 29', 'M100 24 L100 27', 'M108 26 L107 29', 'M116 30 L115 33']} riflesso="M88 25 Q98 21 110 23" />
        </g>
      );
    case 'ricci': {
      const riccioli: [number, number, number][] = [[80, 34, 8], [86, 25, 9], [97, 20, 9.5], [109, 21, 9.5], [118, 28, 9], [123, 39, 7.5], [76, 44, 6.5], [90, 33, 7], [104, 30, 7], [114, 35, 6.5]];
      return (
        <g>
          {riccioli.map(([x, y, r]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={r} fill={p.rad(c)} {...p.tratto} strokeWidth={1} />
              <path d={`M${x - r * 0.5} ${y - r * 0.2} Q${x} ${y - r * 0.7} ${x + r * 0.5} ${y - r * 0.2}`} fill="none" stroke="#fff" strokeWidth="1.2" opacity={p.luce.riflesso * 0.8} />
            </g>
          ))}
        </g>
      );
    }
    case 'caschetto':
      // caschetto: frangia dritta e lati che arrivano alla mascella, senza staccarsi dalla testa
      return (
        <g>
          <path d="M100 14 Q127 16 127 46 Q128 70 126 88 Q121 91 116 88 Q121 77 121.5 64 Q122 52 120 43 Q110 40 100 41 Q90 40 80 43 Q78 52 78.5 64 Q79 77 84 88 Q79 91 74 88 Q72 70 73 46 Q73 16 100 14 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M86 41 L86 24', 'M93 41 L93 18', 'M100 41 L100 16', 'M107 41 L107 18', 'M114 41 L114 24', 'M76.5 50 Q75.5 70 78 86', 'M123.5 50 Q124.5 70 122 86']} riflesso="M84 24 Q100 15 116 23" />
        </g>
      );
    case 'lunghi':
      // lunghi lisci: dalla riga in mezzo la massa scende lungo il viso (sopra le orecchie) fino alle spalle
      return (
        <g>
          <path d="M100 24 Q92 28 86 33 Q80 39 79.5 50 Q79 62 82 70 Q85 78 87 90 Q88 112 85 146 L74 150 Q77 120 74 96 Q70 76 71 54 Q71 24 100 15 Q129 24 129 54 Q130 76 126 96 Q123 120 126 150 L115 146 Q112 112 113 90 Q115 78 118 70 Q121 62 120.5 50 Q120 39 114 33 Q108 28 100 24 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M100 24 Q90 33 82 50', 'M100 24 Q110 33 118 50', 'M77 70 Q80 104 78 142', 'M123 70 Q120 104 122 142', 'M74 60 Q73 80 76 100']} riflesso="M84 30 Q92 21 100 18" />
        </g>
      );
    case 'coda':
      return (
        <g>
          <path d="M76 50 Q74 22 100 16 Q126 22 124 50 Q120 34 108 28 Q100 27 92 29 Q80 34 76 50 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M82 40 Q90 28 104 22', 'M118 40 Q112 28 104 22', 'M92 32 Q100 24 110 22']} riflesso="M86 28 Q96 20 108 20" />
          <path d="M111 23 Q115 21 117 25" fill="none" stroke="#c4602f" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'treccia':
      return (
        <g>
          <path d="M77 48 Q75 22 100 17 Q125 22 123 48 Q118 32 100 29 Q82 32 77 48 Z" fill={f} {...p.tratto} />
          <path d="M100 17 L100 30" fill="none" stroke={tono(c, -0.35)} strokeWidth="1" />
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <ellipse key={k} cx={80 - k * 0.6 + (k % 2 ? 2 : -2)} cy={62 + k * 13} rx="6.5" ry="8" fill={p.rad(c)} {...p.tratto} strokeWidth={0.9} />
          ))}
          <path d="M78 150 Q76 160 80 166" fill="none" stroke={tono(c, -0.3)} strokeWidth="2" />
          <circle cx="79" cy="148" r="3" fill="#c4602f" />
          <Ciocche p={p} colore={c} linee={['M84 40 Q90 26 100 20', 'M116 40 Q110 26 100 20']} riflesso="M86 30 Q94 22 104 21" />
        </g>
      );
    case 'ondulati':
      // ondulati: ciuffo laterale e onde che scendono lungo il viso fino alle spalle, tutto in un pezzo
      return (
        <g>
          <path d="M100 15 Q128 20 128 52 Q130 62 128 72 Q124 82 127 92 Q130 102 125 112 L115 110 Q119 104 117 96 Q114 86 118 76 Q121 68 121 58 Q121 46 116 36 Q106 40 98 33 Q90 40 82 38 Q79 44 79 56 Q79 68 82 76 Q86 86 83 96 Q81 104 85 110 L75 112 Q70 102 73 92 Q76 82 72 72 Q70 62 72 52 Q72 20 100 15 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M88 22 Q94 30 98 33', 'M106 20 Q110 28 116 36', 'M76 56 Q75 66 78 74 Q81 84 79 96', 'M124 56 Q125 66 122 74 Q119 84 121 96']} riflesso="M84 26 Q98 17 114 21" />
        </g>
      );
    case 'afro': {
      // afro: una massa tonda che copre tutta la testa, con riccioli fitti in superficie
      const contorno: [number, number][] = [];
      for (let k = 0; k <= 16; k++) {
        const a = Math.PI * (1.04 - (k / 16) * 1.08);
        contorno.push([100 + Math.cos(a) * 37, 34 - Math.sin(a) * 30]);
      }
      const ricci: [number, number][] = [];
      for (let k = 0; k < 46; k++) {
        const x = 70 + ((k * 37) % 61), y = 8 + ((k * 23) % 34);
        const dentro = ((x - 100) / 34) ** 2 + ((y - 32) / 27) ** 2 < 1 && (y < 36 || Math.abs(x - 100) > 27);
        if (dentro) ricci.push([x, y]);
      }
      return (
        <g>
          <path d="M64 60 Q56 34 70 20 Q84 4 100 4 Q116 4 130 20 Q144 34 136 60 Q133 50 126 44 Q120 38 112 37 Q100 33 88 37 Q80 38 74 44 Q67 50 64 60 Z" fill={p.rad(c)} {...p.tratto} />
          {contorno.map(([x, y], k) => (
            <circle key={`b${k}`} cx={x} cy={y} r="4.6" fill={p.rad(c)} />
          ))}
          {ricci.map(([x, y], k) => (
            <path key={`r${k}`} d={`M${x - 2.2} ${y} a2.2 2.2 0 1 1 4.4 0`} fill="none" stroke={k % 3 ? tono(c, -0.35) : tono(c, 0.35)} strokeWidth="0.9" opacity={k % 3 ? 0.65 : 0.5} />
          ))}
          <path d="M74 44 Q80 38 88 37 Q100 33 112 37 Q120 38 126 44" fill="none" stroke={tono(c, -0.4)} strokeWidth="1.2" />
          <Riflesso p={p} d="M78 18 Q90 9 104 9" larghezza={3} forza={0.6} />
        </g>
      );
    }
    case 'raccolti':
      return (
        <g>
          <path d="M77 48 Q75 22 100 17 Q125 22 123 48 Q118 32 100 29 Q82 32 77 48 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M84 40 Q90 26 100 20', 'M116 40 Q110 26 100 20', 'M92 31 Q96 24 100 20']} riflesso="M86 30 Q94 22 104 21" />
        </g>
      );
    case 'corti':
    default:
      return (
        <g>
          <path d="M75 51 Q72 22 98 15 Q124 14 127 45 Q126 50 124 53 Q122 40 115 33 Q106 38 97 33 Q90 38 82 38 Q78 43 75 51 Z" fill={f} {...p.tratto} />
          <Ciocche p={p} colore={c} linee={['M88 20 Q92 28 96 33', 'M104 17 Q110 26 115 33', 'M80 30 Q82 36 82 38', 'M120 30 Q122 38 124 46']} riflesso="M84 25 Q98 16 114 20" />
        </g>
      );
  }
}

export function Occhiali({ p, tipo }: { p: Pittore; tipo: DatiAvatar['occhiali'] }) {
  if (tipo === 'nessuno') return null;
  const lente = { fill: 'rgba(220, 235, 245, 0.18)', stroke: '#2b211d', strokeWidth: 1.7 };
  return (
    <g>
      {tipo === 'tondi' ? (
        <>
          <circle cx="90.5" cy="52" r="7.2" {...lente} />
          <circle cx="109.5" cy="52" r="7.2" {...lente} />
        </>
      ) : (
        <>
          <rect x="82" y="46.5" width="17" height="11" rx="2.5" {...lente} />
          <rect x="101" y="46.5" width="17" height="11" rx="2.5" {...lente} />
        </>
      )}
      <path d="M97.5 51 Q100 49.4 102.5 51 M83 50 L77 48 M117 50 L123 48" fill="none" stroke="#2b211d" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M86 48.5 L89 47.5 M105 48.5 L108 47.5" stroke="#fff" strokeWidth="1.2" opacity={p.luce.riflesso * 1.6} strokeLinecap="round" />
    </g>
  );
}

export function Fascia({ p, tipo, colore }: { p: Pittore; tipo: DatiAvatar['fascia']; colore: string }) {
  if (tipo === 'nessuna') return null;
  if (tipo === 'cerchietto')
    return (
      <g>
        <path d="M75.5 47 Q76 19 100 15 Q124 19 124.5 47" fill="none" stroke={tono(colore, -0.3)} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M75.5 47 Q76 19 100 15 Q124 19 124.5 47" fill="none" stroke={colore} strokeWidth="3" strokeLinecap="round" />
        <path d="M84 24 Q92 18 100 17" fill="none" stroke="#fff" strokeWidth="1.2" opacity={p.luce.riflesso * 1.5} />
      </g>
    );
  return (
    <g>
      <path d="M75 39 Q100 28 125 39 L125 46.5 Q100 35.5 75 46.5 Z" fill={p.lin(colore)} {...p.tratto} strokeWidth={0.9} />
      <path d="M77 41 Q100 31 123 41" fill="none" stroke="#fff" strokeWidth="1" opacity={p.luce.riflesso} />
    </g>
  );
}
