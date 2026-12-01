/** uma parcela da conta, para a interface mostrar de onde o número veio */
export type Part = { key: string; value: number }

export type Derived = { calculated: number; value: number; overridden: boolean; parts: Part[] }

export function derive(parts: Part[], override: number | null): Derived {
  const calculated = parts.reduce((sum, part) => sum + part.value, 0)
  return { calculated, value: override ?? calculated, overridden: override !== null, parts }
}

/** quanto resta de um total; o gasto pode ficar acima do total quando o total baixa */
export const remaining = (total: number, used: number): number => Math.max(0, total - used)
