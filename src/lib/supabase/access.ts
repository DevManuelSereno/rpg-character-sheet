const PUBLIC_PATHS = ['/login']

/** para onde mandar a pessoa, ou `null` quando ela pode seguir */
export const redirectFor = (pathname: string, authenticated: boolean) => {
  if (!authenticated && !PUBLIC_PATHS.includes(pathname)) return '/login'
  if (authenticated && pathname === '/login') return '/'
  return null
}
