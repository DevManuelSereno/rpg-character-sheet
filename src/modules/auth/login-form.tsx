'use client'

import { TriangleAlert } from 'lucide-react'
import { useActionState, useEffect, useRef } from 'react'
import { Button } from '../../components/ui/button'
import { TextField } from '../../components/ui/field'
import { signIn, type LoginState } from './actions'

const INITIAL: LoginState = { email: '' }

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, INITIAL)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  // o foco vai ao primeiro campo com problema; com credencial errada, à senha, que o envio limpou
  useEffect(() => {
    if (state.fields?.email) emailRef.current?.focus()
    else if (state.fields?.password || state.error) passwordRef.current?.focus()
  }, [state])

  return (
    <form action={action} noValidate className="mt-4 flex flex-col gap-3">
      <div role="alert">
        {state.error && (
          <p className="flex items-start gap-2 rounded-sm border border-damage bg-surface-raised px-3 py-2 text-data text-damage">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {state.error}
          </p>
        )}
      </div>
      <TextField
        ref={emailRef}
        label="E-mail"
        name="email"
        type="email"
        autoComplete="username"
        defaultValue={state.email}
        error={state.fields?.email}
        autoFocus
      />
      <TextField
        ref={passwordRef}
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        error={state.fields?.password}
      />
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </Button>
    </form>
  )
}
