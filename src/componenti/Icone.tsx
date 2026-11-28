// Icone a tratto (24×24), disegnate a mano in SVG.
import type { ReactNode } from 'react';

const PERCORSI: Record<string, ReactNode> = {
  casa: <path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5" />,
  mappa: <path d="m3 6 6-2.5 6 2.5 6-2.5v14.5L15 20.5 9 18l-6 2.5zM9 3.5V18M15 6v14.5" />,
  persona: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.8-4 3.8-6.5 7.5-6.5s6.7 2.5 7.5 6.5" />
    </>
  ),
  passaporto: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M8.8 10h6.4M12 6.8c-1.2 1.6-1.2 4.8 0 6.4M12 6.8c1.2 1.6 1.2 4.8 0 6.4M9 17h6" />
    </>
  ),
  ingranaggio: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" />
      <circle cx="12" cy="12" r="6.3" />
    </>
  ),
  altoparlante: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2" />,
  stampa: <path d="M7 8V3.5h10V8M7 17H4.5v-7.5A1.5 1.5 0 0 1 6 8h12a1.5 1.5 0 0 1 1.5 1.5V17H17M7 13.5h10V20.5H7z" />,
  chiudi: <path d="m6 6 12 12M18 6 6 18" />,
  destra: <path d="M5 12h14M13 6l6 6-6 6" />,
  sinistra: <path d="M19 12H5M11 6l-6 6 6 6" />,
  lucchetto: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </>
  ),
  check: <path d="m4.5 12.5 4.5 4.5 10.5-10.5" />,
  stella: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z" />,
  lavagna: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M9 20l3-4 3 4M7 8.5h6M7 11.5h9" />
    </>
  ),
  libro: <path d="M4 5.5c2.5-1 5.5-1 8 .8 2.5-1.8 5.5-1.8 8-.8v13c-2.5-1-5.5-1-8 .8-2.5-1.8-5.5-1.8-8-.8zM12 6.3v13" />,
  lampadina: <path d="M9 17.5h6M10 20.5h4M12 3.5a5.5 5.5 0 0 0-3.4 9.8c.6.5.9 1.2.9 2v.7h5v-.7c0-.8.3-1.5.9-2A5.5 5.5 0 0 0 12 3.5z" />,
  gioco: (
    <>
      <path d="M7 8.5h10a4 4 0 0 1 4 4v1a3.5 3.5 0 0 1-6.3 2.1L14 15h-4l-.7.6A3.5 3.5 0 0 1 3 13.5v-1a4 4 0 0 1 4-4z" />
      <path d="M8 11v3M6.5 12.5h3M15.5 11.5h.01M17.5 13.5h.01" />
    </>
  ),
  provetta: <path d="M9 3.5h6M10 3.5v6.5L5 18.5A1.5 1.5 0 0 0 6.3 20.5h11.4a1.5 1.5 0 0 0 1.3-2L14 10V3.5M7.5 15h9" />,
  occhio: (
    <>
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  bussola: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </>
  ),
  documento: <path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M8.5 12h7M8.5 15h7M8.5 18h4" />,
  invia: <path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4z" />,
  ruota: <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4" />,
  piu: <path d="M12 5v14M5 12h14" />,
  meno: <path d="M5 12h14" />,
  // materie
  storia: <path d="M4 20.5h16M5.5 18V9M9.5 18V9M14.5 18V9M18.5 18V9M3.5 9h17L12 3.5z" />,
  geografia: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c-2.5 2.5-3.5 5.5-3.5 8.5s1 6 3.5 8.5M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5" />
    </>
  ),
  scienze: <path d="M9 3.5h6M10 3.5v6.5L5 18.5A1.5 1.5 0 0 0 6.3 20.5h11.4a1.5 1.5 0 0 0 1.3-2L14 10V3.5M7.5 15h9" />,
  matematica: <path d="M4 7h7M7.5 3.5v7M13.5 7h6.5M4.5 15.5l5 5M9.5 15.5l-5 5M14 16h6M14 19.5h6" />,
  arte: (
    <>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-1 1.3-2-.7-1.3.2-2.5 1.6-2.5h2.1a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9-8.5-9z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="14.5" cy="7" r="1" />
    </>
  ),
  italiano: <path d="M4 20.5l1-4.5L16 5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3" />,
  inglese: <path d="M4 5.5h16v10H11l-4.5 4v-4H4zM8 9h3M8 12h2.5M8 9v3M13.5 12V9l2.5 3V9" />,
  musica: (
    <>
      <path d="M9 18V5.5l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="15.5" r="2.5" />
    </>
  ),
  'educazione-civica': (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.8 2.8M15.2 15.2 18 18M18 6l-2.8 2.8M8.8 15.2 6 18" />
    </>
  ),
  'educazione-fisica': (
    <>
      <circle cx="14.5" cy="4.5" r="1.8" />
      <path d="M6 9.5l3.5-2 4 1.5 2 3.5 3 1M13.5 9 11 14l3.5 2.5-1 4.5M11 14l-4 1.5-2 3" />
    </>
  ),
  // simboli dei timbri
  vetro: <path d="M8.5 3.5h7M9.5 3.5v3c0 1.5-3.5 3-3.5 7a6 6 0 0 0 12 0c0-4-3.5-5.5-3.5-7v-3M6.5 13h11" />,
  compasso: <path d="M12 3.5v2.5M12 6 6 20.5M12 6l6 14.5M8 15.5h8M12 6a1.5 1.5 0 1 0 0-.01" />,
  cubo: <path d="M12 3.5 20 8v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5v8" />,
  fulmine: <path d="M13.5 3 5.5 13.5h6l-1 7.5 8-10.5h-6z" />,
  foglia: <path d="M5 19c0-8 5-13 14.5-14-.5 9.5-6 14.5-14 14zM5 19c3-4 6-7 9.5-9" />,
};

export type NomeIcona = keyof typeof PERCORSI | string;

export function Icona({ nome, dimensione = 24, titolo }: { nome: NomeIcona; dimensione?: number; titolo?: string }) {
  return (
    <svg
      width={dimensione}
      height={dimensione}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titolo ? undefined : true}
      role={titolo ? 'img' : undefined}
      focusable="false"
    >
      {titolo && <title>{titolo}</title>}
      {PERCORSI[nome] ?? PERCORSI.stella}
    </svg>
  );
}
