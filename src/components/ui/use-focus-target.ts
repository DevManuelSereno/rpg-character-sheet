import { useLayoutEffect, useRef } from 'react'

/** leva o foco a um id assim que um desenho o mostrar: o botão de volta depois de salvar ou cancelar */
export function useFocusTarget() {
  const target = useRef<string | null>(null)

  useLayoutEffect(() => {
    if (!target.current) return
    const node = document.getElementById(target.current)
    if (!node) return
    target.current = null
    node.focus()
  })

  return (id: string) => {
    target.current = id
  }
}
