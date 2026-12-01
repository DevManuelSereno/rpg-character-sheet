'use client'

import { SaveIndicator } from '../../../../components/ui/save-indicator'
import { EditorProvider, useEditor } from '../../state/editor-provider'
import type { SheetStore } from '../../state/sheet-store'
import { SheetProvider, useSheetSession } from '../../state/sheet-provider'
import { AppBar } from './app-bar'
import { InvalidSheet } from './invalid-sheet'
import { SheetScreen } from './sheet-screen'
import { SheetSkeleton } from './sheet-skeleton'
import { UnavailableSheet } from './unavailable-sheet'

export function SheetApp({ store }: { store: SheetStore }) {
  return (
    <SheetProvider store={store}>
      <EditorProvider>
        <SheetGate />
      </EditorProvider>
    </SheetProvider>
  )
}

function SheetGate() {
  const { session, snapshot } = useSheetSession()
  const editor = useEditor()

  if (snapshot.status === 'loading') return <SheetSkeleton />
  // com a barra, quem não consegue abrir a ficha ainda tem por onde sair
  if (snapshot.status === 'unavailable') {
    return (
      <>
        <AppBar />
        <UnavailableSheet reason={snapshot.reason} onRetry={session.reload} />
      </>
    )
  }
  if (snapshot.status === 'invalid') {
    return (
      <>
        <AppBar />
        <InvalidSheet reason={snapshot.reason} />
      </>
    )
  }

  return (
    <>
      <SheetScreen />
      <SaveIndicator
        state={snapshot.saveState}
        onRetry={session.retry}
        useOtherLabel={editor.slot.dirty ? 'Usar a outra versão e descartar a edição' : 'Usar a outra versão'}
        onUseOther={() => {
          // os valores do editor são da versão que está sendo descartada
          editor.close()
          session.loadOther()
        }}
        onKeepMine={session.keepMine}
      />
    </>
  )
}
