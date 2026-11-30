// Avatar semi-realistico (Fase 2), composto a livelli SVG con luci e ombre.
import { useId } from 'react';
import type { DatiAvatar } from '../stato/profilo';
import { disegnoOutfit, type Colori } from '../avatar/outfit';
import { LUCI, type IdStile } from '../stile/stile';
import { creaPittore, DefsPittore } from './pittore';
import { Barba, CapelliDavanti, CapelliDietro, Collo, Mani, Occhiali, Testa, Volto, type Espressione } from './corpo';
import { REGISTRO_OUTFIT2 } from './outfit2';

export interface PropsAvatar2 {
  avatar: DatiAvatar;
  outfit?: string;
  titolo?: string;
  className?: string;
  busto?: boolean;
  coloriOutfit?: Partial<Colori>;
  barba?: boolean;
  espressione?: Espressione;
  stile: IdStile;
  /** adulto: testa un po' più piccola e corpo più slanciato (per i personaggi guida) */
  adulto?: boolean;
  animato?: boolean;
  lentiggini?: boolean;
}

export function outfitDisponibile2(id: string): boolean {
  return id in REGISTRO_OUTFIT2;
}

export function Avatar2({ avatar, outfit, titolo, className, busto, coloriOutfit, barba, espressione = 'sorriso', stile, adulto, animato = true, lentiggini }: PropsAvatar2) {
  const uid = useId().replace(/:/g, '');
  const p = creaPittore(uid, LUCI[stile]);
  const id = outfit && outfitDisponibile2(outfit) ? outfit : 'contemporaneo-laboratorio';
  const disegno = REGISTRO_OUTFIT2[id as keyof typeof REGISTRO_OUTFIT2]!;
  const colori = { ...disegnoOutfit(id).colori, ...coloriOutfit };
  const par = { p, taglio: avatar.taglio, c: colori, pelle: avatar.pelle };

  // le parti vengono "dipinte" prima, così il pittore raccoglie tutte le sfumature
  const dietro = <CapelliDietro p={p} avatar={avatar} />;
  const corpo = disegno.corpo(par);
  const collo = <Collo p={p} pelle={avatar.pelle} />;
  const mani = <Mani p={p} pelle={avatar.pelle} />;
  const testa = (
    <g>
      <Testa p={p} pelle={avatar.pelle} />
      <Volto p={p} avatar={avatar} espr={espressione} uid={uid} lentiggini={lentiggini} adulto={adulto} />
      {barba && <Barba p={p} colore={avatar.capelliColore} />}
      <CapelliDavanti p={p} avatar={avatar} />
      <Occhiali p={p} tipo={avatar.occhiali} />
      {disegno.copricapo?.(par)}
    </g>
  );
  const viewBox = busto ? '58 4 84 112' : '36 0 128 410';
  return (
    <svg viewBox={viewBox} className={`avatar2 ${animato ? 'animato' : ''} ${className ?? ''}`} role="img" aria-labelledby={`t-${uid}`}>
      <title id={`t-${uid}`}>{titolo ?? (avatar.nome || 'Avatar')}</title>
      {!busto && <ellipse cx="100" cy="398" rx="46" ry="6" fill="#1a0f0a" opacity={p.luce.ombra * 1.6} />}
      <g transform={adulto ? 'translate(100 398) scale(1 1.06) translate(-100 -398)' : undefined}>
        <g className="av-respiro">
          {dietro}
          {collo}
          {corpo}
          {mani}
          <g transform={adulto ? 'translate(100 92) scale(0.92) translate(-100 -92)' : undefined}>{testa}</g>
        </g>
      </g>
      <DefsPittore p={p} />
    </svg>
  );
}
