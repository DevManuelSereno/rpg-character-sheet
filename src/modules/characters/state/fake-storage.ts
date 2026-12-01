/** armazenamento em memória para os testes, que pode encher ou ser bloqueado */
export function fakeStorage(initial: string | null = null) {
  return {
    value: initial,
    full: false,
    blocked: false,
    writes: 0,
    getItem(): string | null {
      if (this.blocked) throw new Error('SecurityError')
      return this.value
    },
    setItem(_key: string, value: string) {
      if (this.blocked || this.full) throw new Error('QuotaExceededError')
      this.value = value
      this.writes++
    },
  }
}
