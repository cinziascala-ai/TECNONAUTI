// Pagina per confrontare le due proposte di stile (A e B) sulle stesse schermate.
import { useEffect, useRef, useState } from 'react';

const SCHERMATE = [
  { id: 'home', nome: 'Inizio', percorso: '#/' },
  { id: 'mappa', nome: 'Mappa', percorso: '#/mappa' },
  { id: 'scena', nome: 'Scena di Murano', percorso: '#/tappa/classe-1/vetro-murano/arrivo' },
  { id: 'avatar', nome: 'Editor dell\'avatar', percorso: '#/avatar' },
];
const DISPOSITIVI = [
  { id: 'pc', nome: 'Computer 1366 × 768', w: 1366, h: 768 },
  { id: 'tablet', nome: 'Tablet 1024 × 768', w: 1024, h: 768 },
  { id: 'telefono', nome: 'Smartphone 375 × 667', w: 375, h: 667 },
];
const STILI = [
  { id: 'A', nome: 'A – Semi-realistico caldo', descrizione: 'Luce dorata e morbida, ombre leggere, colori pieni ma tranquilli.' },
  { id: 'B', nome: 'B – Cinematografico', descrizione: 'Contrasti forti, ambienti scuri, bagliori e luce di contorno fredda.' },
];

function Cornice({ stile, percorso, w, h }: { stile: string; percorso: string; w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scala, setScala] = useState(0.4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScala(Math.min(1, e.contentRect.width / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  const url = `${window.location.pathname}?stile=${stile}${percorso}`;
  return (
    <div ref={ref} className="anteprima-cornice" style={{ height: h * scala }}>
      <iframe title={`Stile ${stile}`} src={url} style={{ width: w, height: h, transform: `scale(${scala})` }} />
    </div>
  );
}

export default function AnteprimaStili() {
  const [schermata, setSchermata] = useState(SCHERMATE[0]);
  const [dispositivo, setDispositivo] = useState(DISPOSITIVI[0]);
  return (
    <div className="contenitore anteprima-stili">
      <div className="titolo-pagina">
        <h1>Anteprima degli stili</h1>
        <p>Confronta le due proposte sulle stesse schermate. Puoi usare le schermate: sono l'app vera. Il resto dell'app resta nello stile attuale finché non scegli.</p>
      </div>
      <div className="scheda pila">
        <div className="gruppo-scelte" role="group" aria-label="Schermata">
          {SCHERMATE.map((s) => (
            <button key={s.id} type="button" className="scelta" aria-pressed={schermata.id === s.id} onClick={() => setSchermata(s)}>
              {s.nome}
            </button>
          ))}
        </div>
        <div className="gruppo-scelte" role="group" aria-label="Dispositivo">
          {DISPOSITIVI.map((d) => (
            <button key={d.id} type="button" className="scelta" aria-pressed={dispositivo.id === d.id} onClick={() => setDispositivo(d)}>
              {d.nome}
            </button>
          ))}
        </div>
      </div>
      <div className={`anteprima-colonne ${dispositivo.id === 'telefono' ? 'stretto' : ''}`}>
        {STILI.map((s) => (
          <section key={s.id} className="scheda anteprima-colonna">
            <div className="riga-spazio">
              <h2>{s.nome}</h2>
              <a className="pulsante pulsante-piccolo" href={`${window.location.pathname}?stile=${s.id}${schermata.percorso}`} target="_blank" rel="noreferrer">
                Apri a schermo intero
              </a>
            </div>
            <p className="tenue piccolo">{s.descrizione}</p>
            <Cornice key={`${s.id}-${schermata.id}-${dispositivo.id}`} stile={s.id} percorso={schermata.percorso} w={dispositivo.w} h={dispositivo.h} />
          </section>
        ))}
      </div>
    </div>
  );
}
