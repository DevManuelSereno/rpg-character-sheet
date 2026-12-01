import { LogOut } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { signOut } from './actions'

export function LogoutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="ghost">
        <LogOut className="size-4" aria-hidden="true" />
        Sair
      </Button>
    </form>
  )
}
