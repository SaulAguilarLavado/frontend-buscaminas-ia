// Explicación para la presentación: cómo está el agente dentro del frontend y qué se midió.
const RESULTADOS = [
  ['Fácil', '5×5 · 3 minas', '91,08 %', '90,26 – 91,84'],
  ['Intermedio', '6×6 · 6 minas', '91,98 %', '91,19 – 92,70'],
  ['Intermedio', '8×8 · 9 minas', '93,20 %', '92,47 – 93,87'],
  ['Difícil', '10×10 · 15 minas', '92,54 %', '91,78 – 93,24'],
]

export default function AboutAgent() {
  return (
    <details className="about">
      <summary>Cómo está el agente dentro de esta web</summary>
      <h3>El agente corre en tu navegador, sin servidor</h3>
      <ol>
        <li>El agente es código Python: calcula la probabilidad exacta de que cada casilla tenga mina usando solo los números visibles.</li>
        <li>Esos archivos (<code>advisor.py</code>, <code>probability.py</code>, <code>adaptive_game.py</code>, <code>game_api.py</code>) están en <code>public/py/</code> de este proyecto.</li>
        <li>Pyodide (Python compilado a WebAssembly) los ejecuta dentro de un Web Worker, así la pantalla no se congela.</li>
        <li>React le envía cada jugada como mensaje y dibuja el tablero y la explicación que devuelve. Las minas ocultas nunca salen del worker.</li>
      </ol>
      <p className="small">El agente no aprende durante el juego ni usa una red neuronal: razona con probabilidades y por eso puede explicar cada jugada.</p>
      <h3>Qué se midió (Python, 5.000 tableros de prueba por nivel)</h3>
      <table>
        <thead>
          <tr><th>Nivel</th><th>Tablero</th><th>Victorias del agente</th><th>IC 95 %</th></tr>
        </thead>
        <tbody>
          {RESULTADOS.map(([nivel, tablero, tasa, ic]) => (
            <tr key={tablero}><td>{nivel}</td><td>{tablero}</td><td>{tasa}</td><td>{ic}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        Regla de inicio seguro de zona, primer clic aleatorio. Sus pistas seguras tuvieron 0 errores en más de 1,8 millones de casillas.
        El Personalizado no tiene tasa medida. Estas cifras describen al agente, no demuestran que los niños aprendan.
      </p>
    </details>
  )
}
