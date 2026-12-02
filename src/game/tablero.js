// Ayudas para el formulario del Personalizado. La validación real la hace Python (BoardSpec).
const DENSIDAD_NIVELES = 0.15 // los niveles fijos tienen entre 12 % y 17 % de minas

export const limiteMinas = (filas, columnas) => {
  const celdas = filas * columnas
  return Math.max(1, Math.min(celdas - 9, Math.floor(celdas / 4)))
}

export const minasSugeridas = (filas, columnas) =>
  Math.max(1, Math.min(limiteMinas(filas, columnas), Math.round(filas * columnas * DENSIDAD_NIVELES)))

export function densidad(filas, columnas, minas) {
  const porcentaje = Math.round((100 * minas) / (filas * columnas))
  if (!Number.isFinite(porcentaje)) return null
  if (porcentaje < 10) return { porcentaje, aviso: 'pocas minas: el tablero se abre casi entero' }
  if (porcentaje > 20) return { porcentaje, aviso: 'muchas minas: será muy difícil' }
  return { porcentaje, aviso: 'parecido a los niveles' }
}
