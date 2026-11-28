// Invio dei risultati al Foglio Google del docente (opzionale, tramite Google Apps Script).
// Se in configurazione.json "urlScriptRisultati" è vuoto, il pulsante non compare.
import { useEffect } from 'react';
import { config } from '../config';
import { aggiungiInCoda, togliDaCoda, useProgressi } from '../stato/progressi';
import type { DatiRiepilogo } from './valutazione';

export const invioAttivo = /^https:\/\/script\.google(usercontent)?\.com\//.test(config.urlScriptRisultati ?? '');

export type EsitoInvio = 'inviato' | 'inviato-non-confermato' | 'in-coda' | 'errore';

export function datiDaInviare(r: DatiRiepilogo, codice: string): Record<string, unknown> {
  // Solo i dati minimi necessari.
  return {
    versione: 1,
    app: config.nomeApp,
    data: r.data,
    nome: r.nome.trim(),
    cognome: r.cognome.trim(),
    classe: r.classe.trim().toUpperCase(),
    tappa: r.chiaveTappa,
    titoloTappa: r.titoloTappa,
    punteggio: r.punteggio,
    totale: r.totale,
    percentuale: r.percentuale,
    superata: r.superata,
    punti: r.risposte.map((x) => `${x.punti}/${x.max}`).join(','),
    risposte: r.risposte.map((x, i) => `${i + 1}) ${x.data}`).join(' | ').slice(0, 2000),
    codice,
  };
}

async function spedisci(dati: Record<string, unknown>): Promise<'inviato' | 'inviato-non-confermato'> {
  const corpo = JSON.stringify(dati);
  try {
    // "text/plain" evita la richiesta preliminare CORS, che Apps Script non gestisce
    const risposta = await fetch(config.urlScriptRisultati, { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' });
    const json = (await risposta.json().catch(() => null)) as { ok?: boolean } | null;
    if (json?.ok) return 'inviato';
    if (risposta.ok) return 'inviato-non-confermato';
    throw new Error(`HTTP ${risposta.status}`);
  } catch (e) {
    if (e instanceof TypeError) {
      // la risposta non è leggibile (CORS): inviamo "alla cieca"; il foglio scarta i doppioni
      await fetch(config.urlScriptRisultati, { method: 'POST', body: corpo, mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      return 'inviato-non-confermato';
    }
    throw e;
  }
}

export async function inviaRisultato(dati: Record<string, unknown>): Promise<EsitoInvio> {
  if (!invioAttivo) return 'errore';
  const id = String(dati.codice);
  if (!navigator.onLine) {
    aggiungiInCoda({ id, dati, tentativi: 0 });
    return 'in-coda';
  }
  try {
    return await spedisci(dati);
  } catch {
    aggiungiInCoda({ id, dati, tentativi: 1 });
    return navigator.onLine ? 'errore' : 'in-coda';
  }
}

/** Riprova a inviare i risultati rimasti in coda quando torna la connessione. */
export function AvviaCodaInvii() {
  const coda = useProgressi((s) => s.coda);
  useEffect(() => {
    if (!invioAttivo || !coda.length) return;
    const prova = async () => {
      if (!navigator.onLine) return;
      for (const invio of useProgressi.getState().coda) {
        if (invio.tentativi > 8) {
          togliDaCoda(invio.id);
          continue;
        }
        try {
          await spedisci(invio.dati);
          togliDaCoda(invio.id);
        } catch {
          aggiungiInCoda({ ...invio, tentativi: invio.tentativi + 1 });
        }
      }
    };
    prova();
    window.addEventListener('online', prova);
    return () => window.removeEventListener('online', prova);
  }, [coda.length]);
  return null;
}
