import { describe, expect, test } from 'vitest'
import { newTool } from '../actions/traits'
import { parseToolForm, previewTool, toolToForm } from './tool'

const tool = () => ({ ...newTool('t1'), name: 'Suprimentos de alquimista', bonus: -1, override: 0 })

describe('formulário de ferramenta', () => {
  test('abrir e salvar sem mexer não muda nada', () => {
    expect(parseToolForm(toolToForm(tool()), tool())).toEqual({ ok: true, value: tool() })
  })

  test('lê o outro bônus e o valor manual, e vazio é zero', () => {
    const form = { ...toolToForm(tool()), bonus: '', override: { custom: false, text: '7' } }

    expect(parseToolForm(form, tool())).toMatchObject({ ok: true, value: { bonus: 0, override: null } })
  })

  test('aponta nome, bônus e valor manual', () => {
    const form = { ...toolToForm(tool()), name: ' ', bonus: 'x', override: { custom: true, text: '' } }
    const parsed = parseToolForm(form, tool())

    expect(Object.keys(parsed.ok ? {} : parsed.errors)).toEqual(['name', 'bonus', 'override'])
  })

  test('a prévia usa o que está no formulário, mesmo incompleto', () => {
    const form = { ...toolToForm(tool()), name: '', level: 2 as const, bonus: 'x' }

    expect(previewTool(form, tool())).toMatchObject({ level: 2, bonus: -1, name: tool().name })
  })
})
