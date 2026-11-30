// Laboratorio dei materiali: galleggia o affonda? Conduce l'elettricità? È magnetico?
// Prima si fa una previsione, poi la prova: si impara il metodo sperimentale.
import { useState } from 'react';
import type { AttivitaDi } from '../contenuti/schemi';
import { T, fmt } from '../config';
import type { PropsAttivita } from './registro';
import { reagisci } from '../avatar2/reazioni';
import { Icona } from '../componenti/Icone';

type Materiale = AttivitaDi<'laboratorio-materiali'>['materiali'][number];
type Prova = 'galleggia' | 'conduce' | 'magnetico';
type Esiti = Record<string, Partial<Record<Prova, { previsione: boolean; risultato: boolean }>>>;

const L = T.attivita.laboratorio;
const DOMANDE: Record<Prova, string> = { galleggia: L.galleggia, conduce: L.conduce, magnetico: L.magnetico };
const RISULTATI: Record<Prova, string[]> = { galleggia: L.risultatoGalleggia, conduce: L.risultatoConduce, magnetico: L.risultatoMagnetico };

function Campione({ m, x, y, s = 1 }: { m: Materiale; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-22" y="-14" width="44" height="28" rx="6" fill={m.colore ?? '#c9a77d'} stroke="#3b2f2a" strokeWidth="2.5" />
      <path d="M-14 -8 L4 -8" stroke="#fff" strokeWidth="3" opacity="0.5" strokeLinecap="round" />
    </g>
  );
}

function Animazione({ prova, m, fatta }: { prova: Prova; m: Materiale; fatta: boolean }) {
  const r = m[prova];
  if (prova === 'galleggia') {
    const y = !fatta ? 30 : r ? 98 : 168;
    return (
      <svg viewBox="0 0 240 200" className="lab-svg" aria-hidden="true">
        <rect x="30" y="80" width="180" height="110" fill="#bcd9e4" opacity="0.8" />
        <path d="M30 80 Q60 74 90 80 T150 80 T210 80" fill="none" stroke="#3f6690" strokeWidth="2" />
        <path d="M30 20 V190 H210 V20" fill="none" stroke="#3b2f2a" strokeWidth="4" strokeLinejoin="round" />
        <g className="lab-muovi" style={{ transform: `translateY(${y}px)` }}>
          <Campione m={m} x={120} y={0} />
        </g>
      </svg>
    );
  }
  if (prova === 'conduce') {
    const accesa = fatta && r;
    return (
      <svg viewBox="0 0 240 200" className="lab-svg" aria-hidden="true">
        <rect x="20" y="120" width="40" height="64" rx="6" fill="#d9a441" stroke="#3b2f2a" strokeWidth="3" />
        <text x="40" y="140" textAnchor="middle" fontSize="16" fontWeight="800">+</text>
        <path d="M40 120 V60 H110 M40 184 V194 H200 V150" fill="none" stroke="#3b2f2a" strokeWidth="3" />
        <circle cx="150" cy="60" r="20" fill={accesa ? '#ffe27a' : '#f3efe4'} stroke="#3b2f2a" strokeWidth="3" />
        {accesa && <circle cx="150" cy="60" r="34" fill="#ffe27a" opacity="0.4" />}
        <path d="M110 60 H130 M170 60 H200 V110" fill="none" stroke="#3b2f2a" strokeWidth="3" />
        <path d="M192 110 L200 122 L208 110 M192 150 L200 138 L208 150" fill="none" stroke="#7a7a7a" strokeWidth="3" />
        <g className="lab-muovi" style={{ transform: `translate(${fatta ? 0 : -90}px, 0)`, opacity: fatta ? 1 : 0.6 }}>
          <Campione m={m} x={200} y={130} s={0.7} />
        </g>
      </svg>
    );
  }
  const attratto = fatta && r;
  return (
    <svg viewBox="0 0 240 200" className="lab-svg" aria-hidden="true">
      <g className="lab-muovi" style={{ transform: `translateX(${fatta ? 0 : -50}px)` }}>
        <path d="M150 40 H200 V160 H150 V130 H175 V70 H150 Z" fill="#a8432f" stroke="#3b2f2a" strokeWidth="3" strokeLinejoin="round" />
        <rect x="150" y="40" width="18" height="30" fill="#e9e2d0" stroke="#3b2f2a" strokeWidth="3" />
        <rect x="150" y="130" width="18" height="30" fill="#e9e2d0" stroke="#3b2f2a" strokeWidth="3" />
      </g>
      <path d="M10 170 H230" stroke="#8a5a34" strokeWidth="4" />
      <g className="lab-muovi" style={{ transform: `translateX(${attratto ? 70 : 0}px)` }}>
        <Campione m={m} x={60} y={100} />
      </g>
    </svg>
  );
}

