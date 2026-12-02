// Puente con el agente: manda peticiones al worker y devuelve promesas.
// El protocolo es el de game_api.py (op: new | open | flag | hint | step).
const worker = new Worker(new URL('./engine.worker.js', import.meta.url), { type: 'module' })
const esperando = new Map()
let contador = 0

export const listo = new Promise((resolver, rechazar) => {
  worker.addEventListener('message', ({ data }) => {
    if (data.listo) resolver()
    if (data.fallo) rechazar(new Error(data.fallo))
  })
})

worker.addEventListener('message', ({ data }) => {
  if (data.id === undefined) return
  const { resolver, rechazar } = esperando.get(data.id)
  esperando.delete(data.id)
  if (data.error) rechazar(new Error(data.error))
  else resolver(data.resultado)
})

export function accion(peticion) {
  return new Promise((resolver, rechazar) => {
    const id = contador++
    esperando.set(id, { resolver, rechazar })
    worker.postMessage({ id, peticion })
  })
}
