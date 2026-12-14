import { describe, expect, it } from 'vitest'
import { isLibraryRoute, musicNavDirection, musicPath, musicSearchPath, playlistPath } from './paths.ts'

describe('music navigation direction', () => {
  it('slides forward into a playlist and back to the library', () => {
    expect(musicNavDirection(musicPath, playlistPath('p1'))).toBe('forward')
    expect(musicNavDirection(playlistPath('p1'), musicPath)).toBe('back')
    expect(isLibraryRoute(musicPath)).toBe(true)
    expect(isLibraryRoute(playlistPath('p1'))).toBe(true)
  })

  it('slides between Home and Search', () => {
    expect(musicNavDirection(musicPath, musicSearchPath)).toBe('forward')
    expect(musicNavDirection(musicSearchPath, musicPath)).toBe('back')
    expect(isLibraryRoute(musicSearchPath)).toBe(false)
  })

  it('does not animate the first arrival from outside music', () => {
    expect(musicNavDirection('/', musicPath)).toBe('none')
    expect(musicNavDirection(musicPath, musicPath)).toBe('none')
  })
})