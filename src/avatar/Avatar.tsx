// L'avatar completo, composto a livelli SVG.
import { useId } from 'react';
import type { DatiAvatar } from '../stato/profilo';
import type { IdAccessorio } from '../contenuti/elenchi';
import { REGISTRO_ACCESSORI } from './accessori';
import { disegnoOutfit, type Colori } from './outfit';
import { stileAttivo } from '../stile/stile';
import { Avatar2 } from '../avatar2/Avatar2';
import type { Espressione } from '../avatar2/corpo';
import { Barba, CapelliDavanti, CapelliDietro, Collo, Mani, Occhiali, Testa, Viso } from './parti';

interface Props {
  avatar: DatiAvatar;
  outfit?: string;
  /** accessori da mostrare (se omesso, quelli indossati dall'avatar) */
  accessori?: IdAccessorio[];
  titolo?: string;
  className?: string;
  /** solo busto (per i dialoghi) */
  busto?: boolean;
  /** colori dell'outfit diversi da quelli del registro (es. per i personaggi guida) */
  coloriOutfit?: Partial<Colori>;
  barba?: boolean;
  /** solo nello stile semi-realistico (Fase 2) */
  espressione?: Espressione;
  adulto?: boolean;
}

export function Avatar(props: Props) {
  if (stileAttivo) return <Avatar2 {...props} stile={stileAttivo} />;
  return <AvatarClassico {...props} />;
}

function AvatarClassico({ avatar, outfit, accessori, titolo, className, busto, coloriOutfit, barba }: Props) {
  const id = useId().replace(/:/g, '');
  const disegno = disegnoOutfit(outfit);
  const colori = { ...disegno.colori, ...coloriOutfit };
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
      {disegno.corpo({ taglio: avatar.taglio, colori, pelle: avatar.pelle })}
      <Mani pelle={avatar.pelle} />
      <Testa pelle={avatar.pelle} />
      <Viso avatar={avatar} />
      {barba && <Barba colore={avatar.capelliColore} />}
      <CapelliDavanti avatar={avatar} />
      <Occhiali tipo={avatar.occhiali} />
      {!coperturaTesta && disegno.copricapo?.({ taglio: avatar.taglio, colori })}
      {indossati.map((a, i) => (
        <g key={`a${i}`}>{a.davanti()}</g>
      ))}
    </svg>
  );
}
