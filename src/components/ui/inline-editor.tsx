'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './button'

type Props = {
  label: string
  isDraft: boolean
  /** muda a cada tentativa barrada de sair; null quando não há aviso */
  blocked: object | null
  /** um objeto novo a cada tentativa de salvar com erro */
  errors: Record<string, string>
  remove?: { name: string; note?: string; onConfirm: () => void }
  onChange: () => void
  onSubmit: () => void
  onCancel: () => void
  children: ReactNode
}

const CONTROLS = 'input, select, textarea'

// fora do componente para o React chamar só quando o botão aparece, sem puxar o foco a cada redesenho
const focusOnMount = (node: HTMLButtonElement | null) => node?.focus()

/** o editor no próprio lugar da linha: Esc cancela, o primeiro erro recebe o foco, remover confirma ali mesmo */
export function InlineEditor(props: Props) {
  const { label, isDraft, blocked, errors, remove, onChange, onSubmit, onCancel, children } = props
  const form = useRef<HTMLFormElement>(null)
  const [confirming, setConfirming] = useState(false)
  // o foco volta ao "Remover" só depois de desistir, não quando o editor abre
  const returning = useRef(false)

  useEffect(() => {
    form.current?.querySelector<HTMLElement>(CONTROLS)?.focus()
  }, [])

  useEffect(() => {
    if (!blocked) return
    // o aviso tem de aparecer: se o editor está numa aba escondida ou numa coluna recolhida, abre-a
    const panel = form.current?.closest<HTMLElement>('[role="tabpanel"]')
    if (panel?.hidden) document.getElementById(panel.getAttribute('aria-labelledby') ?? '')?.click()
    const column = form.current?.closest<HTMLElement>('[data-collapsible]')
    if (column && column.offsetParent === null) {
      document.querySelector<HTMLElement>(`[aria-controls="${column.id}"]`)?.click()
    }
    const timer = setTimeout(() => form.current?.querySelector<HTMLElement>(CONTROLS)?.focus(), 0)
    return () => clearTimeout(timer)
  }, [blocked])

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function keep() {
    returning.current = true
    setConfirming(false)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    event.preventDefault()
    if (confirming) keep()
    else onCancel()
  }

  return (
    <form
      ref={form}
      noValidate
      aria-label={label}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="flex flex-col gap-3 border-y border-title bg-surface-sunken p-4 text-left"
    >
      {isDraft && (
        <p className="self-start rounded-full border border-save-pending px-2 text-label text-save-pending">
          Rascunho: só entra na ficha ao salvar
        </p>
      )}
      {children}
      {blocked && (
        <p role="alert" className="text-label text-damage">
          Salve ou cancele este item antes de continuar.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {remove &&
          (confirming ? (
            <>
              <span className="text-data">
                Remover <b>{remove.name}</b>? {remove.note}
              </span>
              <Button ref={focusOnMount} variant="danger" onClick={remove.onConfirm}>
                Remover
              </Button>
              <Button variant="ghost" onClick={keep}>
                Manter
              </Button>
            </>
          ) : (
            <Button
              ref={(node) => {
                if (node && returning.current) {
                  returning.current = false
                  node.focus()
                }
              }}
              variant="ghost"
              onClick={() => setConfirming(true)}
            >
              Remover
            </Button>
          ))}
        <span className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            Salvar
          </Button>
        </span>
      </div>
    </form>
  )
}
