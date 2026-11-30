// Suoni sintetizzati con la Web Audio API: nessun file audio, nessuna licenza da rispettare.
// Effetti brevi (clic, timbro, premio, viaggio, giusto, sbagliato) e musica di sottofondo
// generata per ogni epoca. La musica è spenta all'inizio; tutto si regola nelle impostazioni.
import { useImpostazioni } from '../stato/impostazioni';
import { movimentoRidotto } from '../stato/qualita';

type Contesto = { ctx: AudioContext; effetti: GainNode; musica: GainNode };
let audio: Contesto | null = null;

function crea(): Contesto | null {
  if (audio) return audio;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const effetti = ctx.createGain();
  const musica = ctx.createGain();
  effetti.connect(ctx.destination);
  musica.connect(ctx.destination);
  audio = { ctx, effetti, musica };
  aggiornaVolumi();
  return audio;
}

function aggiornaVolumi() {
  if (!audio) return;
  const s = useImpostazioni.getState();
  audio.effetti.gain.value = s.effettiSonori ? s.volumeEffetti * 0.5 : 0;
  audio.musica.gain.setTargetAtTime(s.musica ? s.volumeMusica * 0.22 : 0, audio.ctx.currentTime, 0.4);
}

/** I browser permettono l'audio solo dopo un gesto: la prima volta che si tocca la pagina lo sblocchiamo. */
export function avviaSuoni() {
  const sblocca = () => {
    const a = crea();
    if (a && a.ctx.state === 'suspended') a.ctx.resume();
    if (useImpostazioni.getState().musica) avviaMusica();
  };
  window.addEventListener('pointerdown', sblocca, { once: true });
  window.addEventListener('keydown', sblocca, { once: true });
  // clic leggero sui pulsanti
  document.addEventListener('pointerdown', (e) => {
    const el = (e.target as HTMLElement | null)?.closest('.pulsante, .scelta, .passo, .opzione, .smista-pezzo, .memory-carta');
    if (el && !(el as HTMLButtonElement).disabled) suona('clic');
  });
  useImpostazioni.subscribe((s, prima) => {
    aggiornaVolumi();
    if (s.musica && !prima.musica) avviaMusica();
  });
}

function nota(a: Contesto, uscita: AudioNode, freq: number, inizio: number, durata: number, tipo: OscillatorType, volume: number, attacco = 0.005) {
  const o = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  o.type = tipo;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, inizio);
  g.gain.exponentialRampToValueAtTime(volume, inizio + attacco);
  g.gain.exponentialRampToValueAtTime(0.0001, inizio + durata);
  o.connect(g).connect(uscita);
  o.start(inizio);
  o.stop(inizio + durata + 0.05);
}

function rumore(a: Contesto, durata: number): AudioBufferSourceNode {
  const buf = a.ctx.createBuffer(1, Math.round(a.ctx.sampleRate * durata), a.ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.ctx.createBufferSource();
  s.buffer = buf;
  return s;
}

export type Suono = 'clic' | 'timbro' | 'premio' | 'viaggio' | 'giusto' | 'sbagliato';

export function suona(quale: Suono) {
  const s = useImpostazioni.getState();
  if (!s.effettiSonori) return;
  const a = crea();
  if (!a || a.ctx.state !== 'running') return;
  const t = a.ctx.currentTime + 0.01;
  const out = a.effetti;
  switch (quale) {
    case 'clic':
      nota(a, out, 1400, t, 0.04, 'triangle', 0.12);
      break;
    case 'giusto':
      nota(a, out, 660, t, 0.18, 'sine', 0.3);
      nota(a, out, 990, t + 0.09, 0.3, 'sine', 0.28);
      break;
    case 'sbagliato':
      nota(a, out, 330, t, 0.2, 'triangle', 0.22);
      nota(a, out, 262, t + 0.12, 0.3, 'triangle', 0.2);
      break;
    case 'timbro': {
      const n = rumore(a, 0.2);
      const f = a.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 600;
      const g = a.ctx.createGain();
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      n.connect(f).connect(g).connect(out);
      n.start(t);
      nota(a, out, 110, t, 0.25, 'sine', 0.6);
      break;
    }
    case 'premio':
      [523, 659, 784, 1047, 1319].forEach((f, i) => nota(a, out, f, t + i * 0.09, 0.9, 'sine', 0.22));
      [1047, 1568].forEach((f, i) => nota(a, out, f, t + 0.5 + i * 0.05, 1.4, 'triangle', 0.08));
      break;
    case 'viaggio': {
      const durata = movimentoRidotto() ? 0.8 : 3;
      const n = rumore(a, durata);
      const f = a.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.4;
      f.frequency.setValueAtTime(250, t);
      f.frequency.exponentialRampToValueAtTime(3200, t + durata * 0.8);
      const g = a.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + durata * 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
      n.connect(f).connect(g).connect(out);
      n.start(t);
      const o = a.ctx.createOscillator();
      const go = a.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(180, t);
      o.frequency.exponentialRampToValueAtTime(880, t + durata);
      go.gain.setValueAtTime(0.0001, t);
      go.gain.exponentialRampToValueAtTime(0.12, t + durata * 0.6);
      go.gain.exponentialRampToValueAtTime(0.0001, t + durata);
      o.connect(go).connect(out);
      o.start(t);
      o.stop(t + durata + 0.1);
      nota(a, out, 1568, t + durata * 0.95, 1.2, 'sine', 0.2);
      break;
    }
  }
}

// ---------------- Musica per epoca ----------------

interface Brano {
  bpm: number;
  battute: number; // battiti per accordo
  accordi: number[][]; // note MIDI
  scala: number[];
  strumento: (a: Contesto, freq: number, t: number, durata: number) => void;
  basso: (a: Contesto, freq: number, t: number, durata: number) => void;
  densita: number;
}

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function pizzico(tipo: OscillatorType, brillo: number, decadimento: number, vol: number) {
  return (a: Contesto, freq: number, t: number) => {
    const o = a.ctx.createOscillator();
    const f = a.ctx.createBiquadFilter();
    const g = a.ctx.createGain();
    o.type = tipo;
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * brillo, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.2, t + decadimento * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decadimento);
    o.connect(f).connect(g).connect(a.musica);
    o.start(t);
    o.stop(t + decadimento + 0.05);
  };
}

