import Link from 'next/link'
import { Button } from '../components/ui/button'
import { Panel } from '../components/ui/panel'
import { requireSession } from '../lib/supabase/require-session'
import { characterService } from '../modules/characters/services/character-service'
import { createExample } from './create-example'

// Provisório até o dashboard (etapa 7.5): lista os personagens e oferece criar o exemplo.
// Não redireciona: um redirecionamento aqui, logo depois do redirecionamento do login, deixou a tela em branco.
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const supabase = await requireSession()
  const { erro } = await searchParams
  const list = await characterService(supabase).list()

  return (
    <main className="mx-auto max-w-xl p-6">
      <Panel title="Personagens">
        {!list.ok || erro ? (
          <p role="alert" className="text-body text-damage">
            Não foi possível acessar os personagens. Tente de novo.
          </p>
        ) : list.value.length === 0 ? (
          <p className="text-body">Nenhum personagem ainda. O dashboard chega na próxima etapa.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {list.value.map((character) => (
              <li key={character.id}>
                <Link
                  href={`/characters/${character.id}`}
                  className="block rounded-sm px-2 py-1.5 text-body hover:bg-row-hover"
                >
                  {character.name}
                  <span className="ml-2 text-label text-text-muted">
                    {character.classes || 'Sem classe'} {character.level}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <form action={createExample} className="mt-4">
          <Button type="submit" variant="primary">
            Criar o personagem de exemplo
          </Button>
        </form>
      </Panel>
    </main>
  )
}
