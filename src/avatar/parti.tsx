// Parti del corpo dell'avatar: testa, viso, capelli, occhiali, mani, gambe.
import type { DatiAvatar } from '../stato/profilo';
import { INCHIOSTRO, TRATTO, specchia, tono } from './forme';

const linea = { stroke: INCHIOSTRO, strokeWidth: TRATTO, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export function Collo({ pelle }: { pelle: string }) {
  return <path d="M90 108 L90 132 Q100 138 110 132 L110 108 Z" fill={tono(pelle, -0.08)} {...linea} />;
}

export function Mani({ pelle }: { pelle: string }) {
  return (
    <g fill={pelle} {...linea}>
      <circle cx="63" cy="213" r="8" />
      <circle cx="137" cy="213" r="8" />
    </g>
  );
}

export function GambeNude({ pelle, corte = true }: { pelle: string; corte?: boolean }) {
  const d = corte ? 'M80 236 L81 289 Q88 292 96 289 L97 236 Z' : 'M79 205 L81 289 Q88 292 96 289 L98 205 Z';
  return (
    <g fill={pelle} {...linea}>
      <path d={d} />
      <path d={specchia(d)} />
    </g>
  );
}

export function Testa({ pelle }: { pelle: string }) {
  return (
    <g {...linea}>
      <circle cx="66" cy="84" r="7" fill={pelle} />
      <circle cx="134" cy="84" r="7" fill={pelle} />
      <ellipse cx="100" cy="78" rx="34" ry="37" fill={pelle} />
      <path d="M72 92 Q78 110 100 114 Q122 110 128 92" fill="none" stroke={tono(pelle, -0.15)} strokeWidth="1" opacity="0.6" />
    </g>
  );
}

export function Viso({ avatar }: { avatar: DatiAvatar }) {
  const { occhiForma, occhiColore, capelliColore } = avatar;
  const occhi =
    occhiForma === 'sorridenti' ? (
      <g fill="none" {...linea} strokeWidth={2.6}>
        <path d="M81 86 Q87 79 93 86" />
        <path d="M107 86 Q113 79 119 86" />
      </g>
    ) : (
      <g>
        {[87, 113].map((x) => (
          <g key={x}>
            {occhiForma === 'mandorla' ? (
              <path d={`M${x - 7} 85 Q${x} 78 ${x + 7} 85 Q${x} 90 ${x - 7} 85 Z`} fill="#fff" stroke={INCHIOSTRO} strokeWidth="1.6" />
            ) : (
              <ellipse cx={x} cy="84" rx="6" ry="6.5" fill="#fff" stroke={INCHIOSTRO} strokeWidth="1.6" />
            )}
            <circle cx={x} cy="84.5" r="3.6" fill={occhiColore} />
            <circle cx={x} cy="84.5" r="1.7" fill="#1d1612" />
            <circle cx={x + 1.4} cy="83" r="1" fill="#fff" />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      {occhi}
      <g fill="none" stroke={tono(capelliColore, -0.2)} strokeWidth="2.6" strokeLinecap="round">
        <path d="M80 73 Q87 69 94 72" />
        <path d="M106 72 Q113 69 120 73" />
      </g>
      <path d="M100 89 Q96.5 97 101 98" fill="none" {...linea} strokeWidth="1.8" />
      <path d="M91 104 Q100 111 109 104" fill="none" {...linea} />
      <ellipse cx="78" cy="98" rx="6" ry="3.4" fill="#e39a8c" opacity="0.45" />
      <ellipse cx="122" cy="98" rx="6" ry="3.4" fill="#e39a8c" opacity="0.45" />
    </g>
  );
}

/** Capelli dietro la testa (per le acconciature lunghe). */
export function CapelliDietro({ avatar }: { avatar: DatiAvatar }) {
  const c = avatar.capelliColore;
  switch (avatar.capelliForma) {
    case 'lunghi':
      return <path d="M64 74 C58 112 62 148 70 168 Q100 176 130 168 C138 148 142 112 136 74 Z" fill={tono(c, -0.12)} {...linea} />;
    case 'caschetto':
      return <path d="M63 76 C60 104 62 118 74 122 L126 122 C138 118 140 104 137 76 Z" fill={tono(c, -0.12)} {...linea} />;
    case 'raccolti':
      return (
        <g fill={tono(c, -0.08)} {...linea}>
          <circle cx="100" cy="36" r="15" />
        </g>
      );
    case 'ricci':
      return (
        <g fill={tono(c, -0.1)} {...linea}>
          {[[66, 96], [134, 96], [70, 110], [130, 110]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="10" />
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Capelli davanti (sopra la testa). */
export function CapelliDavanti({ avatar }: { avatar: DatiAvatar }) {
  const c = avatar.capelliColore;
  const ombra = tono(c, -0.2);
  switch (avatar.capelliForma) {
    case 'rasati':
      return <path d="M67 72 C68 52 82 42 100 42 C118 42 132 52 133 72 C124 60 112 55 100 55 C88 55 76 60 67 72 Z" fill={c} opacity="0.8" {...linea} strokeWidth={1.6} />;
    case 'ricci':
      return (
        <g fill={c} {...linea}>
          {[[70, 72], [76, 56], [88, 46], [100, 43], [112, 46], [124, 56], [130, 72], [84, 60], [100, 56], [116, 60]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="11" />
          ))}
        </g>
      );
    case 'caschetto':
      return (
        <g {...linea}>
          <path d="M64 86 C60 54 80 39 100 39 C120 39 140 54 136 86 L130 86 C128 72 124 66 118 64 L82 64 C76 66 72 72 70 86 Z" fill={c} />
          <path d="M78 64 L122 64" stroke={ombra} strokeWidth="1.2" fill="none" />
        </g>
      );
    case 'lunghi':
      return (
        <g {...linea}>
          <path d="M64 92 C58 56 78 39 100 39 C122 39 142 56 136 92 C132 76 126 66 112 62 C104 70 90 70 78 64 C72 70 68 80 64 92 Z" fill={c} />
          <path d="M104 47 Q110 54 112 62" fill="none" stroke={ombra} strokeWidth="1.2" />
        </g>
      );
    case 'raccolti':
      return (
        <g {...linea}>
          <path d="M65 82 C62 54 80 40 100 40 C120 40 138 54 135 82 C130 68 122 58 100 57 C80 58 70 68 65 82 Z" fill={c} />
          <path d="M86 46 Q100 52 114 46" fill="none" stroke={ombra} strokeWidth="1.2" />
        </g>
      );
    case 'corti':
    default:
      return (
        <g {...linea}>
          <path d="M65 80 C62 52 80 39 100 39 C121 39 139 52 135 80 C131 68 124 61 116 59 Q108 66 96 62 Q86 60 78 64 C72 68 68 73 65 80 Z" fill={c} />
          <path d="M92 44 Q104 50 112 46" fill="none" stroke={ombra} strokeWidth="1.2" />
        </g>
      );
  }
}

export function Occhiali({ tipo }: { tipo: DatiAvatar['occhiali'] }) {
  if (tipo === 'nessuno') return null;
  const stile = { fill: 'rgba(255,255,255,0.25)', stroke: INCHIOSTRO, strokeWidth: 2.2 };
  return (
    <g>
      {tipo === 'tondi' ? (
        <>
          <circle cx="87" cy="84" r="9.5" {...stile} />
          <circle cx="113" cy="84" r="9.5" {...stile} />
        </>
      ) : (
        <>
          <rect x="76" y="77" width="21" height="14" rx="3" {...stile} />
          <rect x="103" y="77" width="21" height="14" rx="3" {...stile} />
        </>
      )}
      <path d="M96.5 83 Q100 80 103.5 83 M77 82 L68 80 M123 82 L132 80" fill="none" stroke={INCHIOSTRO} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function Barba({ colore }: { colore: string }) {
  return (
    <path
      d="M68 88 C70 110 84 124 100 124 C116 124 130 110 132 88 C126 100 118 102 112 101 Q100 96 88 101 C82 102 74 100 68 88 Z M92 106 Q100 111 108 106"
      fill={colore}
      stroke={INCHIOSTRO}
      strokeWidth={TRATTO}
      strokeLinejoin="round"
    />
  );
}
