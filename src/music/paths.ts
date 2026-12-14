export const musicPath = '/entertainment/music'
export const musicSearchPath = `${musicPath}/search`

export function playlistPath(playlistId: string) {
  return `${musicPath}/${playlistId}`
}

export function isMusicRoute(pathname: string) {
  return pathname === musicPath || pathname.startsWith(`${musicPath}/`)
}

export function isLibraryRoute(pathname: string) {
  return isMusicRoute(pathname) && pathname !== musicSearchPath
}

export type MusicNavDirection = 'forward' | 'back' | 'none'

function musicNavRank(pathname: string) {
  if (pathname === musicPath) return 0
  if (pathname === musicSearchPath) return 1
  if (pathname.startsWith(`${musicPath}/`)) return 2
  return 0
}

export function musicNavDirection(from: string, to: string): MusicNavDirection {
  if (from === to || !isMusicRoute(from) || !isMusicRoute(to)) return 'none'
  const fromRank = musicNavRank(from)
  const toRank = musicNavRank(to)
  if (toRank === fromRank) return 'forward'
  return toRank > fromRank ? 'forward' : 'back'
}
