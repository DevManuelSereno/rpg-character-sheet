import type { Sense } from '../actions/traits'
import { parseDistance } from '../calc/units'
import type { DistanceUnit } from '../schema/sheet'
import { parseInteger } from './numbers'
import type { Parsed } from './parsed'

// o alcance é a distância no fim do texto, separada do nome por espaço
const WITH_RANGE = /^(?:(.*?)\s+)?([+\-−]?\d+(?:[.,]\d{1,2})?\s*(?:m|ft|qd)?)$/i

const refuse = (message: string) => ({ ok: false as const, errors: { sense: message } })

/** "Visão no escuro 18 m" num campo só; sem número é um sentido sem alcance */
export function parseSense(text: string, unit: DistanceUnit): Parsed<Omit<Sense, 'id'>> {
  const typed = text.trim()
  const match = WITH_RANGE.exec(typed)
  const name = match ? (match[1] ?? '').trim() : typed
  if (!name) return refuse('Dê um nome ao sentido, como "Visão no escuro 18 m".')

  const rangeM = match ? parseDistance(match[2]!, unit) : null
  if (match && (rangeM === null || rangeM < 0)) return refuse('O alcance não pode ser negativo.')
  return { ok: true, value: { name, rangeM } }
}

const MAX_PASSIVE = 999

/** vazio usa o cálculo */
export function parsePassive(text: string): Parsed<number | null> {
  if (text.trim() === '') return { ok: true, value: null }
  const value = parseInteger(text)
  if (value !== null && value >= 0 && value <= MAX_PASSIVE) return { ok: true, value }
  return { ok: false, errors: { passive: 'Use um número a partir de 0, ou deixe em branco.' } }
}
