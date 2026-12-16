export const loginPath = '/auth/login'

export function isAuthRoute(pathname: string): boolean {
  return pathname === loginPath
}
