// Arrivo nella tappa: scena illustrata con avatar, guida e breve dialogo introduttivo.
import { useEffect, useRef, useState } from 'react';
import { T, fmt } from '../config';
import type { Tappa } from '../contenuti/schemi';
import { immagineTappa, primoAudio } from '../contenuti/media';
import { Avatar } from '../avatar/Avatar';
import { Illustrazione } from '../componenti/Illustrazione';
import { PulsanteLeggi } from '../componenti/PulsanteLeggi';
import { Icona } from '../componenti/Icone';
import { useProfilo, AVATAR_PREDEFINITO, type DatiAvatar } from '../stato/profilo';
import { useImpostazioni } from '../stato/impostazioni';
import { leggiElemento, ferma } from '../narrazione/narratore';
import { Scena } from './Scena';
import { stileAttivo } from '../stile/stile';
import type { Espressione } from '../avatar2/corpo';
import type { AzioneAvatar } from '../avatar2/Avatar2';
import { disegnoOutfit } from '../avatar/outfit';
import { tono } from '../avatar/forme';

/** La guida veste lo stesso costume dell'avatar, ma con colori più scuri. */
function coloriGuida(outfit: string) {
  const c = disegnoOutfit(outfit).colori;
  return { principale: tono(c.principale, -0.35), secondario: tono(c.secondario, -0.25), gambe: tono(c.gambe, -0.4), accento: c.accento };
}

function aspettoGuida(tappa: Tappa): DatiAvatar {
  const g = tappa.guida!;
  return {
    ...AVATAR_PREDEFINITO,
    nome: g.nome,
    pelle: g.aspetto?.pelle ?? '#e9c2a0',
    capelliForma: g.aspetto?.capelliForma ?? 'corti',
    capelliColore: g.aspetto?.capelliColore ?? '#8c8c8c',
    occhiali: g.aspetto?.occhiali ?? 'nessuno',
    taglio: g.aspetto?.taglio ?? 'pantaloni',
    occhiForma: 'mandorla',
  };
}

export function FiguraGuida({ tappa, chiaveTappa, busto, espressione, azione }: { tappa: Tappa; chiaveTappa: string; busto?: boolean; espressione?: Espressione; azione?: AzioneAvatar }) {
  const g = tappa.guida;
  if (!g) return null;
  const aspetto = aspettoGuida(tappa);
  const nomeFile = g.immagine ?? `guida-${g.nome.split(' ').pop()!.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}.png`;
  return (
    <Illustrazione
      sorgente={immagineTappa(chiaveTappa, nomeFile)}
      alt={g.nome}
      className="figura-guida-img"
      scontorna
      segnaposto={<Avatar avatar={aspetto} outfit={tappa.outfit} accessori={[]} titolo={g.nome} className="figura-guida-svg" coloriOutfit={coloriGuida(tappa.outfit)} barba={g.aspetto?.barba} adulto busto={busto} espressione={espressione} azione={azione} />}
    />
  );
}

export function Arrivo({ tappa, chiaveTappa, onFine }: { tappa: Tappa; chiaveTappa: string; onFine: () => void }) {
  const avatar = useProfilo((s) => s.avatar);
  const automatica = useImpostazioni((s) => s.narrazioneAutomatica);
  const [i, setI] = useState(0);
  const refFumetto = useRef<HTMLDivElement>(null);
  const battute = tappa.arrivo.dialogo;
  const b = battute[i];
  const nomeAvatar = avatar.nome || T.arrivo.tu;
  const audio = primoAudio(chiaveTappa, [`dialogo-${i + 1}`]);
  // espressioni automatiche: una domanda stupisce, l'ultima battuta fa sorridere di gioia
  const esprAvatar: Espressione = b.chi === 'avatar' && b.testo.trim().endsWith('?') ? 'stupore' : i === battute.length - 1 ? 'gioia' : 'sorriso';
  const esprGuida: Espressione = b.chi === 'guida' ? 'sorriso' : 'neutro';
  const chi = b.chi === 'guida' ? (tappa.guida?.nome ?? T.arrivo.narratore) : b.chi === 'avatar' ? nomeAvatar : T.arrivo.narratore;

  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') setI((n) => Math.min(battute.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', tasto);
    return () => window.removeEventListener('keydown', tasto);
  }, [battute.length]);

  useEffect(() => {
    if (automatica && refFumetto.current) leggiElemento(refFumetto.current, 'dialogo', audio);
    return () => ferma();
  }, [i, automatica, audio]);

  return (
    <div className="arrivo">
      <Scena tappa={tappa} chiaveTappa={chiaveTappa}>
        <div className={`scena-personaggio scena-avatar ${b.chi === 'avatar' ? 'parla' : ''}`}>
          <Avatar avatar={avatar} outfit={tappa.outfit} espressione={esprAvatar} azione={i === 0 ? 'saluto' : undefined} />
        </div>
        {tappa.guida && (
          <div className={`scena-personaggio scena-guida ${b.chi === 'guida' ? 'parla' : ''}`}>
            <FiguraGuida tappa={tappa} chiaveTappa={chiaveTappa} espressione={esprGuida} azione={i === battute.findIndex((x) => x.chi === 'guida') ? 'saluto' : undefined} />
          </div>
        )}
        <div className="scena-cartiglio">
          <strong>{tappa.luogo.nome}</strong>
          <span>{tappa.epoca.etichetta}</span>
        </div>
      </Scena>

      <div className={stileAttivo ? 'fumetto-con-ritratti' : undefined}>
      {stileAttivo && (
        <div className={`ritratto ritratto-avatar ${b.chi === 'avatar' ? 'parla' : ''}`} aria-hidden="true">
          <Avatar avatar={avatar} outfit={tappa.outfit} busto espressione={esprAvatar} />
        </div>
      )}
      <div className={`fumetto scheda fumetto-${b.chi}`} aria-live="polite">
        <div className="riga-spazio">
          <span className="fumetto-chi">{chi}</span>
          <span className="piccolo tenue">
            {i + 1} / {battute.length}
          </span>
        </div>
        <div ref={refFumetto} className="fumetto-testo">
          <p className="leggibile">{fmt(b.testo, { nome: nomeAvatar })}</p>
        </div>
        <div className="riga-spazio">
          <div className="riga">
            <PulsanteLeggi bersaglio={refFumetto} audio={audio} id="dialogo" piccolo />
            {i > 0 && (
              <button type="button" className="pulsante pulsante-piccolo" onClick={() => setI(i - 1)}>
                <Icona nome="sinistra" /> {T.generale.indietro}
              </button>
            )}
          </div>
          {i < battute.length - 1 ? (
            <button type="button" className="pulsante pulsante-primario" onClick={() => setI(i + 1)} ref={(el) => { if (el && i > 0) el.focus({ preventScroll: true }); }}>
              {T.arrivo.avanti} <Icona nome="destra" />
            </button>
          ) : (
            <button type="button" className="pulsante pulsante-primario" onClick={onFine}>
              {T.arrivo.fine} <Icona nome="destra" />
            </button>
          )}
        </div>
      </div>
      {stileAttivo && tappa.guida && (
        <div className={`ritratto ritratto-guida ${b.chi === 'guida' ? 'parla' : ''}`} aria-hidden="true">
          <FiguraGuida tappa={tappa} chiaveTappa={chiaveTappa} busto espressione={esprGuida} />
        </div>
      )}
      </div>
      {tappa.guida && <p className="nota-ricostruzione piccolo tenue">{tappa.guida.storico ? T.arrivo.notaRicostruzione : T.arrivo.notaInventato}</p>}
    </div>
  );
}
