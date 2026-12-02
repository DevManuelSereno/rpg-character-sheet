import { useLayoutEffect, useRef } from 'react'

/**
 * leva o foco a um id assim que um desenho o mostrar: o botão de volta depois de salvar ou cancelar.
 * O `fallback` serve quando o alvo não existe mais naquele desenho (a seção sumiu junto com o registro).
 */
export function useFocusTarget() {
  const target = useRef<{ id: string; fallback?: string } | null>(null)

  useLayoutEffect(() => {
    if (!target.current) return
    const { id, fallback } = target.current
    const node = document.getElementById(id) ?? (fallback ? document.getElementById(fallback) : null)
    if (!node) return
    target.current = null
    node.focus()
  })

  return (id: string, fallback?: string) => {
    target.current = { id, fallback }
  }
}
