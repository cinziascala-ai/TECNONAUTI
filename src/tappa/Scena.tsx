// Scena illustrata della tappa (a livelli, con parallasse ed effetti): vedi src/scene/ScenaStrati.tsx.
import type { ReactNode } from 'react';
import type { Tappa } from '../contenuti/schemi';
import { ScenaStrati } from '../scene/ScenaStrati';

export function Scena({ tappa, chiaveTappa, children, alt }: { tappa: Tappa; chiaveTappa: string; children?: ReactNode; alt?: string }) {
  return (
    <ScenaStrati tappa={tappa} chiaveTappa={chiaveTappa} alt={alt ?? `${tappa.luogo.nome}, ${tappa.epoca.etichetta}`}>
      {children}
    </ScenaStrati>
  );
}
