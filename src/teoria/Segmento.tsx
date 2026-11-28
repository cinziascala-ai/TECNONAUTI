// Mostra un pezzo di teoria: testo Markdown oppure un blocco speciale (punto chiave, definizione…).
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Segmento } from '../contenuti/teoria';
import { NOMI_MATERIE } from '../contenuti/elenchi';
import { immagineTappa } from '../contenuti/media';
import { T, fmt } from '../config';
import { Icona } from '../componenti/Icone';
import { Illustrazione } from '../componenti/Illustrazione';
import { MappaConcettuale } from './MappaConcettuale';

export function TestoMd({ testo, chiaveTappa }: { testo: string; chiaveTappa: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        img: ({ src, alt, title }) => {
          const s = typeof src === 'string' ? src : '';
          const esterna = /^https?:\/\//.test(s);
          return (
            <figure className="figura-teoria">
              {esterna ? (
                <img src={s} alt={alt ?? ''} loading="lazy" />
              ) : (
                <Illustrazione sorgente={immagineTappa(chiaveTappa, s)} alt={alt ?? ''} sizes="(max-width: 760px) 100vw, 720px" />
              )}
              {(title || alt) && <figcaption>{title ?? alt}</figcaption>}
            </figure>
          );
        },
        a: ({ href, children }) => (
          <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {children}
          </a>
        ),
        table: ({ children }) => (
          <div className="tabella-scorri">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {testo}
    </Markdown>
  );
}

const STILI: Record<string, { classe: string; icona: string; titolo: string }> = {
  chiave: { classe: 'box-chiave', icona: 'stella', titolo: T.teoria.puntoChiave },
  definizione: { classe: 'box-definizione', icona: 'libro', titolo: T.teoria.definizione },
  sapevi: { classe: 'box-sapevi', icona: 'lampadina', titolo: T.teoria.sapevi },
  attenzione: { classe: 'box-attenzione', icona: 'fulmine', titolo: T.teoria.attenzione },
  esempio: { classe: 'box-esempio', icona: 'occhio', titolo: T.teoria.esempio },
};

export function BloccoPonte({ materia, testo, chiaveTappa, nome }: { materia?: string; testo: string; chiaveTappa: string; nome?: string }) {
  const nomeMateria = nome ?? (materia ? NOMI_MATERIE[materia as keyof typeof NOMI_MATERIE] : 'altre materie');
  return (
    <aside className={`box box-ponte ponte-${materia ?? 'altro'}`}>
      <div className="box-titolo">
        <span className="box-icona">
          <Icona nome={materia ?? 'stella'} />
        </span>
        {fmt(T.teoria.ponte, { materia: nomeMateria })}
      </div>
      <TestoMd testo={testo} chiaveTappa={chiaveTappa} />
    </aside>
  );
}

export function VistaSegmento({ s, chiaveTappa }: { s: Segmento; chiaveTappa: string }) {
  if (s.tipo === 'md') return <TestoMd testo={s.testo} chiaveTappa={chiaveTappa} />;
  if (s.tipo === 'mappa' && s.mappa) {
    return (
      <section className="box box-mappa">
        <div className="box-titolo">{s.argomento || T.teoria.mappa}</div>
        <MappaConcettuale radice={s.mappa} titolo={s.argomento || T.teoria.mappa} />
      </section>
    );
  }
  if (s.tipo === 'ponte') return <BloccoPonte materia={s.materia} testo={s.testo} chiaveTappa={chiaveTappa} nome={s.materia ? undefined : s.argomento} />;
  const stile = STILI[s.tipo] ?? STILI.chiave;
  const titolo = s.tipo === 'definizione' && s.argomento ? s.argomento : s.argomento || stile.titolo;
  return (
    <aside className={`box ${stile.classe}`}>
      <div className="box-titolo">
        <span className="box-icona">
          <Icona nome={stile.icona} />
        </span>
        {s.tipo === 'definizione' && s.argomento ? (
          <>
            <span className="solo-lettore">{stile.titolo}: </span>
            {titolo}
          </>
        ) : (
          titolo
        )}
      </div>
      <TestoMd testo={s.testo} chiaveTappa={chiaveTappa} />
    </aside>
  );
}
