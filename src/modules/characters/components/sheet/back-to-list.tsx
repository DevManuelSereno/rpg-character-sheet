'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLeaveSheet } from '../../state/editor-provider'

export function BackToList() {
  const router = useRouter()
  const leave = useLeaveSheet()

  return (
    <Link
      href="/"
      onClick={(event) => {
        // abrir em outra aba não sai da ficha
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        // só sai depois de gravar; se não gravou, fica, e o indicador de salvamento diz o que houve
        event.preventDefault()
        void leave().then((ok) => {
          if (ok) router.push('/')
        })
      }}
      className="flex h-9 items-center gap-2 px-2 text-data text-text-muted hover:text-text"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Personagens
    </Link>
  )
}
