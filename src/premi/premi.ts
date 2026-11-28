// Calcolo di punti esperienza, livelli, medaglie e accessori a partire dai progressi.
// Tutto viene ricalcolato dai progressi: ripetere un'attività non fa "barare".
import type { Condizione, Premi } from '../contenuti/schemi';
import type { VoceTappa } from '../contenuti/carica';
import type { Progressi } from '../stato/progressi';
import type { IdAccessorio } from '../contenuti/elenchi';

export interface Riepilogo {
  xp: number;
  livello: { livello: number; nome: string; xp: number };
  prossimo?: { livello: number; nome: string; xp: number };
  timbri: number;
  attivitaCompletate: number;
  medaglie: string[];
  accessori: IdAccessorio[];
}

export function calcolaXp(progressi: Progressi, catalogo: VoceTappa[], premi: Premi): number {
  let xp = 0;
  for (const voce of catalogo) {
    const p = progressi.tappe[voce.chiave];
    if (!p || !voce.tappa) continue;
    if (p.arrivato) xp += premi.punti.arrivo;
    xp += p.esplorati.length * premi.punti.esplorazione;
    if (p.teoriaLetta) xp += premi.punti.teoria;
    xp += p.attivita.filter((i) => i < voce.tappa!.attivita.length).length * premi.punti.attivita;
    xp += Math.round(((p.migliorePercentuale ?? 0) / 100) * premi.punti.provaMassimo);
  }
  return xp;
}

function soddisfatta(c: Condizione, progressi: Progressi, catalogo: VoceTappa[], livello: number): boolean {
  const conTimbro = catalogo.filter((v) => progressi.tappe[v.chiave]?.timbro);
  switch (c.tipo) {
    case 'sempre':
      return true;
    case 'tappeCompletate':
      return conTimbro.length >= c.numero;
    case 'tappa':
      return Boolean(progressi.tappe[c.tappa]?.timbro);
    case 'punteggioPieno':
      return Object.values(progressi.tappe).some((p) => p.migliorePercentuale === 100);
    case 'livello':
      return livello >= c.livello;
    case 'area':
      return conTimbro.filter((v) => v.tappa?.area === c.area).length >= c.numero;
    case 'attivitaCompletate':
      return Object.values(progressi.tappe).reduce((n, p) => n + p.attivita.length, 0) >= c.numero;
  }
}

/** Spiega a parole come si ottiene un premio. */
export function descriviCondizione(c: Condizione, catalogo: VoceTappa[]): string {
  switch (c.tipo) {
    case 'sempre':
      return 'disponibile da subito';
    case 'tappeCompletate':
      return c.numero === 1 ? 'completa una tappa' : `completa ${c.numero} tappe`;
    case 'tappa': {
      const t = catalogo.find((v) => v.chiave === c.tappa)?.tappa;
      return t ? `completa la tappa «${t.titolo}» (${t.luogo.nome})` : 'completa una tappa speciale';
    }
    case 'punteggioPieno':
      return 'rispondi bene a tutte le domande di una prova';
    case 'livello':
      return `raggiungi il livello ${c.livello}`;
    case 'area':
      return `completa ${c.numero === 1 ? 'una tappa' : `${c.numero} tappe`} di ${c.area}`;
    case 'attivitaCompletate':
      return `completa ${c.numero} esperimenti o giochi`;
  }
}

export function calcolaRiepilogo(progressi: Progressi, catalogo: VoceTappa[], premi: Premi): Riepilogo {
  const xp = calcolaXp(progressi, catalogo, premi);
  const livelli = [...premi.livelli].sort((a, b) => a.xp - b.xp);
  const livello = [...livelli].reverse().find((l) => xp >= l.xp) ?? livelli[0];
  const prossimo = livelli.find((l) => l.xp > xp);
  return {
    xp,
    livello,
    prossimo,
    timbri: catalogo.filter((v) => progressi.tappe[v.chiave]?.timbro).length,
    attivitaCompletate: Object.values(progressi.tappe).reduce((n, p) => n + p.attivita.length, 0),
    medaglie: premi.medaglie.filter((m) => soddisfatta(m.condizione, progressi, catalogo, livello.livello)).map((m) => m.id),
    accessori: premi.accessori.filter((a) => soddisfatta(a.condizione, progressi, catalogo, livello.livello)).map((a) => a.id),
  };
}
