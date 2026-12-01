'use client'

import { SaveIndicator } from '../../../../components/ui/save-indicator'
import { EditorProvider, useEditor } from '../../state/editor-provider'
import { SheetProvider, useSheetSession } from '../../state/sheet-provider'
import { InvalidSheet } from './invalid-sheet'
import { SheetScreen } from './sheet-screen'
import { SheetSkeleton } from './sheet-skeleton'

export function SheetApp() {
  return (
    <SheetProvider>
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
  if (snapshot.status === 'invalid') {
    return <InvalidSheet reason={snapshot.reason} onRestore={session.restoreExample} />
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
