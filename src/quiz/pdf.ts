// PDF del riepilogo della prova (jsPDF viene caricato solo quando serve).
import { T, config } from '../config';
import type { DatiRiepilogo } from './valutazione';

/** I caratteri standard del PDF non hanno emoji e simboli rari: li togliamo. */
function pulisci(s: string): string {
  return s
    .replace(/→/g, '->')
    .replace(/[≈]/g, '~')
    .replace(/[^\u0000-ÿ€‘’“”–—…•]/g, '')
    .trim();
}

export function nomeFilePdf(r: DatiRiepilogo): string {
  const pezzo = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `riepilogo-${pezzo(r.chiaveTappa.split('/')[1] ?? r.chiaveTappa)}-${pezzo(r.cognome)}-${pezzo(r.nome)}-${r.data.slice(0, 10)}.pdf`;
}

export async function scaricaPdf(r: DatiRiepilogo, codice: string) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 210, M = 16, larghezza = L - 2 * M;
  let y = 18;
  const nuovaPagina = (spazio: number) => {
    if (y + spazio > 280) {
      doc.addPage();
      y = 18;
    }
  };
  doc.setFillColor(246, 239, 226);
  doc.rect(0, 0, L, 34, 'F');
  doc.setTextColor(181, 83, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(pulisci(config.nomeApp.toUpperCase()), M, y);
  doc.setTextColor(59, 47, 42);
  doc.setFontSize(19);
  doc.text(pulisci(T.riepilogo.titolo), M, y + 9);
  y = 44;
  doc.setFontSize(11);
  const riga = (etichetta: string, valore: string) => {
    doc.setFont('helvetica', 'bold');
    doc.text(pulisci(etichetta), M, y);
    doc.setFont('helvetica', 'normal');
    const testo = doc.splitTextToSize(pulisci(valore), larghezza - 40);
    doc.text(testo, M + 40, y);
    y += 6.5 * testo.length;
  };
  riga(T.riepilogo.studente, `${r.nome} ${r.cognome} - ${r.classe}`);
  riga(T.riepilogo.tappa, r.titoloTappa);
  riga(T.riepilogo.data, new Date(r.data).toLocaleString('it-IT', { dateStyle: 'long', timeStyle: 'short' }));
  riga(T.riepilogo.punteggio, `${String(r.punteggio).replace('.', ',')} / ${r.totale}  (${r.percentuale}%)`);
  riga(T.riepilogo.esito, `${r.superata ? T.riepilogo.superata : T.riepilogo.nonSuperata} (soglia ${r.soglia}%)`);
  y += 4;
  doc.setDrawColor(205, 185, 152);
  doc.line(M, y, L - M, y);
  y += 8;
  r.risposte.forEach((x, i) => {
    const domanda = doc.splitTextToSize(pulisci(`${i + 1}. ${x.domanda}`), larghezza - 22);
    const data = doc.splitTextToSize(pulisci(`${T.riepilogo.tuaRisposta}: ${x.data}`), larghezza - 6);
    const giusta = doc.splitTextToSize(pulisci(`${T.riepilogo.corretta}: ${x.corretta}`), larghezza - 6);
    nuovaPagina((domanda.length + data.length + giusta.length) * 5.5 + 8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 47, 42);
    doc.text(domanda, M, y);
    doc.setTextColor(x.punti >= x.max ? 47 : x.punti > 0 ? 150 : 163, x.punti >= x.max ? 122 : x.punti > 0 ? 110 : 58, x.punti >= x.max ? 58 : x.punti > 0 ? 20 : 42);
    doc.text(`${String(x.punti).replace('.', ',')}/${x.max}`, L - M, y, { align: 'right' });
    y += domanda.length * 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(59, 47, 42);
    doc.text(data, M + 4, y);
    y += data.length * 5.5;
    doc.setTextColor(107, 90, 80);
    doc.text(giusta, M + 4, y);
    y += giusta.length * 5.5 + 4;
  });
  nuovaPagina(30);
  y += 4;
  doc.setDrawColor(59, 47, 42);
  doc.setFillColor(251, 247, 239);
  doc.roundedRect(M, y, larghezza, 22, 3, 3, 'FD');
  doc.setTextColor(59, 47, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`${pulisci(T.riepilogo.codice)}: ${codice}`, M + 5, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(doc.splitTextToSize(pulisci(T.riepilogo.codiceSpiegazione), larghezza - 10), M + 5, y + 14);
  doc.save(nomeFilePdf(r));
}
