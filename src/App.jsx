import { useCallback, useEffect, useRef, useState } from 'react'
import { accion, listo } from './engine/engine.js'
import { AYUDA, INTRO, TITULO_COACH, formatoTiempo, resultadoCarrera, textoResultado } from './game/texto.js'
import { Controls, ModeTabs, Simbolo } from './components/Controls.jsx'
import Panel from './components/Panel.jsx'
import AboutAgent from './components/AboutAgent.jsx'
import { minasSugeridas } from './game/tablero.js'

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
  // Desafío: milisegundos que tarda la IA entre jugada y jugada.
  const [ritmo, setRitmo] = useState(1800)
  const [mensajeJugador, setMensajeJugador] = useState('')
  const [mensajeIA, setMensajeIA] = useState('')
  // Desafío: 'listo' (esperando «¡Vamos!»), 'cuenta' (3, 2, 1) o 'curso'.
  const [fase, setFase] = useState('listo')
  const [cuenta, setCuenta] = useState(3)
  const [tiempo, setTiempo] = useState(0)
  const inicio = useRef(0)

  const ejecutar = useCallback(async (peticion) => {
    setOcupado(true)
    try {
      const respuesta = await accion(peticion)
      setSnap(respuesta)
      setMensajeJugador(respuesta.message)
      if (peticion.op === 'new') setMensajeIA('')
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

  const nueva = useCallback(async ({ modo: m = modo, nivel: n = nivel, continuar = false } = {}) => {
    setBandera(false)
    setJugando(false)
    setFase('listo')
    setTiempo(0)
    const personalizado = n === 'custom'
    await ejecutar({
      op: 'new', mode: m, level: personalizado ? 1 : +n, continue: continuar,
      board: personalizado ? `${tablero.filas}x${tablero.columnas}-${tablero.minas}` : '',
    })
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
    modo === 'demo' && jugando
  useEffect(() => {
    if (!autoPaso) return undefined
    const temporizador = setTimeout(() => ejecutar({ op: 'step' }), velocidad)
    return () => clearTimeout(temporizador)
  }, [autoPaso, snap, velocidad, ejecutar])

  // Desafío: la IA juega sola, a su ritmo, mientras el niño juega; sus clics no la detienen.
  const enCarrera = modo === 'race' && fase === 'curso' && !!rival && !rival.finished && !carrera
  const pendiente = useRef(false)
  useEffect(() => {
    if (!enCarrera) return undefined
    const intervalo = setInterval(async () => {
      if (pendiente.current) return
      pendiente.current = true
      try {
        const respuesta = await accion({ op: 'step' })
        setSnap(respuesta)
        setMensajeIA(respuesta.message)
      } catch (e) {
        setError(e.message)
      } finally {
        pendiente.current = false
      }
    }, ritmo)
    return () => clearInterval(intervalo)
  }, [enCarrera, ritmo])

  // Cuenta atrás del desafío: 3, 2, 1 y arranca el cronómetro.
  useEffect(() => {
    if (fase !== 'cuenta') return undefined
    const temporizador = setTimeout(() => {
      if (cuenta > 1) setCuenta(cuenta - 1)
      else {
        inicio.current = Date.now()
        setFase('curso')
      }
    }, 800)
    return () => clearTimeout(temporizador)
  }, [fase, cuenta])
  useEffect(() => {
    if (fase !== 'curso' || carrera) return undefined
    const intervalo = setInterval(() => setTiempo((Date.now() - inicio.current) / 1000), 100)
    return () => clearInterval(intervalo)
  }, [fase, carrera])

  const esperando = modo === 'race' && fase !== 'curso'
  const abrir = (r, c) => {
    if (ocupado || carrera || esperando) return
    if (bandera) return marcar(r, c)
    if (snap.player.board[r][c] === '·') ejecutar({ op: 'open', r, c })
  }
  const marcar = (r, c) => {
    if (ocupado || carrera || esperando) return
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
  // Al cambiar filas o columnas se propone una cantidad de minas parecida a la de los niveles.
  const cambiarTablero = (campo, valor) => {
    const siguiente = { ...tablero, [campo]: valor }
    const filas = Number(siguiente.filas)
    const columnas = Number(siguiente.columnas)
    if (campo !== 'minas' && filas >= 4 && columnas >= 4) siguiente.minas = minasSugeridas(filas, columnas)
    setTablero(siguiente)
  }
  const cambiarNivel = (n) => {
    if (ocupado) return
    setNivel(n)
    nueva({ nivel: n })
  }
  const vamos = () => {
    setCuenta(3)
    setFase('cuenta')
  }

  const antesDeIniciar = modo === 'demo' && vista?.turns === 0 && !reproduciendo
  const mensaje = esperando
    ? 'Prepárate: cuando termine la cuenta atrás, abre tu primera casilla. La IA empieza a la vez que tú.'
    : antesDeIniciar ? 'Pulsa «Iniciar» para ver cómo juega la IA y por qué elige cada casilla.' : aviso || mensajeJugador
  const reloj = modo === 'race' && fase === 'curso' ? ` · ⏱ ${formatoTiempo(tiempo)}` : ''
  const resultado = esperando
    ? (fase === 'cuenta' ? `${cuenta}…` : 'Pulsa «¡Vamos!» para empezar: tú y la IA arrancan a la vez.')
    : vista ? textoResultado(modo, vista, carrera) + reloj : ''

  const [titulo, texto] = INTRO[modo]
  const controles = { modo, snap: vista, ocupado, nivel, cambiarNivel, setNivel, tablero, cambiarTablero, bandera, setBandera,
    reproduciendo, setJugando, velocidad, setVelocidad, ritmo, setRitmo, carrera, nueva, ejecutar, fase, cuenta, vamos, antesDeIniciar }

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
              {nivel === 'custom' && vista && (
                <p className="small">
                  Tablero en juego: {vista.player.rows}×{vista.player.cols} con {vista.player.mines} minas.
                  Los cambios del formulario se aplican con «Nueva partida».
                </p>
              )}
              <div className="error" role="alert">{error}</div>
              {vista && (
                <>
                  <div className="layout">
                    {modo !== 'demo' && (
                      <Panel titulo="Tu tablero" juego={vista.player} interactivo pista={vista.hint}
                        bloqueado={!!carrera || esperando} onAbrir={abrir} onMarcar={marcar} />
                    )}
                    {rival && <Panel titulo="Tablero de la IA" juego={rival} rival politica={vista.policy} interactivo={false}
                      nota={modo === 'race' ? mensajeIA : ''} />}
                  </div>
                  <div className="coach">
                    <span className="symbol"><Simbolo nombre="coach" /></span>
                    <div>
                      <strong>{TITULO_COACH[modo]}</strong>
                      <p aria-live="polite">{mensaje}</p>
                      <p className="small">{AYUDA[modo]}</p>
                    </div>
                  </div>
                  <div className="result" aria-live="polite">{resultado}</div>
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
