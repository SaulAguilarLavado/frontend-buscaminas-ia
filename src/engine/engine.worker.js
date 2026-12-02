// El agente vive aquí: Python (Pyodide) corre en un Web Worker para no congelar la pantalla.
const BASE = import.meta.env.BASE_URL
const PY_MODULES = ['adaptive_game', 'probability', 'advisor', 'game_api']

async function iniciar() {
  const { loadPyodide } = await import(/* @vite-ignore */ `${self.location.origin}${BASE}pyodide/pyodide.mjs`)
  const py = await loadPyodide({ indexURL: `${BASE}pyodide/` })
  for (const name of PY_MODULES) {
    const respuesta = await fetch(`${BASE}py/${name}.py`)
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${name}.py`)
    py.FS.writeFile(`${name}.py`, await respuesta.text())
  }
  return py.pyimport('game_api')
}

const api = iniciar()
api.then(() => postMessage({ listo: true }), (error) => postMessage({ fallo: String(error.message ?? error) }))

// Python lanza ValueError con un mensaje pensado para el jugador: lo mostramos sin el traceback.
const mensaje = (error) => String(error.message ?? error).trim().split('\n').pop().replace(/^\w+Error:\s*/, '')

onmessage = async ({ data: { id, peticion } }) => {
  try {
    const juego = await api
    postMessage({ id, resultado: JSON.parse(juego.action_json(JSON.stringify(peticion))) })
  } catch (error) {
    postMessage({ id, error: mensaje(error) })
  }
}
