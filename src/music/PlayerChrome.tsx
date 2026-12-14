import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useNarrow } from '../shell/useNarrow.ts'
import { AudioEngine } from './AudioEngine.tsx'
import { MiniPlayer } from './MiniPlayer.tsx'
import { MusicTabBar } from './MusicTabBar.tsx'
import { NowPlaying } from './NowPlaying.tsx'
import { useMusic } from './MusicProvider.tsx'
import { isMusicRoute } from './paths.ts'

export function PlayerChrome() {
  const location = useLocation()
  const narrow = useNarrow()
  const music = useMusic()
  const onMusic = isMusicRoute(location.pathname)
  const wideMusic = onMusic && !narrow

  useEffect(() => {
    if (wideMusic && music.nowPlayingOpen) music.closeNowPlaying()
  }, [music, wideMusic])

  if (!onMusic && !music.session) return null

  return (
    <>
      <AudioEngine />
      {music.session ? <MiniPlayer wideMusic={wideMusic} raised={onMusic} /> : null}
      {onMusic ? <MusicTabBar /> : null}
      {music.session && !wideMusic ? <NowPlayingSheet open={music.nowPlayingOpen} /> : null}
    </>
  )
}

function NowPlayingSheet({ open }: { open: boolean }) {
  const [shown, setShown] = useState(open)
  const [closing, setClosing] = useState(false)
  let visible = shown
  let closingNow = closing

  if (open) {
    visible = true
    closingNow = false
    if (!shown || closing) {
      setShown(true)
      setClosing(false)
    }
  } else if (shown && !closing) {
    const reduceMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      visible = false
      setShown(false)
    } else {
      visible = true
      closingNow = true
      setClosing(true)
    }
  }

  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => {
      setShown(false)
      setClosing(false)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [closing])

  if (!visible) return null

  return (
    <NowPlaying
      presentation="sheet"
      closing={closingNow}
      onClosed={() => {
        setShown(false)
        setClosing(false)
      }}
    />
  )
}
