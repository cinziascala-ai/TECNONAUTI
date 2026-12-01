// Sicurezza in rete: stima semplificata della robustezza di una password e messaggi da riconoscere.
export const TENTATIVI_AL_SECONDO = 1e10; // un computer potente che prova password a caso
const COMUNI = ['password', 'qwerty', 'asdfgh', 'abc123', 'admin', 'ciao', 'amore', 'calcio', 'scuola', 'juve', 'inter', 'milan', 'napoli', 'roma', 'tecnonauti', 'iloveyou', 'ciaociao', 'forza'];

export function analizza(pw: string) {
  const minuscole = /[a-z]/.test(pw), maiuscole = /[A-Z]/.test(pw), cifre = /[0-9]/.test(pw), simboli = /[^a-zA-Z0-9]/.test(pw);
  const alfabeto = (minuscole ? 26 : 0) + (maiuscole ? 26 : 0) + (cifre ? 10 : 0) + (simboli ? 33 : 0);
  let bit = pw.length ? pw.length * Math.log2(Math.max(alfabeto, 2)) : 0;
  const basso = pw.toLowerCase();
  const comune = COMUNI.some((c) => basso.includes(c));
  const sequenza = /(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef)/.test(basso) || /(.)\1\1/.test(basso);
  const anno = /(19|20)\d\d/.test(pw);
  // le parole e gli schemi prevedibili vengono provati per primi: valgono molto meno
  if (comune) bit -= 25;
  if (sequenza) bit -= 12;
  if (anno) bit -= 8;
  bit = Math.max(0, bit);
  const secondi = Math.pow(2, bit) / 2 / TENTATIVI_AL_SECONDO;
  return { lunghezza: pw.length, minuscole, maiuscole, cifre, simboli, comune, sequenza, anno, bit, secondi };
}

export const ANNO = 365 * 24 * 3600;
export const LUNGHEZZA_MIN = 12, ANNI_MIN = 1000;
/** Sfida: una password di almeno 12 caratteri che resista almeno mille anni, senza parole comuni. */
export const robusta = (a: ReturnType<typeof analizza>) => a.lunghezza >= LUNGHEZZA_MIN && !a.comune && a.secondi >= ANNI_MIN * ANNO;

export type Giudizio = 'truffa' | 'affidabile';
export const MESSAGGI: { id: string; giudizio: Giudizio }[] = [
  { id: 'banca', giudizio: 'truffa' },
  { id: 'scuola', giudizio: 'affidabile' },
  { id: 'pacco', giudizio: 'truffa' },
  { id: 'gemme', giudizio: 'truffa' },
  { id: 'aggiornamento', giudizio: 'affidabile' },
  { id: 'amico', giudizio: 'truffa' },
];
