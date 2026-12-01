'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '../../../../components/ui/button'
import { Dialog } from '../../../../components/ui/dialog'
import { useSheetSession } from '../../state/sheet-provider'

type Props = {
  title: string
  /** um objeto novo a cada tentativa de aplicar com erro */
  errors?: Record<string, string>
  onApply: () => void
  onClose: () => void
  children: ReactNode
}

/** a moldura dos ajustes: aplica ou cancela, e o primeiro campo com erro recebe o foco */
export function AdjustDialog({ title, errors, onApply, onClose, children }: Props) {
  const { session } = useSheetSession()
  const form = useRef<HTMLFormElement>(null)

  // os valores do diálogo são desta versão da ficha
  useEffect(() => session.hold(), [session])

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  return (
    <Dialog title={title} onClose={onClose}>
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          onApply()
        }}
      >
        <div className="flex flex-col gap-3 p-4">{children}</div>
        <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            Aplicar
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function Block({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 rounded-sm border border-border p-3">
      <legend className="px-1 text-label font-semibold">{legend}</legend>
      {children}
    </fieldset>
  )
}

export const FIELD_GRID = 'grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] items-start gap-3'
