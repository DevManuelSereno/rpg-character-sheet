import { SheetScreen } from '../modules/characters/components/sheet/sheet-screen'
import { demoSheet } from '../modules/characters/fixtures/demo'

export default function Page() {
  return <SheetScreen sheet={demoSheet()} />
}
