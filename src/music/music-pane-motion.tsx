import { createContext, useContext } from 'react'
import type { MusicNavDirection } from './paths.ts'

export const MusicPaneMotion = createContext<MusicNavDirection>('none')

export function useMusicPaneMotion() {
  return useContext(MusicPaneMotion)
}
