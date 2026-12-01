// Esperimento "Difenditi in rete": inventare una password robusta e riconoscere i messaggi truffa.
import { useEffect, useRef, useState } from 'react';
import type { AttivitaDi } from '../../contenuti/schemi';
import { T, fmt } from '../../config';
import { reagisci } from '../../avatar2/reazioni';
import type { PropsAttivita } from '../registro';
import { ANNO, ANNI_MIN, LUNGHEZZA_MIN, MESSAGGI, analizza, robusta, type Giudizio } from './sicurezza';

const K = T.attivita.sicurezzaRete;

/** Il tempo per indovinare la password, in parole. */
function durata(s: number): string {
  if (s < 1) return K.tempi.subito;
  const passi: [number, keyof typeof K.tempi][] = [[60, 'secondi'], [3600, 'minuti'], [86400, 'ore'], [ANNO, 'giorni']];
  const unita = [1, 60, 3600, 86400];
  for (let i = 0; i < passi.length; i++) if (s < passi[i][0]) return fmt(K.tempi[passi[i][1]], { n: Math.round(s / unita[i]) });
  const anni = s / ANNO;
  if (anni < 1e6) return fmt(K.tempi.anni, { n: Math.round(anni).toLocaleString('it-IT') });
  if (anni < 1.4e10) return fmt(K.tempi.milioni, { n: Math.round(anni / 1e6).toLocaleString('it-IT') });
  return K.tempi.universo;
}

export default function SicurezzaRete({ onCompletata }: PropsAttivita<AttivitaDi<'sicurezza-rete'>>) {
  const [pw, setPw] = useState('');
  const [presa, setPresa] = useState(false);
  const [risposte, setRisposte] = useState<Record<string, Giudizio>>({});
  const fatto = useRef(false);
  const a = analizza(pw);
  const ok = robusta(a);
  useEffect(() => {
    if (ok && !presa) {
      setPresa(true);
      reagisci('gioia', 1000);
    }
  }, [ok, presa]);
  const giuste = MESSAGGI.filter((m) => risposte[m.id] === m.giudizio).length;
  useEffect(() => {
    if (presa && giuste === MESSAGGI.length && !fatto.current) {
      fatto.current = true;
      reagisci('gioia', 1600);
      onCompletata();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presa, giuste]);
  const livello = a.secondi < 3600 ? 0 : a.secondi < ANNO ? 1 : a.secondi < ANNI_MIN * ANNO ? 2 : 3;
  const controlli: [boolean, string][] = [
    [a.lunghezza >= LUNGHEZZA_MIN, fmt(K.controlli.lunghezza, { m: LUNGHEZZA_MIN, n: a.lunghezza })],
    [a.minuscole && a.maiuscole, K.controlli.maiuscole],
    [a.cifre, K.controlli.cifre],
    [a.simboli, K.controlli.simboli],
    [!a.comune, K.controlli.comune],
    [!a.sequenza && !a.anno, K.controlli.schemi],
  ];

  return (
    <div className="sicurezza">
      <section>
        <h3>{K.parte1}</h3>
        <p className="sfida-testo"><strong>{fmt(K.sfida1, { m: LUNGHEZZA_MIN, a: ANNI_MIN.toLocaleString('it-IT') })}</strong></p>
        <p className="avviso piccolo">{K.attenzione}</p>
        <label className="campo">
          <span>{K.etichetta}</span>
          <input type="text" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={64} />
        </label>
        <div className="barra-fondo" aria-hidden="true"><span style={{ width: `${pw ? 25 * (livello + 1) : 0}%`, background: ['#a8432f', '#c98d1e', '#7aa35a', '#2f7d4f'][livello] }} /></div>
        <p aria-live="polite"><strong>{pw ? fmt(K.tempo, { t: durata(a.secondi) }) : K.vuota}</strong></p>
        <ul className="sfide-elenco">
          {controlli.map(([v, t], i) => <li key={i} className={v ? 'sfida-ok' : ''}>{v ? '✓ ' : '✗ '}{t}</li>)}
        </ul>
        <p className={presa ? 'esito esito-ok' : 'esito'}>{presa ? K.robusta : K.consiglio}</p>
      </section>
      <section>
        <h3>{K.parte2}</h3>
        <p className="sfida-testo"><strong>{K.sfida2}</strong></p>
        <ul className="sicurezza-messaggi">
          {MESSAGGI.map((m) => {
            const t = K.messaggi[m.id as keyof typeof K.messaggi];
            const r = risposte[m.id];
            return (
              <li key={m.id} className={r === m.giudizio ? 'sfida-ok' : ''}>
                <p className="piccolo tenue">{t.da}</p>
                <p className="sicurezza-fumetto">{t.testo}</p>
                <div className="gruppo-scelte" role="group" aria-label={t.da}>
                  {(['truffa', 'affidabile'] as const).map((g) => (
                    <button key={g} type="button" className="scelta" aria-pressed={r === g} onClick={() => { setRisposte((x) => ({ ...x, [m.id]: g })); if (g === m.giudizio) reagisci('gioia', 700); }}>{K.giudizi[g]}</button>
                  ))}
                </div>
                {r && <p className="piccolo" aria-live="polite">{r === m.giudizio ? '✓ ' + t.perche : K.riprova}</p>}
              </li>
            );
          })}
        </ul>
        <p className={giuste === MESSAGGI.length ? 'esito esito-ok' : 'esito'}>{giuste === MESSAGGI.length ? K.tutti : fmt(K.contatore, { n: giuste, t: MESSAGGI.length })}</p>
      </section>
      <p className="tenue piccolo leggibile">{K.spiega}</p>
    </div>
  );
}
