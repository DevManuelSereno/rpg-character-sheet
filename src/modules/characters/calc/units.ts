import type { Range } from '../schema/common'
import type { DistanceUnit, WeightUnit } from '../schema/sheet'

/** "+2", "+0", "−1": o menos é o U+2212, como pede o DESIGN.md */
export const formatModifier = (value: number): string => (value < 0 ? `−${Math.abs(value)}` : `+${value}`)

// arredondamento do projeto: 1,5 m = 5 ft = 1 qd; 1 lb = 0,5 kg
const METERS_PER: Record<DistanceUnit, number> = { m: 1, ft: 0.3, sq: 1.5 }
const KG_PER: Record<WeightUnit, number> = { kg: 1, lb: 0.5 }
const DISTANCE_LABEL: Record<DistanceUnit, string> = { m: 'm', ft: 'ft', sq: 'qd' }
const UNIT_BY_LABEL: Record<string, DistanceUnit> = { m: 'm', ft: 'ft', qd: 'sq' }

const round = (value: number) => Math.round(value * 10_000) / 10_000

export const toMeters = (value: number, unit: DistanceUnit): number => round(value * METERS_PER[unit])
export const fromMeters = (meters: number, unit: DistanceUnit): number => round(meters / METERS_PER[unit])

// até duas casas: "1.000" não casa, para não virar 1 sem aviso
const NUMBER = String.raw`(\d+(?:[.,]\d{1,2})?)`
const RANGE = new RegExp(String.raw`^${NUMBER}\s*(m|ft|qd)?(?:\s*/\s*${NUMBER}\s*(m|ft|qd)?)?$`, 'i')
const DISTANCE = new RegExp(String.raw`^([+\-−])?\s*${NUMBER}\s*(m|ft|qd)?$`, 'i')
const WEIGHT = new RegExp(String.raw`^${NUMBER}\s*(kg|lb)?$`, 'i')

const toNumber = (text: string) => Number(text.replace(',', '.'))
// sem separador de milhar, para o que a ficha escreve ser lido de volta
const write = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })

/** uma distância só (deslocamento, sentido), com sinal; em metros, ou null quando não é distância */
export function parseDistance(input: string, unit: DistanceUnit): number | null {
  const [, sign, value, label] = DISTANCE.exec(input.trim()) ?? []
  if (!value) return null
  const meters = toMeters(toNumber(value), label ? UNIT_BY_LABEL[label.toLowerCase()]! : unit)
  return sign && sign !== '+' && meters !== 0 ? -meters : meters
}

export const formatDistance = (meters: number, unit: DistanceUnit): string =>
  `${write(fromMeters(meters, unit)).replace('-', '−')} ${DISTANCE_LABEL[unit]}`

/** o que não for distância é guardado como texto; vazio é sem alcance */
export function parseRange(input: string, unit: DistanceUnit): Range | null {
  const text = input.trim()
  if (!text) return null

  const [, first, firstLabel, second, secondLabel] = RANGE.exec(text) ?? []
  if (!first) return { type: 'text', text }

  // uma unidade escrita em um dos lados vale para o outro
  const unitOf = (label?: string) => (label ? UNIT_BY_LABEL[label.toLowerCase()]! : unit)
  return {
    type: 'distance',
    meters: toMeters(toNumber(first), unitOf(firstLabel ?? secondLabel)),
    longMeters: second ? toMeters(toNumber(second), unitOf(secondLabel ?? firstLabel)) : null,
  }
}

export function formatRange(range: Range | null, unit: DistanceUnit): string {
  if (!range) return '—'
  if (range.type === 'text') return range.text
  const values = [range.meters, range.longMeters].filter((value): value is number => value !== null)
  return `${values.map((value) => write(fromMeters(value, unit))).join('/')} ${DISTANCE_LABEL[unit]}`
}

/** em kg; null quando não é um peso */
export function parseWeight(input: string, unit: WeightUnit): number | null {
  const [, value, label] = WEIGHT.exec(input.trim()) ?? []
  if (!value) return null
  return round(toNumber(value) * KG_PER[(label?.toLowerCase() as WeightUnit | undefined) ?? unit])
}

export const formatWeight = (kg: number, unit: WeightUnit): string => `${write(round(kg / KG_PER[unit]))} ${unit}`
