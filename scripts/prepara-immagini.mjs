// Prepara immagini e audio per il web.
//  - crea le versioni WebP in tre misure (480 smartphone, 960 tablet/PC, 1920 LIM)
//  - rende trasparente lo sfondo bianco delle figure da scontornare
//    (guida-*.png, macchina-del-tempo.png, timbro-base.png, *-scontorna.png)
//  - copia SVG e audio
//  - crea le icone dell'app
//  - scrive l'elenco dei file in src/generato/media.json
// Si avvia da solo con "npm run dev" e "npm run build". A mano: "npm run immagini".

import { readdirSync, statSync, mkdirSync, writeFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join, relative, dirname, extname, basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');
const uscita = join(radice, 'public', 'generato');
const fileManifest = join(radice, 'src', 'generato', 'media.json');
const LARGHEZZE = [480, 960, 1920];
const RASTER = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const AUDIO = new Set(['.mp3', '.ogg', '.m4a', '.wav']);

let sharp = null;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('[immagini] La libreria "sharp" non è disponibile: le immagini verranno solo copiate.');
}

function elencaFile(cartella) {
  if (!existsSync(cartella)) return [];
  const risultato = [];
  for (const nome of readdirSync(cartella)) {
    if (nome.startsWith('.')) continue;
    const percorso = join(cartella, nome);
    const info = statSync(percorso);
    if (info.isDirectory()) risultato.push(...elencaFile(percorso));
    else risultato.push(percorso);
  }
  return risultato;
}

function daScontornare(nomeFile) {
  const n = basename(nomeFile, extname(nomeFile)).toLowerCase();
  return n.startsWith('guida-') || n === 'macchina-del-tempo' || n === 'timbro-base' || n.endsWith('-scontorna');
}

function aggiornato(sorgente, destinazione) {
  return existsSync(destinazione) && statSync(destinazione).mtimeMs >= statSync(sorgente).mtimeMs;
}

