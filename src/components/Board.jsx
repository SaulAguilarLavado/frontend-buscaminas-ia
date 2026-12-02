const CONTENIDO = { '·': '', F: '⚑', '*': '✹', 0: '' }
const clase = (v) => (v === '*' ? 'mine' : v === 'F' ? 'marked' : v === '·' ? '' : 'open')
const nombre = (v) => (v === '·' ? 'cerrada' : v === 'F' ? 'bandera' : v)

export default function Board({ juego, interactivo, pista, bloqueado, onAbrir, onMarcar }) {
  return (
    <div className="board" style={{ gridTemplateColumns: `repeat(${juego.cols}, 1fr)` }}>
      {juego.board.flatMap((fila, r) =>
        fila.map((v, c) => (
          <button
            key={`${r}-${c}`}
            type="button"
            className={`cell ${clase(v)} ${interactivo && pista?.[0] === r && pista?.[1] === c ? 'hint' : ''}`}
            data-n={v}
            disabled={!interactivo || juego.finished || bloqueado}
            aria-label={`Fila ${r + 1}, columna ${c + 1}: ${nombre(v)}`}
            onClick={() => onAbrir(r, c)}
            onContextMenu={(e) => {
              e.preventDefault()
              if (interactivo) onMarcar(r, c)
            }}
          >
            {CONTENIDO[v] ?? v}
          </button>
        )),
      )}
    </div>
  )
}
