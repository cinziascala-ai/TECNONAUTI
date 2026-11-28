import { T, fmt } from '../config';
import { catalogo, premi } from '../contenuti/carica';
import { immagineComune } from '../contenuti/media';
import { descriviCondizione } from '../premi/premi';
import { Avatar } from '../avatar/Avatar';
import { Timbro } from '../componenti/Timbro';
import { Icona } from '../componenti/Icone';
import { useProfilo } from '../stato/profilo';
import { useProgressi } from '../stato/progressi';
import { useRiepilogoPremi } from '../stato/usi';
import { OUTFIT_PREDEFINITO } from '../contenuti/elenchi';

const sfondo = immagineComune('passaporto.png');

export default function Passaporto() {
  const avatar = useProfilo((s) => s.avatar);
  const progressi = useProgressi((s) => s.tappe);
  const r = useRiepilogoPremi();
  const timbrate = catalogo.filter((v) => v.tappa && progressi[v.chiave]?.timbro);
  const percentuale = r.prossimo ? Math.round(((r.xp - r.livello.xp) / (r.prossimo.xp - r.livello.xp)) * 100) : 100;

  return (
    <div className="contenitore">
      <div className="titolo-pagina">
        <h1>{T.passaporto.titolo}</h1>
        <p>{T.passaporto.intro}</p>
      </div>
      <div className="passaporto" style={sfondo ? { backgroundImage: `url(${sfondo.src})` } : undefined}>
        <section className="passaporto-pagina passaporto-identita">
          <div className="passaporto-foto">
            <Avatar avatar={avatar} outfit={OUTFIT_PREDEFINITO} busto />
          </div>
          <div className="pila">
            <h2>{avatar.nome || T.arrivo.tu}</h2>
            <div>
              <strong>{fmt(T.home.livello, { n: r.livello.livello, nome: r.livello.nome })}</strong>
              <div className="barra-progresso" role="progressbar" aria-valuenow={percentuale} aria-valuemin={0} aria-valuemax={100} aria-label={T.passaporto.livello}>
                <span style={{ width: `${percentuale}%` }} />
              </div>
              <p className="piccolo tenue">
                {fmt(T.home.xp, { xp: r.xp })} · {r.prossimo ? fmt(T.passaporto.prossimoLivello, { xp: r.prossimo.xp - r.xp, nome: r.prossimo.nome }) : T.passaporto.livelloMassimo}
              </p>
            </div>
          </div>
        </section>
        <section className="passaporto-pagina" aria-labelledby="t-timbri">
          <h2 id="t-timbri">{T.passaporto.timbri}</h2>
          {timbrate.length === 0 ? (
            <p className="tenue">{T.passaporto.nessunTimbro}</p>
          ) : (
            <div className="timbri">
              {timbrate.map((v) => (
                <Timbro key={v.chiave} tappa={v.tappa!} data={progressi[v.chiave]?.timbro} />
              ))}
            </div>
          )}
        </section>
      </div>
      <div className="griglia griglia-2" style={{ marginTop: '1.5rem' }}>
        <section className="scheda">
          <h2>{T.passaporto.medaglie}</h2>
          <ul className="premi-elenco">
            {premi.medaglie.map((m) => {
              const ok = r.medaglie.includes(m.id);
              return (
                <li key={m.id} className={ok ? 'ottenuto' : 'bloccato'}>
                  <span className="medaglia" aria-hidden="true">
                    <Icona nome={ok ? m.simbolo : 'lucchetto'} />
                  </span>
                  <div>
                    <strong>{m.nome}</strong>
                    <p className="piccolo">{ok ? m.descrizione : `${T.passaporto.bloccata}: ${descriviCondizione(m.condizione, catalogo)}`}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="scheda">
          <h2>{T.passaporto.accessori}</h2>
          <ul className="premi-elenco">
            {premi.accessori.map((a) => {
              const ok = r.accessori.includes(a.id);
              return (
                <li key={a.id} className={ok ? 'ottenuto' : 'bloccato'}>
                  <span className="medaglia accessorio-anteprima" aria-hidden="true">
                    {ok ? <Avatar avatar={avatar} outfit={OUTFIT_PREDEFINITO} accessori={[a.id]} busto /> : <Icona nome="lucchetto" />}
                  </span>
                  <div>
                    <strong>{a.nome}</strong>
                    <p className="piccolo">{ok ? a.descrizione : `${T.passaporto.bloccata}: ${descriviCondizione(a.condizione, catalogo)}`}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
