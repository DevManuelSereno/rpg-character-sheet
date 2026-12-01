import type { Metadata } from 'next'
import { LoginForm } from '../../modules/auth/login-form'

export const metadata: Metadata = { title: 'Entrar · sheet-maker' }

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-8">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-sm rounded-md border border-border-soft bg-surface p-6 shadow-panel"
      >
        <h1 id="login-title" className="font-display text-page text-title">
          Entrar
        </h1>
        <LoginForm />
      </section>
    </main>
  )
}
