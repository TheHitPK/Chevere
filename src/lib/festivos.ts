/**
 * Fecha especial vigente (en hora de Venezuela). El logo original no cambia: en estas fechas se le suma un adorno.
 * Las fechas movibles (Semana Santa, Carnaval, Día de la Madre/Padre/Niño, Black Friday) se calculan cada año.
 */
export type ClaveFestivo =
  | 'navidad' | 'carnaval' | 'sanvalentin' | 'mujer' | 'semanasanta' | 'madre'
  | 'padre' | 'nino' | 'independencia' | 'halloween' | 'blackfriday'

/** Fecha de hoy en Venezuela como [año, mes(1-12), día]. Acepta una fecha de prueba «AAAA-MM-DD». */
export function hoyVE(prueba?: string): [number, number, number] {
  const m = prueba?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return [+m[1], +m[2], +m[3]]
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const [y, mo, d] = p.split('-').map(Number)
  return [y, mo, d]
}

/** Domingo de Pascua (algoritmo de Meeus/Jones/Butcher). */
function pascua(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(y, mes - 1, dia))
}

const dia = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d)
/** N-ésimo día de la semana (0=domingo … 5=viernes) de un mes. */
function enesimo(y: number, m: number, semana: number, n: number): number {
  const primero = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  return 1 + ((semana - primero + 7) % 7) + (n - 1) * 7
}
const DIA = 86400000

export function festivoDe(fecha: [number, number, number]): ClaveFestivo | null {
  const [y, m, d] = fecha
  const t = dia(y, m, d)
  const entre = (a: number, b: number) => t >= a && t <= b

  // Navidad y Año Nuevo: 1 de diciembre al 6 de enero
  if (m === 12 || (m === 1 && d <= 6)) return 'navidad'
  const p = pascua(y).getTime()
  if (entre(p - 7 * DIA, p)) return 'semanasanta'          // Domingo de Ramos → Domingo de Pascua
  if (entre(p - 50 * DIA, p - 47 * DIA)) return 'carnaval' // sábado a martes de Carnaval
  if (m === 2 && d >= 10 && d <= 14) return 'sanvalentin'
  if (m === 3 && d >= 6 && d <= 8) return 'mujer'
  if (m === 5) { const s = dia(y, 5, enesimo(y, 5, 0, 2)); if (entre(s - 6 * DIA, s)) return 'madre' }
  if (m === 6) { const s = dia(y, 6, enesimo(y, 6, 0, 3)); if (entre(s - 6 * DIA, s)) return 'padre' }
  if (m === 7 && d >= 3 && d <= 5) return 'independencia'
  if (m === 7) { const s = dia(y, 7, enesimo(y, 7, 0, 3)); if (entre(s - 6 * DIA, s)) return 'nino' }
  if (m === 10 && d >= 25) return 'halloween'
  if (m === 11) { const v = dia(y, 11, enesimo(y, 11, 5, 4)); if (entre(v - 4 * DIA, v)) return 'blackfriday' }
  return null
}
