'use client'

import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

/** `<dialog>` nativo, montado só quando aberto: foco preso, Esc fecha e o foco volta a quem abriu */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const node = dialog.current
    const opener = document.activeElement
    node?.showModal()
    return () => {
      node?.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // quem decide fechar é o React, para o elemento não sumir sem o estado saber
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // um segundo Esc pode fechar mesmo assim; o `open` evita reagir ao fechar e reabrir da montagem
      onClose={() => {
        if (!dialog.current?.open) onClose()
      }}
      className="m-auto w-[min(520px,calc(100vw-32px))] rounded-md border border-border bg-surface text-text shadow-modal backdrop:bg-bg/80"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 id={titleId} className="font-display text-panel text-title">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="grid size-8 place-items-center rounded-sm text-text-muted transition hover:bg-surface-raised hover:text-title"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
