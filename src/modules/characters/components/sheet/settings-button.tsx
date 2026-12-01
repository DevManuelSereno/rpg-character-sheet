'use client'

import { Settings } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { SettingsDialog } from '../adjust/settings-dialog'

export function SettingsButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        <Settings className="size-4" aria-hidden="true" />
        Configurações da ficha
      </Button>
      {open && <SettingsDialog onClose={() => setOpen(false)} />}
    </>
  )
}
