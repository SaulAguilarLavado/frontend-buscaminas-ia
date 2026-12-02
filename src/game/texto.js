// Textos y estados derivados de la respuesta de game_api.py.
export const INTRO = {
  learn: ['¡El misterio está bajo tus pies!', 'Descifra los números, encuentra las minas y aprende un truco nuevo en cada partida.'],
  race: ['¿Podrás ganar a la IA?', 'Tú y la IA juegan a la vez, cada uno en su tablero. Gana quien despeje primero todas las casillas seguras.'],
  demo: ['¡Mira a la IA en acción!', 'Observa las decisiones del agente y su explicación, una jugada a la vez o en reproducción automática.'],
}

export const AYUDA = {
  learn: 'Los números indican minas vecinas. Abre primero una casilla para pedir pistas. Usa clic derecho o activa Bandera. Una pista solo señala una casilla segura; si no hay ninguna, te lo dice y no cuenta.',
  race: 'Los tableros son distintos, pero del mismo nivel. La IA juega sola al ritmo que elijas, mientras tú juegas. Si pisas una mina, la IA sigue hasta terminar. El cronómetro cuenta tu tiempo.',
  demo: 'Puedes pausar y leer por qué la IA elige cada casilla.',
}

export const TITULO_COACH = {
  learn: 'Una pista para tu misión',
  race: 'Marcador del desafío',
  demo: 'La decisión de la IA',
}

export function estado(g) {
  const fin = g.finished ? (g.won ? '¡Victoria!' : 'Mina encontrada') : 'En juego'
  return `${g.rows}×${g.cols} · Minas ${g.mines} · Banderas ${g.flags}/${g.mines} · Seguras ${g.opened}/${g.rows * g.cols - g.mines} · ${fin}`
}

export const avance = (g) => (100 * g.opened) / (g.rows * g.cols - g.mines)

// Resultado del desafío; cadena vacía mientras la carrera sigue.
export function resultadoCarrera(s) {
  const { player: p, rival: a } = s
  if (p.won) return '¡Ganaste! Completaste tu tablero.'
  if (a.won) return 'La IA ganó. ¡Inténtalo otra vez!'
  if (p.finished && a.finished) return 'Empate: ambos encontraron una mina.'
  return ''
}

export function textoResultado(modo, s, carrera) {
  const { player: p, rival: r } = s
  if (modo === 'race') {
    return carrera || `Jugadas IA: ${s.turns} · ${p.finished ? 'La IA continúa…' : r.finished ? 'La IA perdió; completa tu tablero.' : 'En carrera'}`
  }
  if (modo === 'demo') return s.turns === 0 ? '' : `Jugadas IA: ${s.turns}${r.finished ? (r.won ? ' · ¡Tablero resuelto!' : ' · Partida terminada') : ''}`
  if (p.finished) return p.won ? '¡Misión completada!' : '¡Casi! Prueba otra partida.'
  return `Pistas utilizadas: ${s.hints} de ${s.hint_limit} · Banderas disponibles: ${Math.max(0, p.mines - p.flags)}`
}

export const formatoTiempo = (segundos) => {
  const total = Math.floor(segundos)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