/** Rende trasparente il bianco collegato ai bordi (non tocca il bianco "interno", es. gli occhi). */
async function scontorna(percorso) {
  const { data, info } = await sharp(percorso).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const sfondo = new Uint8Array(w * h);
  const chiaro = (i) => {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const min = Math.min(r, g, b), max = Math.max(r, g, b);
    return min > 228 && max - min < 24;
  };
  const coda = new Int32Array(w * h);
  let testa = 0, fine = 0;
  const aggiungi = (i) => {
    if (!sfondo[i] && chiaro(i)) { sfondo[i] = 1; coda[fine++] = i; }
  };
  for (let x = 0; x < w; x++) { aggiungi(x); aggiungi((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { aggiungi(y * w); aggiungi(y * w + w - 1); }
  while (testa < fine) {
    const i = coda[testa++];
    const x = i % w, y = (i - x) / w;
    if (x > 0) aggiungi(i - 1);
    if (x < w - 1) aggiungi(i + 1);
    if (y > 0) aggiungi(i - w);
    if (y < h - 1) aggiungi(i + w);
  }
  for (let i = 0; i < w * h; i++) {
    if (sfondo[i]) { data[i * 4 + 3] = 0; continue; }
    // bordo morbido: i pixel chiari vicini allo sfondo diventano semitrasparenti
    const x = i % w, y = (i - x) / w;
    const vicino = (x > 0 && sfondo[i - 1]) || (x < w - 1 && sfondo[i + 1]) || (y > 0 && sfondo[i - w]) || (y < h - 1 && sfondo[i + w]);
    if (vicino) {
      const min = Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
      if (min > 190) data[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, (255 - min) / 65)) * 255);
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png();
}

async function preparaRaster(sorgente, chiaveSenzaEstensione) {
  const base = posix.join('generato', chiaveSenzaEstensione);
  const meta = sharp ? await sharp(sorgente).metadata() : { width: 0, height: 0 };
  const larghezze = LARGHEZZE.filter((l, i) => i === 0 || !meta.width || meta.width >= l * 0.75);
  const trasparente = daScontornare(sorgente);
  if (!sharp) {
    const dest = join(radice, 'public', base + extname(sorgente));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(sorgente, dest);
    return { tipo: 'file', url: base + extname(sorgente) };
  }
  let lavorata = null;
  for (const l of larghezze) {
    const dest = join(radice, 'public', `${base}-${l}.webp`);
    if (aggiornato(sorgente, dest)) continue;
    mkdirSync(dirname(dest), { recursive: true });
    if (trasparente && !lavorata) lavorata = await (await scontorna(sorgente)).toBuffer();
    const img = sharp(lavorata ?? sorgente).resize({ width: l, withoutEnlargement: true });
    await img.webp({ quality: 82, alphaQuality: 90 }).toFile(dest);
  }
  return { tipo: 'immagine', base, larghezze, w: meta.width ?? 0, h: meta.height ?? 0, trasparente };
}

function copia(sorgente, chiave, tipo) {
  const url = posix.join('generato', chiave);
  const dest = join(radice, 'public', url);
  if (!aggiornato(sorgente, dest)) {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(sorgente, dest);
  }
  return { tipo, url };
}

async function creaIcone() {
  const svg = join(radice, 'public', 'icona.svg');
  if (!sharp || !existsSync(svg)) return;
  const cartella = join(radice, 'public', 'icone');
  mkdirSync(cartella, { recursive: true });
  const sorgente = readFileSync(svg);
  for (const lato of [192, 512]) {
    const dest = join(cartella, `icona-${lato}.png`);
    if (!aggiornato(svg, dest)) await sharp(sorgente, { density: 300 }).resize(lato, lato).png().toFile(dest);
  }
  const mask = join(cartella, 'icona-maskable-512.png');
  if (!aggiornato(svg, mask)) {
    const interno = await sharp(sorgente, { density: 300 }).resize(360, 360).png().toBuffer();
    await sharp({ create: { width: 512, height: 512, channels: 4, background: '#f6efe2' } })
      .composite([{ input: interno, gravity: 'center' }]).png().toFile(mask);
  }
}

async function principale() {
  const manifest = {};
  const sorgenti = [];
  // immagini comuni
  for (const f of elencaFile(join(radice, 'public', 'immagini'))) {
    sorgenti.push({ file: f, chiave: relative(join(radice, 'public', 'immagini'), f).split('\\').join('/') });
  }
  // immagini e audio delle tappe (anche _modello resta escluso: non è una classe)
  const content = join(radice, 'content');
  if (existsSync(content)) {
    for (const classe of readdirSync(content).filter((n) => n.startsWith('classe-'))) {
      for (const f of elencaFile(join(content, classe))) {
        const rel = relative(content, f).split('\\').join('/');
        if (/\/(immagini|audio)\//.test(rel)) sorgenti.push({ file: f, chiave: rel });
      }
    }
  }
  let errori = 0;
  for (const { file, chiave } of sorgenti) {
    const est = extname(file).toLowerCase();
    try {
      if (RASTER.has(est)) manifest[chiave] = await preparaRaster(file, chiave.slice(0, -est.length));
      else if (est === '.svg') manifest[chiave] = copia(file, chiave, 'svg');
      else if (AUDIO.has(est)) manifest[chiave] = copia(file, chiave, 'audio');
    } catch (e) {
      errori++;
      console.warn(`[immagini] Non riesco a preparare "${chiave}": ${e.message}`);
    }
  }
  await creaIcone().catch((e) => console.warn('[immagini] Icone non create:', e.message));
  mkdirSync(dirname(fileManifest), { recursive: true });
  writeFileSync(fileManifest, JSON.stringify(manifest, null, 2));
  console.log(`[immagini] Pronti ${Object.keys(manifest).length} file${errori ? `, ${errori} con problemi` : ''}.`);
}

await principale();
