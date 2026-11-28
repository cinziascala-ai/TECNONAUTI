// L'avatar completo, composto a livelli SVG.
import { useId } from 'react';
import type { DatiAvatar } from '../stato/profilo';
import type { IdAccessorio } from '../contenuti/elenchi';
import { REGISTRO_ACCESSORI } from './accessori';
import { disegnoOutfit } from './outfit';
import { CapelliDavanti, CapelliDietro, Collo, Mani, Occhiali, Testa, Viso } from './parti';

interface Props {
  avatar: DatiAvatar;
  outfit?: string;
  /** accessori da mostrare (se omesso, quelli indossati dall'avatar) */
  accessori?: IdAccessorio[];
  titolo?: string;
  className?: string;
  /** solo busto (per i dialoghi) */
  busto?: boolean;
}

export function Avatar({ avatar, outfit, accessori, titolo, className, busto }: Props) {
  const id = useId().replace(/:/g, '');
  const disegno = disegnoOutfit(outfit);
  const indossati = (accessori ?? avatar.accessori).map((a) => REGISTRO_ACCESSORI[a]).filter(Boolean);
  const coperturaTesta = indossati.some((a) => a.posto === 'testa');
  const viewBox = busto ? '40 10 120 150' : '30 4 140 304';
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-labelledby={`t-${id}`}>
      <title id={`t-${id}`}>{titolo ?? (avatar.nome || 'Avatar')}</title>
      <ellipse cx="100" cy="298" rx="52" ry="7" fill="#3b2f2a" opacity="0.12" />
      {indossati.map((a, i) => a.dietro && <g key={`d${i}`}>{a.dietro()}</g>)}
      <CapelliDietro avatar={avatar} />
      <Collo pelle={avatar.pelle} />
      {disegno.corpo({ taglio: avatar.taglio, colori: disegno.colori, pelle: avatar.pelle })}
      <Mani pelle={avatar.pelle} />
      <Testa pelle={avatar.pelle} />
      <Viso avatar={avatar} />
      <CapelliDavanti avatar={avatar} />
      <Occhiali tipo={avatar.occhiali} />
      {!coperturaTesta && disegno.copricapo?.({ taglio: avatar.taglio, colori: disegno.colori })}
      {indossati.map((a, i) => (
        <g key={`a${i}`}>{a.davanti()}</g>
      ))}
    </svg>
  );
}
