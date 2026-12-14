import { useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { MusicPaneMotion } from './music-pane-motion.tsx'
import { isLibraryRoute, musicNavDirection, type MusicNavDirection } from './paths.ts'

export function MusicStage() {
  const { pathname } = useLocation()
  const [nav, setNav] = useState({
    path: pathname,
    pane: 'none' as MusicNavDirection,
    stage: 'none' as MusicNavDirection,
  })
  let pane = nav.pane
  let stage = nav.stage

  if (nav.path !== pathname) {
    const direction = musicNavDirection(nav.path, pathname)
    const withinLibrary = isLibraryRoute(nav.path) && isLibraryRoute(pathname)
    pane = withinLibrary ? direction : 'none'
    stage = withinLibrary ? 'none' : direction
    setNav({ path: pathname, pane, stage })
  }

  const pageClass = stage === 'none' ? 'music-stage-page' : `music-stage-page is-${stage}`

  return (
    <MusicPaneMotion.Provider value={pane}>
      <div className="music-stage">
        <div key={pathname} className={pageClass}>
          <Outlet />
        </div>
      </div>
    </MusicPaneMotion.Provider>
  )
}
