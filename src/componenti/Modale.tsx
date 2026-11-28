import { useEffect, useRef, type ReactNode } from 'react';
import { T } from '../config';
import { Icona } from './Icone';

/** Finestra in primo piano accessibile (usa l'elemento <dialog> del browser). */
export function Modale({ aperta, titolo, onChiudi, children, azioni }: { aperta: boolean; titolo: string; onChiudi: () => void; children: ReactNode; azioni?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aperta && !d.open) {
      try {
        d.showModal();
      } catch {
        d.setAttribute('open', '');
      }
    } else if (!aperta && d.open) d.close();
  }, [aperta]);
  return (
    <dialog
      ref={ref}
      className="modale"
      aria-labelledby="titolo-modale"
      onClose={onChiudi}
      onClick={(e) => {
        if (e.target === ref.current) onChiudi();
      }}
    >
      {aperta && (
        <>
          <div className="modale-testa">
            <h2 id="titolo-modale">{titolo}</h2>
            <button type="button" className="pulsante pulsante-icona" onClick={onChiudi} aria-label={T.generale.chiudi}>
              <Icona nome="chiudi" />
            </button>
          </div>
          <div className="modale-corpo">{children}</div>
          {azioni && <div className="modale-testa" style={{ borderTop: '1px solid var(--bordo)', borderBottom: 'none', justifyContent: 'flex-end' }}>{azioni}</div>}
        </>
      )}
    </dialog>
  );
}
