import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireSession } from '../../../lib/supabase/require-session'
import { LogoutButton } from '../../../modules/auth/logout-button'
import { NewCharacterForm } from '../../../modules/characters/components/dashboard/new-character-form'

export const metadata: Metadata = { title: 'Novo personagem · sheet-maker' }

export default async function NewCharacterPage() {
  await requireSession()

  return (
    <>
      <header className="flex items-center gap-3 border-b border-border bg-surface px-6 py-2">
        <Link href="/" className="flex h-9 items-center gap-2 px-2 text-data text-text-muted hover:text-text">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Personagens
        </Link>
        <span className="flex-1" />
        <LogoutButton />
      </header>
      <main className="px-6 py-6">
        <section
          aria-labelledby="new-title"
          className="mx-auto w-full max-w-3xl rounded-md border border-border-soft bg-surface p-6 shadow-panel"
        >
          <h1 id="new-title" className="font-display text-page text-title">
            Novo personagem
          </h1>
          <NewCharacterForm />
        </section>
      </main>
    </>
  )
}
