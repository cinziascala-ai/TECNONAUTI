// Esperimento "Scala": lo stesso oggetto disegnato su un foglio A4 con scale diverse, con le quote; poi le sfide di calcolo.
import { useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { Icona } from '../../componenti/Icone';
import { reagisci } from '../../avatar2/reazioni';
import { MATITA_2H, MATITA_HB } from '../matita';
import type { PropsAttivita } from '../registro';
import { leggiNumero, leggiScala, realeCm, rispostaGiusta, scriviNumero, suDisegnoMm, tipoScala } from './scala';

const S = T.attivita.scala;
const FOGLIO = { w: 297, h: 210 }; // A4 orizzontale, in mm
const MARGINE = 10;

export default function ScalaDisegno({ attivita, onCompletata }: PropsAttivita<AttivitaDi<'scala'>>) {
  const [oggetto, setOggetto] = useState(0);
  const [scala, setScala] = useState(attivita.scale[0]);
  const [giuste, setGiuste] = useState<Set<number>>(new Set());
  const o = attivita.oggetti[oggetto];
  const s = leggiScala(scala);
  const w = suDisegnoMm(o.larghezza, s), d = suDisegnoMm(o.profondita, s);
  const entra = w <= FOGLIO.w - 2 * MARGINE && d <= FOGLIO.h - 2 * MARGINE;
  const tipo = tipoScala(s);

  function giusta(i: number) {
    if (giuste.has(i)) return;
    const n = new Set(giuste).add(i);
    setGiuste(n);
    reagisci('gioia', 1500);
    if (n.size === attivita.sfide.length) onCompletata();
  }

  return (
    <div className="scala-disegno">
      <div className="riga">
        {attivita.oggetti.length > 1 && (
          <label className="campo campo-riga">
            {S.oggetto}
            <select value={oggetto} onChange={(e) => setOggetto(Number(e.target.value))}>
              {attivita.oggetti.map((x, i) => (
                <option key={i} value={i}>
                  {x.icona ? `${x.icona} ` : ''}
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="gruppo-scelte" role="group" aria-label={S.scegliScala}>
          {attivita.scale.map((x) => (
            <button key={x} type="button" className="scelta" aria-pressed={scala === x} onClick={() => setScala(x)}>
              {x}
            </button>
          ))}
        </span>
      </div>
      <p className="leggibile" aria-live="polite">
        {fmt(S.spiega, { scala, d: s.disegno, r: s.reale })} <strong>{S[tipo]}</strong>.{' '}
        {fmt(S.misure, { nome: o.nome, l: scriviNumero(o.larghezza), p: scriviNumero(o.profondita), dl: scriviNumero(w), dp: scriviNumero(d) })}
        {!entra && <> <strong className="testo-avviso">{S.nonEntra}</strong></>}
      </p>
      <Foglio w={w} d={d} entra={entra} realeL={o.larghezza} realeP={o.profondita} scala={scala} nome={o.nome} />
      {attivita.sfide.length > 0 && (
        <section className="scala-sfide">
          <h3>{S.sfide}</h3>
          <ol>
            {attivita.sfide.map((sf, i) => (
              <SfidaScala key={i} sfida={sf} risolta={giuste.has(i)} onGiusta={() => giusta(i)} />
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

function Foglio({ w, d, entra, realeL, realeP, scala, nome }: { w: number; d: number; entra: boolean; realeL: number; realeP: number; scala: string; nome: string }) {
  // l'oggetto si disegna centrato; se non entra, si vede che esce dal foglio
  const x = (FOGLIO.w - w) / 2, y = (FOGLIO.h - d) / 2 + 6;
  const fs = 6;
  const freccia = 'M0 0 L4 -1.6 L4 1.6 Z';
  return (
    <svg viewBox={`-20 -20 ${FOGLIO.w + 40} ${FOGLIO.h + 40}`} className="foglio-scala" role="img" aria-label={`${nome}, ${S.inScala} ${scala}`}>
      <defs>
        <clipPath id="foglio-a4">
          <rect x="0" y="0" width={FOGLIO.w} height={FOGLIO.h} />
        </clipPath>
      </defs>
      <rect x="0" y="0" width={FOGLIO.w} height={FOGLIO.h} fill="#fffdf8" stroke="#bfb3a3" strokeWidth="0.6" />
      <rect x={MARGINE} y={MARGINE} width={FOGLIO.w - 2 * MARGINE} height={FOGLIO.h - 2 * MARGINE} fill="none" stroke={MATITA_2H.colore} strokeWidth="0.4" />
      <text x={FOGLIO.w - MARGINE - 2} y={FOGLIO.h - MARGINE - 3} textAnchor="end" fontSize={fs} fill="#5c5048">
        {`A4 · ${S.scala} ${scala}`}
      </text>
      <g clipPath={entra ? undefined : 'url(#foglio-a4)'}>
        <rect x={x} y={y} width={w} height={d} fill="#f2e3c8" stroke={MATITA_HB.colore} strokeWidth="0.9" />
      </g>
      {!entra && <rect x={x} y={y} width={w} height={d} fill="none" stroke="#b3412e" strokeWidth="0.8" strokeDasharray="3 2" />}
      {entra && (
        <g stroke="#3b2f2a" strokeWidth="0.35" fill="#3b2f2a" fontSize={fs}>
          {/* quota della larghezza */}
          <line x1={x} y1={y - 3} x2={x} y2={y - 11} />
          <line x1={x + w} y1={y - 3} x2={x + w} y2={y - 11} />
          <line x1={x} y1={y - 8} x2={x + w} y2={y - 8} />
          <path d={freccia} transform={`translate(${x} ${y - 8})`} stroke="none" />
          <path d={freccia} transform={`translate(${x + w} ${y - 8}) rotate(180)`} stroke="none" />
          <text x={x + w / 2} y={y - 10} textAnchor="middle" stroke="none">
            {`${scriviNumero(realeL)} cm`}
          </text>
          {/* quota della profondità */}
          <line x1={x + w + 3} y1={y} x2={x + w + 11} y2={y} />
          <line x1={x + w + 3} y1={y + d} x2={x + w + 11} y2={y + d} />
          <line x1={x + w + 8} y1={y} x2={x + w + 8} y2={y + d} />
          <path d={freccia} transform={`translate(${x + w + 8} ${y}) rotate(90)`} stroke="none" />
          <path d={freccia} transform={`translate(${x + w + 8} ${y + d}) rotate(-90)`} stroke="none" />
          <text x={x + w + 10} y={y + d / 2 + 2} stroke="none">
            {`${scriviNumero(realeP)} cm`}
          </text>
        </g>
      )}
      <text x="0" y="-8" fontSize={fs} fill="#5c5048">
        {S.quoteReali}
      </text>
    </svg>
  );
}

type DatiSfida = AttivitaDi<'scala'>['sfide'][number];

function SfidaScala({ sfida, risolta, onGiusta }: { sfida: DatiSfida; risolta: boolean; onGiusta: () => void }) {
  const [testo, setTesto] = useState('');
  const [esito, setEsito] = useState<boolean | null>(null);
  const s = leggiScala(sfida.scala);
  const chiesto: 'disegno' | 'reale' = sfida.reale !== undefined ? 'disegno' : 'reale';
  const atteso = chiesto === 'disegno' ? suDisegnoMm(sfida.reale!, s) : realeCm(sfida.disegno!, s);
  const unita = chiesto === 'disegno' ? 'mm' : 'cm';

  function verifica() {
    const n = leggiNumero(testo);
    if (n === null) return setEsito(false);
    const ok = rispostaGiusta(chiesto, n, atteso, s);
    setEsito(ok);
    if (ok) onGiusta();
    else reagisci('concentrazione', 1200);
  }

  return (
    <li className="scala-sfida">
      <p className="leggibile">{sfida.testo}</p>
      <div className="riga">
        <label className="campo campo-riga">
          <span className="solo-lettore">{S.risposta}</span>
          <input type="text" inputMode="decimal" value={testo} onChange={(e) => { setTesto(e.target.value); setEsito(null); }} onKeyDown={(e) => e.key === 'Enter' && verifica()} style={{ width: '7rem' }} />
          <span>{unita}</span>
        </label>
        <button type="button" className="pulsante pulsante-piccolo" onClick={verifica}>
          {S.verifica}
        </button>
        {(risolta || esito !== null) && (
          <span className={risolta || esito ? 'chip chip-ok' : 'chip'} aria-live="polite">
            {risolta || esito ? (
              <>
                <Icona nome="check" dimensione={14} /> {fmt(S.giusto, { v: scriviNumero(atteso), u: unita })}
              </>
            ) : (
              S.riprova
            )}
          </span>
        )}
      </div>
    </li>
  );
}
