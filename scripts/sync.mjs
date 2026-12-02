// Prepara lo que el agente necesita dentro del navegador:
//  1. Copia el runtime de Pyodide (Python en WebAssembly) a public/pyodide/.
//  2. Copia los módulos Python del agente desde el repositorio de Python a public/py/.
// public/py/ se versiona; public/pyodide/ se regenera con `pnpm sync`.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PYODIDE_FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
const PY_MODULES = ['adaptive_game', 'probability', 'advisor', 'game_api']
// Ruta al repositorio Python; se puede cambiar con la variable BUSCAMINAS_PY.
const pythonRepo = resolve(root, process.env.BUSCAMINAS_PY ?? '../buscaminas-ia')

const pyodideSource = join(root, 'node_modules/pyodide')
if (existsSync(pyodideSource)) {
  mkdirSync(join(root, 'public/pyodide'), { recursive: true })
  for (const file of PYODIDE_FILES) copyFileSync(join(pyodideSource, file), join(root, 'public/pyodide', file))
  console.log(`pyodide: ${PYODIDE_FILES.length} archivos copiados a public/pyodide`)
} else {
  console.warn('pyodide no está instalado: ejecuta `pnpm install`')
}

if (existsSync(join(pythonRepo, 'game_api.py'))) {
  mkdirSync(join(root, 'public/py'), { recursive: true })
  const manifest = {}
  for (const name of PY_MODULES) {
    const text = readFileSync(join(pythonRepo, `${name}.py`))
    writeFileSync(join(root, 'public/py', `${name}.py`), text)
    manifest[`${name}.py`] = createHash('sha256').update(text).digest('hex')
  }
  writeFileSync(join(root, 'public/py/manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log(`python: ${PY_MODULES.length} módulos copiados desde ${pythonRepo}`)
} else {
  console.log('repositorio Python no encontrado: se usan los módulos ya versionados en public/py')
}
