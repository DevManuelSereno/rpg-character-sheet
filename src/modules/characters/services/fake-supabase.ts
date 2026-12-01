import type { Client } from './supabase-sheet-store'

type Row = Record<string, unknown>
type Result = { data: unknown; error: { message: string } | null }

/**
 * Uma tabela em memória com só o que os serviços usam do cliente do Supabase (select, insert, update, delete, eq,
 * order, single, maybeSingle). Imita o trigger do banco: a revisão sobe a cada update e quem grava não a escolhe.
 */
export function fakeSupabase(initial: Row[] = []) {
  const db = { rows: initial.map((row) => ({ ...row })), error: null as string | null, tick: 0, nextId: 1 }

  class Query implements PromiseLike<Result> {
    private op: 'select' | 'insert' | 'update' | 'delete' = 'select'
    private payload: Row = {}
    private filters: [string, unknown][] = []
    private columns: string[] | null = null
    private mode: 'many' | 'single' | 'maybe' = 'many'
    private sort: { column: string; ascending: boolean } | null = null

    select(columns: string) {
      this.columns = columns.split(',').map((column) => column.trim())
      return this
    }
    insert(payload: Row) {
      this.op = 'insert'
      this.payload = payload
      return this
    }
    update(payload: Row) {
      this.op = 'update'
      this.payload = payload
      return this
    }
    delete() {
      this.op = 'delete'
      return this
    }
    eq(column: string, value: unknown) {
      this.filters.push([column, value])
      return this
    }
    order(column: string, options: { ascending: boolean }) {
      this.sort = { column, ascending: options.ascending }
      return this
    }
    single() {
      this.mode = 'single'
      return this
    }
    maybeSingle() {
      this.mode = 'maybe'
      return this
    }

    private project(row: Row): Row {
      const columns = this.columns
      return columns ? Object.fromEntries(columns.map((column) => [column, row[column]])) : row
    }

    private run(): Result {
      if (db.error) return { data: null, error: { message: db.error } }
      const touched = () => db.rows.filter((row) => this.filters.every(([column, value]) => row[column] === value))
      let rows: Row[]

      if (this.op === 'insert') {
        db.tick++
        const row = { id: `id-${db.nextId++}`, revision: 1, updated_at: stamp(db.tick), ...this.payload }
        db.rows.push(row)
        rows = [row]
      } else if (this.op === 'update') {
        rows = touched()
        for (const row of rows) {
          db.tick++
          Object.assign(row, this.payload, { id: row.id, revision: Number(row.revision) + 1, updated_at: stamp(db.tick) })
        }
      } else if (this.op === 'delete') {
        rows = touched()
        db.rows = db.rows.filter((row) => !rows.includes(row))
      } else {
        rows = touched()
        const sort = this.sort
        if (sort) {
          rows = [...rows].sort((a, b) => String(a[sort.column]).localeCompare(String(b[sort.column])))
          if (!sort.ascending) rows.reverse()
        }
      }

      const projected = rows.map((row) => this.project(row))
      if (this.mode === 'many') return { data: this.columns ? projected : null, error: null }
      if (this.mode === 'maybe') return { data: projected[0] ?? null, error: null }
      return projected[0] ? { data: projected[0], error: null } : { data: null, error: { message: 'sem linha' } }
    }

    then<A, B>(onfulfilled?: ((value: Result) => A | PromiseLike<A>) | null, onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null) {
      return Promise.resolve().then(() => this.run()).then(onfulfilled, onrejected)
    }
  }

  const stamp = (tick: number) => new Date(1_700_000_000_000 + tick * 1000).toISOString()

  const client = { from: () => new Query() } as unknown as Client
  return { client, db }
}
