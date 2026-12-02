const SIMBOLOS = {
  learn: 'M5 6h9a4 4 0 0 1 4 4v17a5 5 0 0 0-5-4H5z M18 10a4 4 0 0 1 4-4h5v17h-5a4 4 0 0 0-4 4 M9 12h4 M9 17h4',
  race: 'M7 27V5 M7 6h19l-4 6 4 6H7 M4 27h9 M13 6v6h7v6',
  demo: 'M13 11l8 5-8 5z',
  coach: 'M16 4a9 9 0 0 0-6 16c2 2 2 3 2 5h8c0-2 0-3 2-5A9 9 0 0 0 16 4z M12 28h8 M16 1v1 M3 13h3 M26 13h3',
}

import { densidad, limiteMinas, minasSugeridas } from '../game/tablero.js'

export const Simbolo = ({ nombre }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d={SIMBOLOS[nombre]} />
    {nombre === 'demo' && <rect x="4" y="5" width="24" height="22" rx="5" />}
  </svg>
)

const MODOS = [
  ['learn', 'Aprender', 'Tu primera misión'],
  ['race', 'Desafío', 'Tú contra la IA'],
  ['demo', 'Jugada IA', 'Mira cómo juega'],
]

export function ModeTabs({ modo, deshabilitado, onCambiar }) {
  return (
    <nav aria-label="Modos de juego">
      {MODOS.map(([id, titulo, detalle]) => (
        <button key={id} type="button" className={`mode ${modo === id ? 'active' : ''}`} disabled={deshabilitado} onClick={() => onCambiar(id)}>
          <span className="symbol"><Simbolo nombre={id} /></span>
          <span><strong>{titulo}</strong><small>{detalle}</small></span>
        </button>
      ))}
    </nav>
  )
}

export function Controls({ c }) {
  const { modo, snap, ocupado, nivel, tablero, bandera, reproduciendo, velocidad, fase, cuenta, antesDeIniciar, ritmo } = c
  const jugador = snap?.player
  const rival = snap?.rival
  return (
    <div className="controls">
      <select value={nivel} disabled={ocupado} onChange={(e) => c.cambiarNivel(e.target.value)} aria-label="Dificultad">
        <option value="1">Fácil · 5×5</option>
        <option value="2">Intermedio · 6×6 u 8×8 (sorteado)</option>
        <option value="3">Difícil · 10×10</option>
        <option value="custom">Personalizado</option>
      </select>
      {nivel === 'custom' && <CamposPersonalizado tablero={tablero} onCambiar={c.cambiarTablero} />}
      <button type="button" className="primary" disabled={ocupado} onClick={() => c.nueva()}>Nueva partida</button>
      {modo === 'learn' && nivel !== 'custom' && (
        <button type="button" disabled={ocupado || !jugador?.finished} onClick={() => c.nueva({ continuar: true })}>Siguiente nivel adaptativo</button>
      )}
      {modo === 'race' && fase !== 'curso' && !jugador?.finished && (
        <button type="button" className="go" disabled={ocupado || fase === 'cuenta'} onClick={c.vamos}>
          {fase === 'cuenta' ? `${cuenta}…` : '¡Vamos!'}
        </button>
      )}
      {modo === 'race' && (
        <select value={ritmo} onChange={(e) => c.setRitmo(+e.target.value)} aria-label="Ritmo de la IA">
          <option value="3000">IA: lenta</option>
          <option value="1800">IA: normal</option>
          <option value="900">IA: rápida</option>
        </select>
      )}
      {modo !== 'demo' && (
        <button type="button" className={bandera ? 'selected' : ''} disabled={!jugador || jugador.finished || !!c.carrera} onClick={() => c.setBandera(!bandera)}>
          Bandera: {bandera ? 'sí' : 'no'}
        </button>
      )}
      {modo === 'learn' && (
        <button type="button" disabled={ocupado || !jugador || jugador.finished || jugador.opened === 0 || snap.hints >= snap.hint_limit} onClick={() => c.ejecutar({ op: 'hint' })}>
          Pista · {Math.max(0, (snap?.hint_limit ?? 5) - (snap?.hints ?? 0))}/{snap?.hint_limit ?? 5}
        </button>
      )}
      {modo === 'demo' && (
        <>
          {antesDeIniciar ? (
            <button type="button" className="go" disabled={ocupado} onClick={() => c.setJugando(true)}>Iniciar</button>
          ) : (
            <>
              <button type="button" disabled={ocupado || !!rival?.finished} onClick={() => { c.setJugando(false); c.ejecutar({ op: 'step' }) }}>Una jugada</button>
              <button type="button" disabled={!!rival?.finished} onClick={() => c.setJugando(!reproduciendo)}>{reproduciendo ? 'Pausar' : 'Reproducir'}</button>
            </>
          )}
          <select value={velocidad} onChange={(e) => c.setVelocidad(+e.target.value)} aria-label="Velocidad de la IA">
            <option value="1200">Lento</option>
            <option value="650">Normal</option>
            <option value="250">Rápido</option>
          </select>
        </>
      )}
    </div>
  )
}

function CamposPersonalizado({ tablero, onCambiar }) {
  const { filas, columnas, minas } = tablero
  const maximo = limiteMinas(+filas, +columnas)
  const info = densidad(+filas, +columnas, +minas)
  return (
    <>
      {[['filas', 'Filas', 4, 12], ['columnas', 'Columnas', 4, 12], ['minas', 'Minas', 1, maximo]].map(([campo, etiqueta, min, max]) => (
        <label key={campo} className="campo">
          {etiqueta}
          <input className="num" type="number" min={min} max={max} value={tablero[campo]}
            onChange={(e) => onCambiar(campo, e.target.value)} />
        </label>
      ))}
      <span className="pill densidad" title={`Máximo ${maximo} minas; recomendado ${minasSugeridas(+filas, +columnas)}`}>
        {info ? `${info.porcentaje} % de minas · ${info.aviso}` : 'Escribe filas, columnas y minas'}
      </span>
    </>
  )
}
