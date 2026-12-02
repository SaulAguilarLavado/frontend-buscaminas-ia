# frontend-buscaminas-ia

React + Vite + pnpm. El agente de Buscaminas es Python que corre en el navegador con Pyodide.

- Las reglas del juego y el agente viven en el repositorio Python (`../buscaminas-ia`):
  no las reimplementes en JavaScript.
- `public/py/*.py` son copias: no las edites aquí. Cambia el Python en su repositorio y
  ejecuta `pnpm sync`.
- El único contrato con Python es el protocolo de `game_api.py` (`op`: `new`, `open`, `flag`,
  `hint`, `step`), descrito en `docs/GUIA_FRONTEND.md` del repositorio Python.
- Nunca pidas ni muestres las minas ocultas de una partida en curso.
- Antes de subir cambios: `pnpm lint` y `pnpm build`.
