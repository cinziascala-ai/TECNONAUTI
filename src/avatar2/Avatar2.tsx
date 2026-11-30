// Avatar semi-realistico, composto a livelli SVG con luci e ombre.
// Livelli: capelli dietro · accessori dietro · collo · corpo · braccia e mani · testa · capelli · fascia · occhiali · copricapo · accessori.
import { useId } from 'react';
import type { DatiAvatar } from '../stato/profilo';
import type { IdAccessorio } from '../contenuti/elenchi';
import { disegnoOutfit, type Colori } from '../avatar/outfit';
import { LUCI, type IdStile } from '../stile/stile';
import { creaPittore, DefsPittore } from './pittore';
import { Barba, CapelliDavanti, CapelliDietro, Collo, Fascia, Mano, Occhiali, Testa, Volto, type Espressione } from './corpo';
import { REGISTRO_OUTFIT2 } from './outfit2';
import { REGISTRO_ACCESSORI2 } from './accessori2';

export type AzioneAvatar = 'saluto' | 'salto' | 'cammina';

export interface PropsAvatar2 {
  avatar: DatiAvatar;
  outfit?: string;
  accessori?: IdAccessorio[];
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
  /** animazione da eseguire: saluto, salto di gioia, camminata */
  azione?: AzioneAvatar;
}

export function outfitDisponibile2(id: string): boolean {
  return id in REGISTRO_OUTFIT2;
}

export function Avatar2({ avatar, outfit, accessori, titolo, className, busto, coloriOutfit, barba, espressione = 'sorriso', stile, adulto, animato = true, azione }: PropsAvatar2) {
  const uid = useId().replace(/:/g, '');
  const p = creaPittore(uid, LUCI[stile]);
  const id = outfit && outfitDisponibile2(outfit) ? outfit : 'contemporaneo-laboratorio';
  const disegno = REGISTRO_OUTFIT2[id as keyof typeof REGISTRO_OUTFIT2];
  const colori = { ...disegnoOutfit(id).colori, ...coloriOutfit };
  const par = { p, taglio: avatar.taglio, c: colori, pelle: avatar.pelle };
  const indossati = (accessori ?? avatar.accessori ?? []).map((a) => REGISTRO_ACCESSORI2[a]).filter(Boolean);
  const copreTesta = indossati.some((a) => a.posto === 'testa');
  const nellaMano = indossati.filter((a) => a.posto === 'mano');
  const altri = indossati.filter((a) => a.posto !== 'mano');
  const espr: Espressione = azione === 'salto' ? 'gioia' : espressione;

  const viewBox = busto ? '58 -2 84 116' : '36 -14 128 424';
  return (
    <svg viewBox={viewBox} className={`avatar2 ${animato ? 'animato' : ''} ${azione ? `azione-${azione}` : ''} ${className ?? ''}`} role="img" aria-labelledby={`t-${uid}`}>
      <title id={`t-${uid}`}>{titolo ?? (avatar.nome || 'Avatar')}</title>
      {!busto && <ellipse className="av-ombra" cx="100" cy="398" rx="46" ry="6" fill="#1a0f0a" opacity={p.luce.ombra * 1.6} />}
      <g className="av-corpo-intero">
        <g transform={adulto ? 'translate(100 398) scale(1 1.06) translate(-100 -398)' : undefined}>
          <g className="av-respiro">
            <CapelliDietro p={p} avatar={avatar} />
            {altri.map((a, i) => a.dietro && <g key={`d${i}`}>{a.dietro(p)}</g>)}
            <Collo p={p} pelle={avatar.pelle} />
            {disegno.corpo(par)}
            <g className="av-braccio-s">
              <Mano p={p} pelle={avatar.pelle} lato="s" />
              {disegno.braccio({ ...par, lato: 's' })}
            </g>
            <g className="av-braccio-d">
              {/* braccio: dalla spalla al gomito */}
              <g clipPath={`url(#${uid}-sopra-gomito)`}>{disegno.braccio({ ...par, lato: 'd' })}</g>
              {/* avambraccio e mano: ruotano attorno al gomito */}
              <g className="av-avambraccio-d">
                <g clipPath={`url(#${uid}-sotto-gomito)`}>
                  <Mano p={p} pelle={avatar.pelle} lato="d" />
                  {disegno.braccio({ ...par, lato: 'd' })}
                  {nellaMano.map((a, i) => (
                    <g key={`m${i}`}>{a.davanti(p)}</g>
                  ))}
                </g>
              </g>
            </g>
            <g transform={adulto ? 'translate(100 92) scale(0.92) translate(-100 -92)' : undefined}>
              <Testa p={p} pelle={avatar.pelle} />
              <Volto p={p} avatar={avatar} espr={espr} uid={uid} lentiggini={avatar.lentiggini} adulto={adulto} />
              {barba && <Barba p={p} colore={avatar.capelliColore} />}
              <CapelliDavanti p={p} avatar={avatar} />
              <Fascia p={p} tipo={avatar.fascia ?? 'nessuna'} colore={avatar.coloreFascia ?? '#c4602f'} />
              <Occhiali p={p} tipo={avatar.occhiali} />
              {!copreTesta && disegno.copricapo?.(par)}
              {altri.map((a, i) => (
                <g key={`a${i}`}>{a.davanti(p)}</g>
              ))}
            </g>
          </g>
        </g>
      </g>
      <defs>
        <clipPath id={`${uid}-sopra-gomito`} clipPathUnits="userSpaceOnUse">
          <rect x="118" y="80" width="60" height="98" />
        </clipPath>
        <clipPath id={`${uid}-sotto-gomito`} clipPathUnits="userSpaceOnUse">
          <rect x="118" y="166" width="60" height="140" />
        </clipPath>
      </defs>
      <DefsPittore p={p} />
    </svg>
  );
}
