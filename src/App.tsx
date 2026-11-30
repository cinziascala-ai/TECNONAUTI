import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { HashRouter, NavLink, Route, Routes, useLocation, Link } from 'react-router';
import { T, config, fmt } from './config';
import { useImpostazioni } from './stato/impostazioni';
import { useSessione } from './stato/sessione';
import { Icona } from './componenti/Icone';
import { AnnunciaPremi, ContenitoreAvvisi } from './componenti/Avvisi';
import { BarrieraErrori } from './componenti/BarrieraErrori';
import { ferma } from './narrazione/narratore';
import { salvataggioDisponibile } from './stato/archivio';
import { AvviaCodaInvii } from './quiz/invio';
import Home from './pagine/Home';

const Mappa = lazy(() => import('./pagine/Mappa'));
const EditorAvatar = lazy(() => import('./pagine/EditorAvatar'));
const Passaporto = lazy(() => import('./pagine/Passaporto'));
const Impostazioni = lazy(() => import('./pagine/Impostazioni'));
const Docente = lazy(() => import('./pagine/Docente'));
const Viaggio = lazy(() => import('./pagine/Viaggio'));
const PaginaTappa = lazy(() => import('./pagine/PaginaTappa'));
const Crediti = lazy(() => import('./pagine/Crediti'));

const VOCI = [
  { a: '/', icona: 'casa', testo: T.nav.home },
  { a: '/mappa', icona: 'mappa', testo: T.nav.mappa },
  { a: '/avatar', icona: 'persona', testo: T.nav.avatar },
  { a: '/passaporto', icona: 'passaporto', testo: T.nav.passaporto },
  { a: '/impostazioni', icona: 'ingranaggio', testo: T.nav.impostazioni },
];

/** Applica le impostazioni di lettura alla pagina. */
function ApplicaImpostazioni() {
  const imp = useImpostazioni();
  const { docente, lim } = useSessione();
  useEffect(() => {
    const html = document.documentElement;
    const scala = imp.dimensioneTesto * (docente && lim ? 1.3 : 1);
    html.style.fontSize = `${scala * 100}%`;
    html.classList.toggle('contrasto', imp.altoContrasto);
    html.classList.toggle('ridotte', imp.animazioniRidotte);
    html.classList.toggle('font-atkinson', imp.font === 'atkinson');
    html.classList.toggle('font-opendyslexic', imp.font === 'opendyslexic');
    html.classList.toggle('lim', docente && lim);
  }, [imp, docente, lim]);
  return null;
}

function AlCambioPagina() {
  const { pathname } = useLocation();
  useEffect(() => {
    ferma();
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Struttura() {
  const { docente, lim } = useSessione();
  return (
    <div className="app">
      <a href="#contenuto" className="salta-link" onClick={(e) => { e.preventDefault(); document.getElementById('contenuto')?.focus(); }}>
        {T.generale.vaiAlContenuto}
      </a>
      <header className="testata">
        <div className="contenitore">
          <Link to="/" className="logo">
            <img src="./icona.svg" alt="" />
            <span>{config.nomeApp}</span>
          </Link>
          {docente && (
            <Link to="/docente" className="etichetta-modo">
              {lim ? `${T.docente.lim}` : T.docente.modalitaDocente}
            </Link>
          )}
          <nav className="nav-principale" aria-label={T.nav.menu}>
            {VOCI.map((v) => (
              <NavLink key={v.a} to={v.a} end={v.a === '/'}>
                <Icona nome={v.icona} dimensione={20} />
                {v.testo}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="contenuto" tabIndex={-1}>
        {!salvataggioDisponibile() && (
          <div className="contenitore">
            <p className="avviso">{T.generale.nonSalvabile}</p>
          </div>
        )}
        <BarrieraErrori>
          <Suspense fallback={<div className="contenitore"><p className="tenue">{T.generale.caricamento}</p></div>}>
            <Pagine />
          </Suspense>
        </BarrieraErrori>
      </main>
      <footer className="piede">
        <div className="contenitore">
          <span>
            {config.nomeApp} · {config.sottotitolo}
          </span>
          <span className="piede-collegamenti">
            <Link to="/crediti">{T.crediti.link}</Link>
            <Link to="/docente">{T.nav.docente}</Link>
          </span>
          <span className="piede-diritti">{fmt(T.crediti.diritti, { anno: config.annoDiritti, titolari: config.titolariDiritti })}</span>
        </div>
      </footer>
      <nav className="nav-mobile" aria-label={T.nav.menu}>
        {VOCI.map((v) => (
          <NavLink key={v.a} to={v.a} end={v.a === '/'}>
            <Icona nome={v.icona} />
            {v.testo}
          </NavLink>
        ))}
      </nav>
      <ContenitoreAvvisi />
      <AnnunciaPremi />
      <AvviaCodaInvii />
    </div>
  );
}

function Pagine() {
  const location = useLocation();
  // tutti i passi di una tappa sono la stessa pagina (la tappa anima da sola i suoi passi)
  const chiave = location.pathname.startsWith('/tappa/') ? location.pathname.split('/').slice(0, 4).join('/') : location.pathname;
  return (
    <AnimatePresence mode="wait">
      <motion.div key={chiave} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/mappa" element={<Mappa />} />
          <Route path="/avatar" element={<EditorAvatar />} />
          <Route path="/passaporto" element={<Passaporto />} />
          <Route path="/impostazioni" element={<Impostazioni />} />
          <Route path="/docente" element={<Docente />} />
          <Route path="/crediti" element={<Crediti />} />
          <Route path="/viaggio/:classe/:id" element={<Viaggio />} />
          <Route path="/tappa/:classe/:id" element={<PaginaTappa />} />
          <Route path="/tappa/:classe/:id/:passo" element={<PaginaTappa />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const ridotte = useImpostazioni((s) => s.animazioniRidotte);
  return (
    <MotionConfig reducedMotion={ridotte ? 'always' : 'user'}>
    <HashRouter>
      <ApplicaImpostazioni />
      <AlCambioPagina />
      <Struttura />
    </HashRouter>
    </MotionConfig>
  );
}
