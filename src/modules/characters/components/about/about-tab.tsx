'use client'

import { Pencil } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { TextArea, TextField } from '../../../../components/ui/field'
import { IconButton } from '../../../../components/ui/icon-button'
import { InlineEditor } from '../../../../components/ui/inline-editor'
import { useFocusTarget } from '../../../../components/ui/use-focus-target'
import { setAbout, type AboutField } from '../../actions/story'
import { ABOUT_BLOCKS, ABOUT_TRAITS } from '../../labels'
import { useEditor } from '../../state/editor-provider'
import { useSheet } from '../../state/sheet-provider'

type EditorProps = { label: string; fields: AboutField[]; pencil: string; onDone: (focusId: string) => void; children: (form: Record<string, string>, set: (field: AboutField, value: string) => void) => ReactNode }

/** o editor de um bloco do Sobre: grava só os campos dele */
function AboutEditor({ label, fields, pencil, onDone, children }: EditorProps) {
  const { sheet, apply } = useSheet()
  const editor = useEditor()
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((field) => [field, sheet.story.about[field]])))

  const set = (field: AboutField, value: string) => setForm((current) => ({ ...current, [field]: value }))

  return (
    <InlineEditor
      label={label}
      isDraft={false}
      blocked={editor.slot.blocked ? editor.slot : null}
      errors={{}}
      onChange={editor.change}
      onSubmit={() => {
        if (apply((current) => setAbout(current, form))) onDone(pencil)
      }}
      onCancel={() => onDone(pencil)}
    >
      {children(form, set)}
    </InlineEditor>
  )
}

export function AboutTab() {
  const { sheet } = useSheet()
  const editor = useEditor()
  const focusLater = useFocusTarget()
  const headingId = useId()
  const { about } = sheet.story
  const { alignment, background } = sheet.identity

  const key = editor.slot.key
  const done = (focusId: string) => {
    editor.close()
    focusLater(focusId)
  }

  return (
    <div>
      <section aria-labelledby={headingId} className="border-b border-border">
        <div className="flex items-center justify-between border-b border-border-soft bg-surface-sunken px-4">
          <h2 id={headingId} className="flex min-h-12 items-center font-display text-short text-title">
            Características físicas
          </h2>
          {key !== 'about:chars' && (
            <IconButton id="edit-about-chars" aria-label="Editar características físicas" onClick={() => editor.open('about:chars')}>
              <Pencil className="size-4" aria-hidden="true" />
            </IconButton>
          )}
        </div>
        {key === 'about:chars' ? (
          <AboutEditor label="Características físicas" fields={ABOUT_TRAITS.map(([field]) => field)} pencil="edit-about-chars" onDone={done}>
            {(form, set) => (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
                {ABOUT_TRAITS.map(([field, label]) => (
                  <TextField key={field} label={label} value={form[field] ?? ''} onChange={(e) => set(field, e.target.value)} />
                ))}
              </div>
            )}
          </AboutEditor>
        ) : (
          <>
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3 p-4">
              {[['Tendência', alignment], ['Antecedente', background], ...ABOUT_TRAITS.map(([field, label]) => [label, about[field]])].map(
                ([term, value]) => (
                  <div key={term}>
                    <dt className="text-label text-text-muted">{term}</dt>
                    <dd className="text-data break-words">{value || '—'}</dd>
                  </div>
                ),
              )}
            </dl>
            <p className="px-4 pb-3 text-label text-text-muted">Tendência e antecedente se editam na identidade.</p>
          </>
        )}
      </section>

      {ABOUT_BLOCKS.map(([field, label]) => (
        <section key={field} aria-label={label} className="border-b border-border px-4 py-3 last:border-b-0">
          {key === `about:${field}` ? (
            <AboutEditor label={label} fields={[field]} pencil={`edit-about-${field}`} onDone={done}>
              {(form, set) => <TextArea label={label} rows={8} value={form[field] ?? ''} onChange={(e) => set(field, e.target.value)} />}
            </AboutEditor>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-short text-title">{label}</h3>
                <IconButton id={`edit-about-${field}`} aria-label={`Editar ${label}`} onClick={() => editor.open(`about:${field}`)}>
                  <Pencil className="size-4" aria-hidden="true" />
                </IconButton>
              </div>
              {about[field] ? (
                <p className="max-w-[75ch] text-body whitespace-pre-wrap">{about[field]}</p>
              ) : (
                <p className="text-data text-text-muted">Nada escrito ainda.</p>
              )}
            </>
          )}
        </section>
      ))}
    </div>
  )
}
