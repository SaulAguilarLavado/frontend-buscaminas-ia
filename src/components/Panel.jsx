import Board from './Board.jsx'
import { avance, estado } from '../game/texto.js'

export default function Panel({ titulo, juego, rival = false, politica, nota, ...tablero }) {
  return (
    <section className={`panel ${rival ? 'rival' : ''}`}>
      <h2>{titulo}</h2>
      {politica && <span className="pill">{politica}</span>}
      <div className="status">{estado(juego)}</div>
      <div className="progress"><i style={{ width: `${avance(juego)}%` }} /></div>
      <Board juego={juego} {...tablero} />
      {nota && <p className="small nota">{nota}</p>}
    </section>
  )
}
