import { useCallback, useEffect, useRef, useState } from 'react'
import { accion, listo } from './engine/engine.js'
import { AYUDA, INTRO, TITULO_COACH, resultadoCarrera, textoResultado } from './game/texto.js'
import { Controls, ModeTabs, Simbolo } from './components/Controls.jsx'
import Panel from './components/Panel.jsx'
import AboutAgent from './components/AboutAgent.jsx'

export default function App() {
  const [cargando, setCargando] = useState(true)
  const [modo, setModo] = useState('learn')
  const [nivel, setNivel] = useState('1')
  const [tablero, setTablero] = useState({ filas: 6, columnas: 6, minas: 6 })
  const [snap, setSnap] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [bandera, setBandera] = useState(false)
  const [jugando, setJugando] = useState(false)
  const [velocidad, setVelocidad] = useState(650)

  const ejecutar = useCallback(async (peticion) => {
    setOcupado(true)
    try {
      setSnap(await accion(peticion))
      setError('')
      setAviso('')
      return true
    } catch (e) {
      setError(e.message)
      setJugando(false)
      return false
    } finally {
      setOcupado(false)
    }
  }, [])

  const nueva = useCallback(async ({ modo: m = modo, continuar = false } = {}) => {
    setBandera(false)
    setJugando(false)
    const personalizado = nivel === 'custom'
    const ok = await ejecutar({
      op: 'new', mode: m, level: personalizado ? 1 : +nivel, continue: continuar,
      board: personalizado ? `${tablero.filas}x${tablero.columnas}-${tablero.minas}` : '',
    })
    if (ok && m === 'demo') setJugando(true)
  }, [modo, nivel, tablero, ejecutar])

  const iniciado = useRef(false)
  useEffect(() => {
    if (iniciado.current) return
    iniciado.current = true
    listo.then(() => { setCargando(false); return nueva() }).catch((e) => { setCargando(false); setError(e.message) })
  }, [nueva])

  // Mientras llega la partida del modo recién elegido, la respuesta anterior no se muestra.
  const vista = snap?.mode === modo ? snap : null
  const carrera = vista && modo === 'race' ? resultadoCarrera(vista) : ''
  const rival = vista?.rival
  const reproduciendo = jugando && !!rival && !rival.finished
  const autoPaso = !!rival && !rival.finished && !ocupado && !carrera &&
    ((modo === 'demo' && jugando) || (modo === 'race' && vista.player.finished))
  useEffect(() => {
    if (!autoPaso) return undefined
    const temporizador = setTimeout(() => ejecutar({ op: 'step' }), velocidad)
    return () => clearTimeout(temporizador)
  }, [autoPaso, snap, velocidad, ejecutar])

  const abrir = (r, c) => {
    if (ocupado || carrera) return
    if (bandera) return marcar(r, c)
    if (snap.player.board[r][c] === '·') ejecutar({ op: 'open', r, c })
  }
  const marcar = (r, c) => {
    if (ocupado || carrera) return
    const valor = snap.player.board[r][c]
    if (valor !== 'F' && valor !== '·') return
    if (valor !== 'F' && snap.player.flags >= snap.player.mines) {
      setAviso('Ya usaste todas tus banderas. Retira una para colocar otra.')
      return
    }
    ejecutar({ op: 'flag', r, c })
  }
  const cambiarModo = (m) => {
    if (ocupado) return
    setModo(m)
    nueva({ modo: m })
  }

  const [titulo, texto] = INTRO[modo]
  const controles = { modo, snap: vista, ocupado, nivel, setNivel, tablero, setTablero, bandera, setBandera,
    reproduciendo, setJugando, velocidad, setVelocidad, carrera, nueva, ejecutar }

  return (
    <>
      <header>
        <div className="brand"><span className="logo"><i /><i /><i /><i /></span>MINDSWEEPER <span>/ IA</span></div>
        <span className="small">BUSCAMINAS</span>
      </header>
      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">CADA CASILLA CUENTA</div>
            <h1>{titulo}</h1>
            <p>{texto}</p>
          </div>
          <div className="tiles" aria-hidden="true"><b>1</b><b>?</b><b>2</b><b>✓</b><b>3</b><b>?</b><b>?</b><b>1</b><b>★</b></div>
        </section>
        <ModeTabs modo={modo} deshabilitado={ocupado || cargando} onCambiar={cambiarModo} />
        <section className="workspace">
          {cargando ? (
            <div className="loading" role="status">Cargando el agente: Python se está iniciando en tu navegador…</div>
          ) : (
            <>
              <Controls c={controles} />
              <div className="error" role="alert">{error}</div>
              {vista && (
                <>
                  <div className="layout">
                    {modo !== 'demo' && (
                      <Panel titulo="Tu tablero" juego={vista.player} interactivo pista={vista.hint}
                        bloqueado={!!carrera} onAbrir={abrir} onMarcar={marcar} />
                    )}
                    {rival && <Panel titulo="Tablero de la IA" juego={rival} rival politica={vista.policy} interactivo={false} />}
                  </div>
                  <div className="coach">
                    <span className="symbol"><Simbolo nombre="coach" /></span>
                    <div>
                      <strong>{TITULO_COACH[modo]}</strong>
                      <p aria-live="polite">{aviso || vista.message}</p>
                      <p className="small">{AYUDA[modo]}</p>
                    </div>
                  </div>
                  <div className="result" aria-live="polite">{textoResultado(modo, vista, carrera)}</div>
                </>
              )}
            </>
          )}
        </section>
        <AboutAgent />
      </main>
      <footer>MINDSWEEPER / IA</footer>
    </>
  )
}