export default function LaboratorioMateriali({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'laboratorio-materiali'>>) {
  const [scelto, setScelto] = useState<Materiale>(attivita.materiali[0]);
  const [prova, setProva] = useState<Prova>(attivita.prove[0]);
  const [previsione, setPrevisione] = useState<boolean | null>(null);
  const [esiti, setEsiti] = useState<Esiti>({});
  const esito = esiti[scelto.id]?.[prova];
  const totale = attivita.materiali.length * attivita.prove.length;
  const fatti = Object.values(esiti).reduce((n, e) => n + Object.keys(e).length, 0);
  const giuste = Object.values(esiti).reduce((n, e) => n + Object.values(e).filter((x) => x && x.previsione === x.risultato).length, 0);

  function faiProva() {
    if (previsione === null) return;
    const nuovi: Esiti = { ...esiti, [scelto.id]: { ...esiti[scelto.id], [prova]: { previsione, risultato: scelto[prova] } } };
    setEsiti(nuovi);
    reagisci(previsione === scelto[prova] ? 'gioia' : 'stupore');
    const n = Object.values(nuovi).reduce((k, e) => k + Object.keys(e).length, 0);
    if (n === totale) onCompletata();
  }
  function scegli(m: Materiale, p: Prova = prova) {
    setScelto(m);
    setProva(p);
    setPrevisione(null);
  }

  return (
    <div className="laboratorio">
      <div className="laboratorio-materiali" role="group" aria-label={L.scegli}>
        {attivita.materiali.map((m) => (
          <button key={m.id} type="button" className="scelta lab-materiale" aria-pressed={scelto.id === m.id} onClick={() => scegli(m)}>
            <span className="lab-pallino" style={{ background: m.colore ?? '#c9a77d' }} aria-hidden="true" />
            {m.icona && <span aria-hidden="true">{m.icona}</span>} {m.nome}
            {attivita.prove.every((p) => esiti[m.id]?.[p]) && <Icona nome="check" dimensione={16} />}
          </button>
        ))}
      </div>
      {attivita.prove.length > 1 && (
        <div className="gruppo-scelte" role="group">
          {attivita.prove.map((p) => (
            <button key={p} type="button" className="scelta" aria-pressed={prova === p} onClick={() => scegli(scelto, p)}>
              {DOMANDE[p]}
            </button>
          ))}
        </div>
      )}
      <div className="laboratorio-banco">
        <Animazione prova={prova} m={scelto} fatta={Boolean(esito)} />
        <div className="pila">
          <h3>
            {scelto.nome}: {DOMANDE[prova]}
          </h3>
          {!esito ? (
            <>
              <p>{L.prevedi}</p>
              <div className="riga">
                <button type="button" className="scelta" aria-pressed={previsione === true} onClick={() => setPrevisione(true)}>
                  {L.si}
                </button>
                <button type="button" className="scelta" aria-pressed={previsione === false} onClick={() => setPrevisione(false)}>
                  {L.no}
                </button>
                <button type="button" className="pulsante pulsante-primario" disabled={previsione === null} onClick={faiProva}>
                  <Icona nome="provetta" /> {L.prova}
                </button>
              </div>
            </>
          ) : (
            <div role="status" aria-live="polite">
              <p className="esito-grande">{RISULTATI[prova][esito.risultato ? 1 : 0]}</p>
              <p className={esito.previsione === esito.risultato ? 'esito esito-ok' : 'esito esito-no'}>{esito.previsione === esito.risultato ? L.previsioneGiusta : L.previsioneSbagliata}</p>
              {scelto.spiegazione && <p>{scelto.spiegazione}</p>}
            </div>
          )}
        </div>
      </div>
      <details className="quaderno" open={fatti > 0}>
        <summary>{L.tabella}</summary>
        <div className="tabella-scorri">
          <table>
            <thead>
              <tr>
                <th scope="col">Materiale</th>
                {attivita.prove.map((p) => (
                  <th key={p} scope="col">{DOMANDE[p]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attivita.materiali.map((m) => (
                <tr key={m.id}>
                  <th scope="row">{m.nome}</th>
                  {attivita.prove.map((p) => {
                    const e = esiti[m.id]?.[p];
                    return <td key={p}>{e ? `${e.risultato ? L.si : L.no}${e.previsione === e.risultato ? ' ✓' : ''}` : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      {fatti === totale && <p className="avviso avviso-ok">{fmt(L.fine, { giuste, tot: totale })}</p>}
    </div>
  );
}
