// "Macchina del tempo": breve animazione di viaggio con luogo ed epoca.
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { T } from '../config';
import { trovaTappa } from '../contenuti/carica';
import { immagineComune } from '../contenuti/media';
import { Illustrazione } from '../componenti/Illustrazione';
import { formattaAnno } from '../componenti/SchedaTappa';
import { useImpostazioni } from '../stato/impostazioni';
import { Vortice } from '../scene/Vortice';
import { suona } from '../suoni/suoni';

function MacchinaSvg() {
  return (
    <svg viewBox="0 0 300 300" className="macchina-svg" aria-hidden="true">
      <g className="ingranaggio lento" style={{ transformOrigin: '80px 210px' }}>
        <circle cx="80" cy="210" r="42" fill="#d9a441" stroke="#3b2f2a" strokeWidth="4" strokeDasharray="10 6" />
        <circle cx="80" cy="210" r="14" fill="#f2d9a2" stroke="#3b2f2a" strokeWidth="3" />
      </g>
      <g className="ingranaggio veloce" style={{ transformOrigin: '228px 92px' }}>
        <circle cx="228" cy="92" r="30" fill="#c98d1e" stroke="#3b2f2a" strokeWidth="4" strokeDasharray="8 5" />
        <circle cx="228" cy="92" r="10" fill="#f2d9a2" stroke="#3b2f2a" strokeWidth="3" />
      </g>
      <circle cx="150" cy="150" r="92" fill="#fbf7ef" stroke="#3b2f2a" strokeWidth="5" />
      <circle cx="150" cy="150" r="80" fill="none" stroke="#b5532d" strokeWidth="2" strokeDasharray="2 9" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="150" y1="72" x2="150" y2="84" stroke="#3b2f2a" strokeWidth="3" transform={`rotate(${i * 30} 150 150)`} />
      ))}
      <g className="lancetta veloce" style={{ transformOrigin: '150px 150px' }}>
        <path d="M150 150 L150 82" stroke="#b5532d" strokeWidth="6" strokeLinecap="round" />
      </g>
      <g className="lancetta lento" style={{ transformOrigin: '150px 150px' }}>
        <path d="M150 150 L196 150" stroke="#3b2f2a" strokeWidth="7" strokeLinecap="round" />
      </g>
      <circle cx="150" cy="150" r="9" fill="#3b2f2a" />
      <ellipse cx="150" cy="150" rx="140" ry="34" fill="none" stroke="#3f6690" strokeWidth="3" transform="rotate(-20 150 150)" className="orbita" />
    </svg>
  );
}

export default function Viaggio() {
  const { classe, id } = useParams();
  const chiave = `${classe}/${id}`;
  const voce = trovaTappa(chiave);
  const naviga = useNavigate();
  const ridotte = useImpostazioni((s) => s.animazioniRidotte);
  const durata = ridotte || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 900 : 3200;
  const [anno, setAnno] = useState(new Date().getFullYear());
  const [arrivato, setArrivato] = useState(false);
  const fatto = useRef(false);
  const destinazione = voce?.tappa?.epoca.anno ?? new Date().getFullYear();

  const vai = () => {
    if (fatto.current) return;
    fatto.current = true;
    naviga(`/tappa/${chiave}/arrivo`, { replace: true });
  };

  useEffect(() => {
    if (!voce?.tappa) {
      naviga(`/tappa/${chiave}`, { replace: true });
      return;
    }
    suona('viaggio');
    const partenza = new Date().getFullYear();
    const inizio = performance.now();
    let raf = 0;
    const passo = (ora: number) => {
      const t = Math.min(1, (ora - inizio) / durata);
      const e = 1 - Math.pow(1 - t, 3);
      setAnno(Math.round(partenza + (destinazione - partenza) * e));
      if (t < 1) raf = requestAnimationFrame(passo);
      else {
        setArrivato(true);
        window.setTimeout(vai, ridotte ? 300 : 1100);
      }
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiave]);

  if (!voce?.tappa) return null;
  const t = voce.tappa;
  return (
    <div className="viaggio" role="dialog" aria-label={T.viaggio.destinazione}>
      <div className="viaggio-stelle" aria-hidden="true" />
      <Vortice />
      <div className="viaggio-contenuto">
        <div className={`viaggio-macchina ${arrivato ? 'ferma' : ''}`}>
          <Illustrazione sorgente={immagineComune('macchina-del-tempo.png')} alt="" segnaposto={<MacchinaSvg />} scontorna caricamento="eager" />
        </div>
        <div className="viaggio-quadrante" aria-live="polite">
          <div>
            <span className="viaggio-etichetta">{T.viaggio.anno}</span>
            <span className="viaggio-anno">{formattaAnno(anno)}</span>
          </div>
          <div className="viaggio-luogo visibile">
            <span className="viaggio-etichetta">{T.viaggio.destinazione}</span>
            <strong>
              {t.luogo.nome}
              {t.luogo.citta ? `, ${t.luogo.citta}` : ''} · {t.luogo.paese}
            </strong>
            <span>{t.epoca.etichetta}</span>
          </div>
          {arrivato && <p className="viaggio-arrivati">{T.viaggio.arrivati}</p>}
        </div>
        <button type="button" className="pulsante" onClick={vai}>
          {T.viaggio.salta}
        </button>
      </div>
    </div>
  );
}
