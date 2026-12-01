'use client'

import { LogOut } from 'lucide-react'
import { Button } from '../../../../components/ui/button'
import { signOut } from '../../../auth/actions'
import { useLeaveSheet } from '../../state/editor-provider'

/** "Sair" da ficha: encerrar a sessão apaga o acesso ao banco, então o que falta gravar sai antes */
export function SheetLogoutButton() {
  const leave = useLeaveSheet()

  return (
    <form
      action={async () => {
        if (await leave()) await signOut()
      }}
    >
      <Button type="submit" variant="ghost">
        <LogOut className="size-4" aria-hidden="true" />
        Sair
      </Button>
    </form>
  )
}
