const INTEGER = /^\s*([+\-−])?(\d+)\s*$/

/** "+3", "-1", "−1" (U+2212, como a ficha escreve); null quando não é um inteiro */
export function parseInteger(text: string): number | null {
  const [, sign, digits] = INTEGER.exec(text) ?? []
  const value = Number(digits)
  if (!digits || !Number.isSafeInteger(value)) return null
  return sign && sign !== '+' && value !== 0 ? -value : value
}

/** quantidade de dano, cura e afins: inteiro a partir de zero */
export function parseAmount(text: string): number | null {
  const value = parseInteger(text)
  return value !== null && value >= 0 ? value : null
}