const BRANI: Record<string, Brano> = {
  rinascimento: { bpm: 84, battute: 4, accordi: [[50, 57, 62], [48, 55, 60], [53, 57, 60], [45, 52, 57]], scala: [62, 64, 65, 67, 69, 71, 72, 74], strumento: pizzico('sawtooth', 6, 1.2, 0.18), basso: pizzico('triangle', 4, 1.6, 0.22), densita: 0.55 },
  'grecia-antica': { bpm: 70, battute: 4, accordi: [[45, 52, 57], [43, 50, 55], [45, 52, 57], [40, 47, 52]], scala: [57, 59, 60, 64, 65, 69, 71, 72], strumento: pizzico('triangle', 8, 1.8, 0.2), basso: pizzico('sine', 3, 2.2, 0.25), densita: 0.4 },
  settecento: { bpm: 104, battute: 4, accordi: [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]], scala: [72, 74, 76, 77, 79, 81, 83, 84], strumento: pizzico('square', 5, 0.45, 0.1), basso: pizzico('square', 3, 0.35, 0.09), densita: 0.75 },
  ottocento: { bpm: 96, battute: 3, accordi: [[45, 52, 57], [41, 48, 53], [48, 55, 60], [43, 50, 55]], scala: [69, 71, 72, 74, 76, 77, 79, 81], strumento: pizzico('sine', 3, 1.6, 0.22), basso: pizzico('sine', 2.5, 1.4, 0.22), densita: 0.5 },
  'contemporaneo-laboratorio': { bpm: 92, battute: 4, accordi: [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]], scala: [72, 74, 76, 79, 81, 84, 86, 88], strumento: pizzico('sine', 4, 0.9, 0.14), basso: pizzico('triangle', 2, 2.6, 0.16), densita: 0.45 },
};

let epocaVoluta = 'contemporaneo-laboratorio';
let timer = 0;
let prossimo = 0;
let passo = 0;
let seme = 7;
const casuale = () => {
  seme = (seme * 16807) % 2147483647;
  return seme / 2147483647;
};

function pianifica() {
  const a = audio;
  if (!a || a.ctx.state !== 'running') return;
  const brano = BRANI[epocaVoluta] ?? BRANI['contemporaneo-laboratorio'];
  const battito = 60 / brano.bpm;
  while (prossimo < a.ctx.currentTime + 0.4) {
    const accordo = brano.accordi[Math.floor(passo / (brano.battute * 2)) % brano.accordi.length];
    const meta = passo % 2;
    const nellaBattuta = Math.floor(passo / 2) % brano.battute;
    if (meta === 0 && nellaBattuta === 0) brano.basso(a, hz(accordo[0] - 12), prossimo, battito * brano.battute);
    // accompagnamento: arpeggio dell'accordo
    if (meta === 0 || brano.densita > 0.6) brano.strumento(a, hz(accordo[(passo + nellaBattuta) % accordo.length] + 12), prossimo, battito);
    // melodia: note della scala vicine tra loro
    if (casuale() < brano.densita * 0.6) {
      const k = Math.floor(casuale() * brano.scala.length);
      brano.strumento(a, hz(brano.scala[k]), prossimo + 0.01, battito);
    }
    prossimo += battito / 2;
    passo++;
  }
}

function avviaMusica() {
  const a = crea();
  if (!a || timer) return;
  prossimo = a.ctx.currentTime + 0.2;
  timer = window.setInterval(pianifica, 120);
}

/** Le pagine indicano l'epoca: la musica cambia (se è accesa). */
export function impostaEpoca(epoca: string) {
  if (epoca === epocaVoluta) return;
  epocaVoluta = epoca;
  passo = 0;
}
