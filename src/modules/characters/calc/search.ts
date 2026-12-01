const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')

export const matchesQuery = (name: string, query: string): boolean => plain(name).includes(plain(query.trim()))
