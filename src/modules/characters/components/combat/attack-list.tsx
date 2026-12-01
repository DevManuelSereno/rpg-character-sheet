import { EmptyList } from '../../../../components/ui/empty-state'
import { newAttack } from '../../actions/records'
import { matchesQuery } from '../../calc/search'
import { COMBAT_SECTIONS } from '../../labels'
import { newId } from '../../schema/new-id'
import { useSheet } from '../../state/sheet-provider'
import { AttackEditor } from './attack-editor'
import { ATTACK_COLUMNS, AttackRow } from './attack-row'
import { Draft } from '../sheet/draft'
import type { ListControls } from './list-controls'

const SECTION = COMBAT_SECTIONS.find((section) => section.id === 'attacks')!

export function AttackList({ query, controls }: { query: string; controls: ListControls }) {
  const { sheet } = useSheet()
  const { editing, row, open, done } = controls
  const found = sheet.attacks.filter((attack) => matchesQuery(attack.name, query))
  const isDraft = editing === 'attack:new'
  const finish = (focusId: string) => done(focusId, 'attacks')

  return (
    <>
      {found.length > 0 && (
        // o recuo à direita é a largura do lápis, para as colunas alinharem
        <div
          aria-hidden="true"
          className={`grid gap-2 border-b border-border-soft py-1 pr-13 pl-4 text-caption text-text-muted uppercase ${ATTACK_COLUMNS}`}
        >
          <span>Nome</span>
          <span>Alcance</span>
          <span>Acerto/CD</span>
          <span>Dano</span>
          <span className="hidden @min-[900px]:block">Propriedades</span>
        </div>
      )}

      {isDraft && (
        <Draft create={() => newAttack(newId(), sheet.settings.defaultRules)}>
          {(draft) => <AttackEditor base={draft} isNew onDone={finish} />}
        </Draft>
      )}

      <ul>
        {found.map((attack) =>
          editing === `attack:${attack.id}` ? (
            <li key={attack.id}>
              <AttackEditor base={attack} isNew={false} onDone={finish} />
            </li>
          ) : (
            <AttackRow
              key={attack.id}
              sheet={sheet}
              attack={attack}
              {...row(attack.id)}
              onEdit={() => open(`attack:${attack.id}`, 'attacks')}
            />
          ),
        )}
      </ul>

      {sheet.attacks.length === 0 && !isDraft && (
        <EmptyList action={SECTION.first} onAction={() => open('attack:new', 'attacks')}>
          {SECTION.empty}
        </EmptyList>
      )}
    </>
  )
}
