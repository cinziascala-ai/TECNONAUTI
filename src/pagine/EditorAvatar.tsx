import { useState } from 'react';
import { T } from '../config';
import { Avatar } from '../avatar/Avatar';
import { REGISTRO_OUTFIT } from '../avatar/outfit';
import { OUTFIT, type IdAccessorio, type IdOutfit } from '../contenuti/elenchi';
import { catalogo, premi } from '../contenuti/carica';
import { descriviCondizione } from '../premi/premi';
import {
  COLORI_CAPELLI,
  COLORI_FASCIA,
  COLORI_OCCHI,
  FASCE,
  FORME_CAPELLI,
  FORME_OCCHI,
  OCCHIALI,
  PELLI,
  TAGLI,
  salvaAvatar,
  useProfilo,
  type DatiAvatar,
} from '../stato/profilo';
import { useDocente, useRiepilogoPremi } from '../stato/usi';
import { mostraAvviso } from '../componenti/Avvisi';
import { Icona } from '../componenti/Icone';

function Scelte<V extends string>({ etichetta, valori, valore, nomi, onScegli }: { etichetta: string; valori: readonly V[]; valore: V; nomi: Record<string, string>; onScegli: (v: V) => void }) {
  return (
    <fieldset className="gruppo-campo">
      <legend>{etichetta}</legend>
      <div className="gruppo-scelte">
        {valori.map((v) => (
          <button key={v} type="button" className="scelta" aria-pressed={valore === v} onClick={() => onScegli(v)}>
            {nomi[v] ?? v}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Colori({ etichetta, valori, valore, onScegli }: { etichetta: string; valori: readonly string[]; valore: string; onScegli: (v: string) => void }) {
  return (
    <fieldset className="gruppo-campo">
      <legend>{etichetta}</legend>
      <div className="gruppo-scelte">
        {valori.map((c, i) => (
          <button key={c} type="button" className="campione" style={{ background: c }} aria-pressed={valore === c} aria-label={`${etichetta} ${i + 1}`} onClick={() => onScegli(c)} />
        ))}
      </div>
    </fieldset>
  );
}

export default function EditorAvatar() {
  const salvato = useProfilo((s) => s.avatar);
  const [a, setA] = useState<DatiAvatar>(salvato);
  const [outfit, setOutfit] = useState<IdOutfit>('contemporaneo-laboratorio');
  const [salto, setSalto] = useState(0);
  const docente = useDocente();
  const { accessori: sbloccati } = useRiepilogoPremi();
  const cambia = (p: Partial<DatiAvatar>) => setA((v) => ({ ...v, ...p }));
  const disponibile = (id: IdAccessorio) => docente || sbloccati.includes(id);
  const toggleAccessorio = (id: IdAccessorio) =>
    cambia({ accessori: a.accessori.includes(id) ? a.accessori.filter((x) => x !== id) : [...a.accessori, id] });

  return (
    <div className="contenitore">
      <div className="titolo-pagina">
        <h1>{T.avatar.titolo}</h1>
        <p>{T.avatar.intro}</p>
      </div>
      <div className="editor-avatar">
        <div className="scheda editor-anteprima">
          <Avatar key={salto} avatar={a} outfit={outfit} className="avatar-grande" espressione="sorriso" azione={salto ? 'salto' : 'saluto'} />
          <label className="campo">
            {T.avatar.provaOutfit}
            <select value={outfit} onChange={(e) => setOutfit(e.target.value as IdOutfit)}>
              {OUTFIT.map((o) => (
                <option key={o} value={o}>
                  {REGISTRO_OUTFIT[o].nome}
                </option>
              ))}
            </select>
          </label>
          <p className="piccolo tenue">{REGISTRO_OUTFIT[outfit].descrizione}</p>
        </div>
        <form
          className="scheda pila"
          onSubmit={(e) => {
            e.preventDefault();
            salvaAvatar({ ...a, nome: a.nome.trim(), accessori: a.accessori.filter(disponibile) });
            mostraAvviso(T.avatar.salvato, 'check');
            setSalto((n) => n + 1);
          }}
        >
          <label className="campo">
            {T.avatar.nome}
            <input type="text" value={a.nome} maxLength={24} autoComplete="off" onChange={(e) => cambia({ nome: e.target.value })} />
            <span className="aiuto">{T.avatar.nomeSuggerimento}</span>
          </label>
          <Colori etichetta={T.avatar.pelle} valori={PELLI} valore={a.pelle} onScegli={(pelle) => cambia({ pelle })} />
          <Scelte etichetta={T.avatar.capelli} valori={FORME_CAPELLI} valore={a.capelliForma} nomi={T.avatar.forme} onScegli={(capelliForma) => cambia({ capelliForma })} />
          <Colori etichetta={T.avatar.coloreCapelli} valori={COLORI_CAPELLI} valore={a.capelliColore} onScegli={(capelliColore) => cambia({ capelliColore })} />
          <Scelte etichetta={T.avatar.occhi} valori={FORME_OCCHI} valore={a.occhiForma} nomi={T.avatar.formeOcchi} onScegli={(occhiForma) => cambia({ occhiForma })} />
          <Colori etichetta={T.avatar.coloreOcchi} valori={COLORI_OCCHI} valore={a.occhiColore} onScegli={(occhiColore) => cambia({ occhiColore })} />
          <Scelte etichetta={T.avatar.lentiggini} valori={['no', 'si'] as const} valore={a.lentiggini ? 'si' : 'no'} nomi={{ si: T.avatar.si, no: T.avatar.no }} onScegli={(v) => cambia({ lentiggini: v === 'si' })} />
          <Scelte etichetta={T.avatar.fascia} valori={FASCE} valore={a.fascia} nomi={T.avatar.tipiFascia} onScegli={(fascia) => cambia({ fascia })} />
          {a.fascia !== 'nessuna' && <Colori etichetta={T.avatar.coloreFascia} valori={COLORI_FASCIA} valore={a.coloreFascia} onScegli={(coloreFascia) => cambia({ coloreFascia })} />}
          <Scelte etichetta={T.avatar.occhiali} valori={OCCHIALI} valore={a.occhiali} nomi={T.avatar.tipiOcchiali} onScegli={(occhiali) => cambia({ occhiali })} />
          <Scelte etichetta={T.avatar.taglio} valori={TAGLI} valore={a.taglio} nomi={T.avatar.tagli} onScegli={(taglio) => cambia({ taglio })} />
          <fieldset className="gruppo-campo">
            <legend>{T.avatar.accessori}</legend>
            {premi.accessori.length === 0 && <p className="tenue">{T.avatar.accessoriVuoto}</p>}
            <div className="gruppo-scelte">
              {premi.accessori.map((acc) =>
                disponibile(acc.id) ? (
                  <button key={acc.id} type="button" className="scelta" aria-pressed={a.accessori.includes(acc.id)} onClick={() => toggleAccessorio(acc.id)} title={acc.descrizione}>
                    {acc.nome}
                  </button>
                ) : (
                  <span key={acc.id} className="scelta scelta-bloccata" title={descriviCondizione(acc.condizione, catalogo)}>
                    <Icona nome="lucchetto" dimensione={16} /> {acc.nome}
                    <span className="solo-lettore">{descriviCondizione(acc.condizione, catalogo)}</span>
                  </span>
                ),
              )}
            </div>
          </fieldset>
          <div>
            <button type="submit" className="pulsante pulsante-primario">
              <Icona nome="check" /> {T.avatar.salva}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
