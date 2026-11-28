import { Component, type ReactNode } from 'react';
import { T } from '../config';

/** Se una parte dell'app si rompe, mostra un messaggio invece di una pagina bianca. */
export class BarrieraErrori extends Component<{ children: ReactNode; compatta?: boolean }, { errore: Error | null }> {
  state = { errore: null as Error | null };
  static getDerivedStateFromError(errore: Error) {
    return { errore };
  }
  componentDidCatch(errore: Error) {
    console.error(errore);
  }
  render() {
    if (!this.state.errore) return this.props.children;
    return (
      <div className={this.props.compatta ? '' : 'contenitore'}>
        <div className="avviso avviso-errore" role="alert">
          <strong>{T.errori.titolo}</strong>
          <p>{T.errori.generico}</p>
          <p className="piccolo tenue">{this.state.errore.message}</p>
          <div className="riga">
            <button className="pulsante pulsante-piccolo" onClick={() => this.setState({ errore: null })}>
              {T.generale.riprova}
            </button>
            <button className="pulsante pulsante-piccolo" onClick={() => window.location.reload()}>
              {T.errori.ricarica}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
