export const apiTestPath = '/projects/api-test'

export function isApiTestRoute(pathname: string) {
  return pathname === apiTestPath
}
