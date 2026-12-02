# MINDSWEEPER / IA — frontend

Buscaminas para niños con pistas explicadas, un modo desafío contra la IA y un modo para
ver jugar al agente. **El agente corre dentro del navegador**: no hay servidor.

## Cómo ejecutarlo

Requiere Node y pnpm. El repositorio Python del agente (`buscaminas-ia`) debe estar en
`../buscaminas-ia` (o indica otra ruta con `BUSCAMINAS_PY`).

```bash
pnpm install     # instala dependencias y prepara el agente (pnpm sync)
pnpm dev         # http://localhost:5173
pnpm build       # versión estática en dist/, lista para Vercel o Netlify
```

`pnpm sync` copia el runtime de Pyodide a `public/pyodide/` (no se versiona) y los módulos
Python del agente a `public/py/` (sí se versionan, con `manifest.json` y su SHA-256). Si no
encuentra el repositorio Python, usa los que ya están en `public/py/`.

## Cómo está el agente dentro del frontend

```
 repositorio Python (buscaminas-ia)            este proyecto (React + Vite)
 ┌──────────────────────────────┐   pnpm sync  ┌────────────────────────────────────────┐
 │ advisor.py  probability.py   │ ───────────▶ │ public/py/*.py                         │
 │ adaptive_game.py  game_api.py│              │                                        │
 └──────────────────────────────┘              │  Web Worker ──▶ Pyodide (Python en     │
                                               │  WebAssembly) carga y ejecuta los .py  │
        React (App.jsx) ◀── mensajes JSON ───▶ │  game_api.action_json(petición)        │
        dibuja tablero, pistas y explicación   └────────────────────────────────────────┘
```

1. **El agente es código Python.** Calcula la probabilidad exacta de que cada casilla tenga
   mina usando solo los números visibles, y explica cada jugada. No es una red neuronal y no
   aprende durante el juego; por eso no hay un `.tflite` que convertir.
2. **Los archivos van en `public/py/`.** Son copias del repositorio Python, sincronizadas con
   `pnpm sync`: la lógica del juego tiene una sola fuente.
3. **Pyodide los ejecuta en un Web Worker** (`src/engine/engine.worker.js`), un proceso aparte
   del navegador, para que la pantalla no se congele mientras el agente piensa.
4. **React habla con el worker por mensajes** (`src/engine/engine.js`) con el protocolo de
   `game_api.py`: `new`, `open`, `flag`, `hint`, `step`. Cada respuesta trae solo el tablero
   visible; las posiciones de las minas nunca salen del worker.

Se probó en el navegador: el tablero aparece en unos 1,6 s tras abrir la página (con Pyodide
ya servido localmente) y la primera jugada responde en unos 25 ms.

## Pantallas

- **Aprender:** el niño solo, con pistas del asesor (máximo 5; solo cuentan si señalan una
  casilla segura), banderas y adaptación automática de nivel.
- **Desafío:** el niño y la IA juegan tableros **distintos** del mismo nivel; cada apertura
  válida del niño le da una jugada a la IA. Gana quien despeje primero sus casillas seguras.
- **Jugada IA:** el agente juega solo y explica por qué elige cada casilla.
- **Niveles:** Fácil 5×5 (3 minas), Intermedio 6×6 (6) u 8×8 (9) sorteado, Difícil 10×10 (15)
  y Personalizado (4–12 filas y columnas; Python valida las minas).

## Qué se midió (en el repositorio Python)

El agente gana entre 91 % y 93 % de las partidas en cada nivel (5.000 tableros de prueba,
inicio seguro de zona) y sus pistas seguras no tuvieron errores. No hay tasa medida para el
Personalizado, y estas cifras no demuestran que los niños aprendan. Detalle en
`docs/RESULTADOS_MULTITABLERO.md` del repositorio Python.

## Estructura

```
src/engine/    worker con Pyodide y puente de mensajes
src/components Board, Panel, Controls, AboutAgent
src/game/      textos y estados derivados de la respuesta
scripts/sync.mjs   prepara Pyodide y los módulos Python
public/py/     módulos Python del agente (copias versionadas)
```
