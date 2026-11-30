import { Link } from 'react-router';
import { T, config, fmt } from '../config';
import { Avatar } from '../avatar/Avatar';
import { Illustrazione } from '../componenti/Illustrazione';
import { immagineComune } from '../contenuti/media';
import { useProfilo } from '../stato/profilo';
import { useRiepilogoPremi } from '../stato/usi';
import { Icona } from '../componenti/Icone';
import { OUTFIT_PREDEFINITO } from '../contenuti/elenchi';
import { stileAttivo } from '../stile/stile';
import { CopertinaGioco } from '../scene/CopertinaGioco';
import { useEffect } from 'react';
import { impostaEpoca } from '../suoni/suoni';

function CopertinaIllustrata() {
  // Illustrazione di riserva finché non c'è copertina.png
  return (
    <svg viewBox="0 0 800 420" className="copertina-svg" aria-hidden="true">
      <defs>
        <radialGradient id="cielo" cx="70%" cy="20%" r="90%">
          <stop offset="0" stopColor="#fbe7c2" />
          <stop offset="0.6" stopColor="#f2d9a2" />
          <stop offset="1" stopColor="#e9b99f" />
        </radialGradient>
        <filter id="acquerello">
          <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="22" />
        </filter>
      </defs>
      <rect width="800" height="420" fill="url(#cielo)" />
      <g filter="url(#acquerello)" opacity="0.9">
        <circle cx="620" cy="110" r="70" fill="#fff3d6" />
        <path d="M0 300 Q160 230 320 280 T640 260 T800 270 V420 H0Z" fill="#cfdcc4" />
        <path d="M0 340 Q200 290 420 330 T800 320 V420 H0Z" fill="#a9c09e" />
      </g>
      {/* orologio-bussola: la macchina del tempo */}
      <g transform="translate(400 190)" stroke="#3b2f2a" strokeWidth="3" fill="none">
        <circle r="92" fill="#fbf7ef" />
        <circle r="78" strokeDasharray="2 10" />
        <ellipse rx="130" ry="36" transform="rotate(-18)" stroke="#3f6690" />
        <path d="M0 -60 L0 0 L42 24" stroke="#b5532d" strokeWidth="7" strokeLinecap="round" />
        <circle r="7" fill="#3b2f2a" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="-84" x2="0" y2="-74" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <g stroke="#3b2f2a" strokeWidth="2.5" fill="#fbf7ef">
        <path d="M110 250 l18 -60 l18 60 z" />
        <rect x="660" y="230" width="60" height="50" />
        <path d="M650 232 l40 -30 l40 30" />
        <circle cx="180" cy="120" r="10" fill="#d9a441" />
        <circle cx="560" cy="300" r="8" fill="#5b7fa3" />
      </g>
    </svg>
  );
}

export default function Home() {
  const { creato, avatar } = useProfilo();
  const riepilogo = useRiepilogoPremi();
  useEffect(() => impostaEpoca('contemporaneo-laboratorio'), []);
  const percentuale = riepilogo.prossimo
    ? Math.round(((riepilogo.xp - riepilogo.livello.xp) / (riepilogo.prossimo.xp - riepilogo.livello.xp)) * 100)
    : 100;
  return (
    <div className="contenitore home">
      {stileAttivo ? (
        <CopertinaGioco
          stile={stileAttivo}
          avatar={<Avatar avatar={avatar} outfit={OUTFIT_PREDEFINITO} espressione="sorriso" />}
          titolo={
            <>
              <h1>{config.nomeApp}</h1>
              <p className="home-sottotitolo">{config.sottotitolo}</p>
            </>
          }
        />
      ) : (
      <section className="home-copertina scheda">
        <div className="home-immagine">
          <Illustrazione sorgente={immagineComune('copertina.png')} alt="" segnaposto={<CopertinaIllustrata />} caricamento="eager" sizes="(max-width: 900px) 100vw, 1180px" />
        </div>
        <div className="home-titolo">
          <h1>{config.nomeApp}</h1>
          <p className="home-sottotitolo">{config.sottotitolo}</p>
        </div>
      </section>
      )}

      <section className="home-griglia">
        <div className="scheda home-benvenuto">
          {creato && avatar.nome ? <h2>{fmt(T.home.ciao, { nome: avatar.nome })}</h2> : <h2>{T.home.benvenuto}</h2>}
          <p>{T.home.intro}</p>
          <div className="riga">
            {creato ? (
              <Link className="pulsante pulsante-primario" to="/mappa">
                <Icona nome="mappa" /> {T.home.parti}
              </Link>
            ) : (
              <Link className="pulsante pulsante-primario" to="/avatar">
                <Icona nome="persona" /> {T.home.creaAvatar}
              </Link>
            )}
            {creato ? (
              <Link className="pulsante" to="/passaporto">
                <Icona nome="passaporto" /> {T.nav.passaporto}
              </Link>
            ) : (
              <Link className="pulsante" to="/mappa">
                <Icona nome="mappa" /> {T.nav.mappa}
              </Link>
            )}
          </div>
          {creato && (
            <div className="home-livello">
              <div className="riga-spazio">
                <strong>{fmt(T.home.livello, { n: riepilogo.livello.livello, nome: riepilogo.livello.nome })}</strong>
                <span className="tenue piccolo">{fmt(T.home.xp, { xp: riepilogo.xp })}</span>
              </div>
              <div className="barra-progresso" role="progressbar" aria-valuenow={percentuale} aria-valuemin={0} aria-valuemax={100} aria-label={T.passaporto.livello}>
                <span style={{ width: `${percentuale}%` }} />
              </div>
            </div>
          )}
        </div>
        {!stileAttivo && (
          <Link to="/avatar" className="scheda home-avatar" aria-label={T.nav.avatar}>
            <Avatar avatar={avatar} outfit={OUTFIT_PREDEFINITO} />
          </Link>
        )}
        {stileAttivo && (
          <div className="scheda home-passaporto-mini">
            <h2>{T.nav.passaporto}</h2>
            <p className="home-numero">{riepilogo.timbri}</p>
            <p className="tenue">{T.passaporto.timbri}</p>
            <Link className="pulsante" to="/passaporto">
              <Icona nome="passaporto" /> {T.nav.passaporto}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
