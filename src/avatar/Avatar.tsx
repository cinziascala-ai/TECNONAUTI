// L'avatar dell'app: disegno semi-realistico a livelli (src/avatar2).
import { stileAttivo } from '../stile/stile';
import { Avatar2, type PropsAvatar2 } from '../avatar2/Avatar2';

export function Avatar(props: Omit<PropsAvatar2, 'stile'>) {
  return <Avatar2 {...props} stile={stileAttivo} />;
}
