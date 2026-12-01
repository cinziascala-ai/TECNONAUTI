// Registro dei giochi e degli esperimenti: ogni "tipo" di tappa.json corrisponde a un componente.
// Per aggiungere un nuovo tipo: schema in src/contenuti/schemi.ts + componente qui.
import { lazy, Suspense, useRef, type ComponentType, type LazyExoticComponent } from 'react';
import type { Attivita } from '../contenuti/schemi';
import { T, fmt } from '../config';
import { premi } from '../contenuti/carica';
import { PulsanteLeggi } from '../componenti/PulsanteLeggi';
import { BarrieraErrori } from '../componenti/BarrieraErrori';
import { Icona } from '../componenti/Icone';
import { segnaAttivita, useProgressi } from '../stato/progressi';
import { useLim } from '../stato/usi';
import { mostraAvviso } from '../componenti/Avvisi';
import { AvatarReattivo, reagisci } from '../avatar2/reazioni';
import { trovaTappa } from '../contenuti/carica';

export interface PropsAttivita<A extends Attivita = Attivita> {
  attivita: A;
  /** da chiamare quando l'attività è stata svolta */
  onCompletata: () => void;
  lim: boolean;
  chiaveTappa: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COMPONENTI: Record<Attivita['tipo'], LazyExoticComponent<ComponentType<PropsAttivita<any>>>> = {
  smista: lazy(() => import('./Smista')),
  memory: lazy(() => import('./Memory')),
  'laboratorio-materiali': lazy(() => import('./LaboratorioMateriali')),
  'circuito-elettrico': lazy(() => import('./circuito/CircuitoElettrico')),
  'costruzione-geometrica': lazy(() => import('./costruzione/CostruzioneGeometrica')),
  'solido-3d': lazy(() => import('./solido/Solido3D')),
  assonometria: lazy(() => import('./assonometria/Assonometria')),
  'sviluppo-solido': lazy(() => import('./sviluppo/SviluppoSolido')),
  simmetria: lazy(() => import('./simmetria/Simmetria')),
  scala: lazy(() => import('./scala/ScalaDisegno')),
  'sezione-solido': lazy(() => import('./sezione/SezioneSolido')),
  pianta: lazy(() => import('./pianta/PiantaCasa')),
  prospettiva: lazy(() => import('./prospettiva/Prospettiva')),
  ponte: lazy(() => import('./ponte/BancoPonti')),
  quotatura: lazy(() => import('./quotatura/Quotatura')),
  leva: lazy(() => import('./leva/Leva')),
  'stampa-3d': lazy(() => import('./stampa3d/Stampa3D')),
  'reazione-nucleare': lazy(() => import('./nucleare/ReazioneNucleare')),
  'motore-termico': lazy(() => import('./motore/MotoreTermico')),
  cruciverba: lazy(() => import('./parole/Cruciverba')),
  collega: lazy(() => import('./parole/Collega')),
  crucipuzzle: lazy(() => import('./parole/Crucipuzzle')),
  indovina: lazy(() => import('./parole/Indovina')),
  'casa-energia': lazy(() => import('./casa/CasaEcologica')),
  'viste-solido': lazy(() => import('./viste/VisteSolido')),
  'progetto-design': lazy(() => import('./design/ProgettoDesign')),
  'foglio-disegno': lazy(() => import('./foglio/FoglioDisegno')),
  'etichetta-alimentare': lazy(() => import('./etichetta/Etichette')),
  rilievo: lazy(() => import('./rilievo/Rilievo')),
  'solido-ruotato': lazy(() => import('./ruotato/SolidoRuotato')),
  centrale: lazy(() => import('./centrale/Centrale')),
  coding: lazy(() => import('./coding/Coding')),
  'ia-classificatore': lazy(() => import('./ia/Classificatore')),
  lettering: lazy(() => import('./lettering/Lettering')),
  tassellazione: lazy(() => import('./tassellazione/Tassellazione')),
  lievitazione: lazy(() => import('./alimenti/Lievitazione')),
  'trattamento-latte': lazy(() => import('./alimenti/TrattamentoLatte')),
  'pesca-sostenibile': lazy(() => import('./pesca/PescaSostenibile')),
  'curve-livello': lazy(() => import('./curve/CurveLivello')),
  mobilita: lazy(() => import('./mobilita/Mobilita')),
  colore: lazy(() => import('./colore/Colore')),
  concia: lazy(() => import('./concia/Concia')),
  'materiali-futuro': lazy(() => import('./materiali/MaterialiFuturo')),
  frantoio: lazy(() => import('./olio/Frantoio')),
  pasti: lazy(() => import('./pasti/Pasti')),
  ombre: lazy(() => import('./ombre/Ombre')),
  bolletta: lazy(() => import('./bolletta/Bolletta')),
  accumulo: lazy(() => import('./accumulo/Accumulo')),
  'sicurezza-rete': lazy(() => import('./rete/SicurezzaRete')),
};

export function VistaAttivita({ attivita, indice, chiaveTappa }: { attivita: Attivita; indice: number; chiaveTappa: string }) {
  const Componente = COMPONENTI[attivita.tipo];
  const lim = useLim();
  const completata = useProgressi((s) => s.tappe[chiaveTappa]?.attivita.includes(indice) ?? false);
  const refConsegna = useRef<HTMLDivElement>(null);
  const completa = () => {
    if (!completata) mostraAvviso(fmt(T.attivita.completata, { xp: premi.punti.attivita }), 'stella');
    reagisci('gioia', 2600);
    segnaAttivita(chiaveTappa, indice);
  };
  return (
    <section className="attivita scheda" aria-labelledby={`att-${indice}`}>
      <header className="attivita-testa">
        <AvatarReattivo outfit={trovaTappa(chiaveTappa)?.tappa?.outfit} riposo="concentrazione" />
        <div className="riga-spazio">
          <h2 id={`att-${indice}`}>{attivita.titolo}</h2>
          {completata && (
            <span className="chip chip-ok">
              <Icona nome="check" dimensione={14} /> {T.attivita.fatto}
            </span>
          )}
        </div>
        <div className="riga attivita-consegna">
          <div ref={refConsegna} className="leggibile-contenitore">
            <p className="leggibile">{attivita.consegna}</p>
          </div>
          <PulsanteLeggi bersaglio={refConsegna} piccolo id={`consegna-${indice}`} />
        </div>
      </header>
      <BarrieraErrori compatta>
        <Suspense fallback={<p className="tenue">{attivita.tipo === 'solido-3d' ? T.attivita.caricamento3d : T.generale.caricamento}</p>}>
          <Componente attivita={attivita} onCompletata={completa} lim={lim} chiaveTappa={chiaveTappa} />
        </Suspense>
      </BarrieraErrori>
    </section>
  );
}

/** Mescola un elenco (copia). */
export function mescola<T>(elenco: T[]): T[] {
  const a = [...elenco];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
