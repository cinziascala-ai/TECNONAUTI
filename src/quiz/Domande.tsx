// I sei tipi di domanda della prova finale.
import { useMemo, useState, type DragEvent } from 'react';
import type { Domanda, DomandaDi } from '../contenuti/schemi';
import { immagineTappa } from '../contenuti/media';
import { T, fmt } from '../config';
import { Illustrazione } from '../componenti/Illustrazione';
import { Icona } from '../componenti/Icone';
import { Figura } from '../illustrazioni/Figure';
import { mescola } from '../attivita/registro';
import { buchi, type Risposta } from './valutazione';

interface Props<D extends Domanda, R extends Risposta> {
  d: D;
  r: R;
  onCambia: (r: R) => void;
  bloccata: boolean;
  chiaveTappa: string;
}

function SceltaMultipla({ d, r, onCambia, bloccata }: Props<DomandaDi<'scelta-multipla'>, Extract<Risposta, { tipo: 'scelta-multipla' }>>) {
  return (
    <div className="opzioni" role="radiogroup" aria-label={d.domanda}>
      {d.opzioni.map((o, i) => {
        const stato = bloccata ? (i === d.corretta ? 'giusta' : r.scelta === i ? 'sbagliata' : '') : '';
        return (
          <button key={i} type="button" role="radio" aria-checked={r.scelta === i} disabled={bloccata} className={`opzione ${stato}`} onClick={() => onCambia({ ...r, scelta: i })}>
            <span className="opzione-lettera" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
            <span className="leggibile">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

function VeroFalso({ d, r, onCambia, bloccata }: Props<DomandaDi<'vero-falso'>, Extract<Risposta, { tipo: 'vero-falso' }>>) {
  return (
    <div className="opzioni opzioni-vf" role="radiogroup" aria-label={d.domanda}>
      {[true, false].map((v) => {
        const stato = bloccata ? (v === d.corretta ? 'giusta' : r.valore === v ? 'sbagliata' : '') : '';
        return (
          <button key={String(v)} type="button" role="radio" aria-checked={r.valore === v} disabled={bloccata} className={`opzione ${stato}`} onClick={() => onCambia({ ...r, valore: v })}>
            {v ? T.quiz.vero : T.quiz.falso}
          </button>
        );
      })}
    </div>
  );
}

function Abbinamento({ d, r, onCambia, bloccata }: Props<DomandaDi<'abbinamento'>, Extract<Risposta, { tipo: 'abbinamento' }>>) {
  const destre = useMemo(() => mescola(d.coppie.map((_, i) => i)), [d]);
  return (
    <div className="abbinamento">
      {d.coppie.map((c, i) => {
        const v = r.abbinamenti[i];
        const stato = bloccata ? (v === i ? 'giusta' : 'sbagliata') : '';
        return (
          <label key={i} className={`abbinamento-riga ${stato}`}>
            <span className="abbinamento-sinistra leggibile">{c.sinistra}</span>
            <Icona nome="destra" />
            <select
              value={v ?? ''}
              disabled={bloccata}
              onChange={(e) => {
                const a = [...r.abbinamenti];
                a[i] = e.target.value === '' ? null : Number(e.target.value);
                onCambia({ ...r, abbinamenti: a });
              }}
            >
              <option value="">{T.quiz.scegli}</option>
              {destre.map((j) => (
                <option key={j} value={j}>
                  {d.coppie[j].destra}
                </option>
              ))}
            </select>
            {bloccata && v !== i && <span className="piccolo">✓ {c.destra}</span>}
          </label>
        );
      })}
    </div>
  );
}

function Ordinamento({ d, r, onCambia, bloccata }: Props<DomandaDi<'ordinamento'>, Extract<Risposta, { tipo: 'ordinamento' }>>) {
  const sposta = (i: number, delta: number) => {
    const o = [...r.ordine];
    const j = i + delta;
    if (j < 0 || j >= o.length) return;
    [o[i], o[j]] = [o[j], o[i]];
    onCambia({ ...r, ordine: o });
  };
  return (
    <ol className="ordinamento">
      {r.ordine.map((idx, i) => (
        <li key={idx} className={bloccata ? (idx === i ? 'giusta' : 'sbagliata') : ''}>
          <span className="ordinamento-numero" aria-hidden="true">{i + 1}</span>
          <span className="ordinamento-testo leggibile">{d.elementi[idx]}</span>
          {!bloccata && (
            <span className="ordinamento-comandi">
              <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label={`${T.quiz.su}: ${d.elementi[idx]}`} disabled={i === 0} onClick={() => sposta(i, -1)}>
                ▲
              </button>
              <button type="button" className="pulsante pulsante-piccolo pulsante-icona" aria-label={`${T.quiz.giu}: ${d.elementi[idx]}`} disabled={i === r.ordine.length - 1} onClick={() => sposta(i, 1)}>
                ▼
              </button>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function Completamento({ d, r, onCambia, bloccata }: Props<DomandaDi<'completamento'>, Extract<Risposta, { tipo: 'completamento' }>>) {
  const attese = buchi(d.testo);
  const banca = useMemo(() => mescola([...attese.map((a) => a[0]), ...d.distrattori]), [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const pezzi = d.testo.split(/\[\[[^\]]+\]\]/);
  const imposta = (i: number, v: string) => {
    const p = [...r.parole];
    p[i] = v;
    onCambia({ ...r, parole: p });
  };
  return (
    <div className="completamento">
      <p className="completamento-testo leggibile">
        {pezzi.map((pezzo, i) => (
          <span key={i}>
            {pezzo}
            {i < attese.length &&
              (d.banca ? (
                <select aria-label={`Spazio ${i + 1}`} value={r.parole[i]} disabled={bloccata} onChange={(e) => imposta(i, e.target.value)}>
                  <option value="">…</option>
                  {banca.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              ) : (
                <input type="text" aria-label={`Spazio ${i + 1}`} value={r.parole[i]} disabled={bloccata} onChange={(e) => imposta(i, e.target.value)} size={Math.max(6, attese[i][0].length + 2)} autoComplete="off" spellCheck={false} />
              ))}
          </span>
        ))}
      </p>
    </div>
  );
}

function TrascinaImmagine({ d, r, onCambia, bloccata, chiaveTappa }: Props<DomandaDi<'trascina-immagine'>, Extract<Risposta, { tipo: 'trascina-immagine' }>>) {
  const [scelta, setScelta] = useState<number | null>(null);
  const ordine = useMemo(() => mescola(d.etichette.map((_, i) => i)), [d]);
  const metti = (zona: number) => {
    if (scelta === null || bloccata) return;
    const p = r.posizioni.map((z) => (z === zona ? null : z));
    p[scelta] = zona;
    onCambia({ ...r, posizioni: p });
    setScelta(null);
  };
  const trascina = (e: DragEvent, i: number) => e.dataTransfer.setData('text/plain', String(i));
  return (
    <div className="trascina">
      <p className="tenue piccolo">{scelta === null ? T.quiz.trascina : fmt(T.quiz.etichettaScelta, { t: d.etichette[scelta].testo })}</p>
      <div className="trascina-etichette">
        {ordine.map((i) => {
          const zona = r.posizioni[i];
          return (
            <button key={i} type="button" draggable={!bloccata} onDragStart={(e) => { setScelta(i); trascina(e, i); }} className={`etichetta-trascina ${scelta === i ? 'scelta-attiva' : ''} ${zona !== null ? 'posata' : ''} ${bloccata ? (zona === i ? 'giusta' : 'sbagliata') : ''}`} aria-pressed={scelta === i} disabled={bloccata} onClick={() => setScelta(scelta === i ? null : i)}>
              {d.etichette[i].testo}
              {zona !== null && <span className="piccolo"> → {zona + 1}</span>}
            </button>
          );
        })}
      </div>
      <div className="trascina-immagine">
        {d.figura ? <Figura id={d.figura} titolo={d.domanda} /> : <Illustrazione sorgente={immagineTappa(chiaveTappa, d.immagine ?? '')} alt={d.domanda} />}
        {d.etichette.map((e, zona) => {
          const posata = r.posizioni.findIndex((z) => z === zona);
          return (
            <button
              key={zona}
              type="button"
              className={`zona ${posata >= 0 ? 'piena' : ''} ${bloccata ? (posata === zona ? 'giusta' : 'sbagliata') : ''}`}
              style={{ left: `${e.x}%`, top: `${e.y}%` }}
              aria-label={`${fmt(T.quiz.punto, { n: zona + 1 })}${posata >= 0 ? `: ${d.etichette[posata].testo}` : ''}`}
              disabled={bloccata}
              onClick={() => metti(zona)}
              onDragOver={(ev) => ev.preventDefault()}
              onDrop={(ev) => {
                ev.preventDefault();
                const i = Number(ev.dataTransfer.getData('text/plain'));
                const p = r.posizioni.map((z) => (z === zona ? null : z));
                p[i] = zona;
                onCambia({ ...r, posizioni: p });
                setScelta(null);
              }}
            >
              {posata >= 0 ? d.etichette[posata].testo : zona + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function VistaDomanda({ d, r, onCambia, bloccata, chiaveTappa }: { d: Domanda; r: Risposta; onCambia: (r: Risposta) => void; bloccata: boolean; chiaveTappa: string }) {
  const comuni = { onCambia, bloccata, chiaveTappa } as const;
  switch (d.tipo) {
    case 'scelta-multipla':
      return <SceltaMultipla d={d} r={r as never} {...comuni} />;
    case 'vero-falso':
      return <VeroFalso d={d} r={r as never} {...comuni} />;
    case 'abbinamento':
      return <Abbinamento d={d} r={r as never} {...comuni} />;
    case 'ordinamento':
      return <Ordinamento d={d} r={r as never} {...comuni} />;
    case 'completamento':
      return <Completamento d={d} r={r as never} {...comuni} />;
    case 'trascina-immagine':
      return <TrascinaImmagine d={d} r={r as never} {...comuni} />;
  }
}
