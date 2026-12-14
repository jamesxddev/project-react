import { ChevronDown, EllipsisVertical, Moon, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type AnimationEvent } from 'react'
import { SongCover } from './SongCover.tsx'
import { useMusic } from './MusicProvider.tsx'
import type { RepeatMode } from './queue.ts'
import { sleepChoices, type SleepMinutes } from './sleep-timer.ts'

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(total / 60)
  const remain = total % 60
  return `${minutes}:${remain.toString().padStart(2, '0')}`
}

function nextSongTitle(
  trackIds: string[],
  index: number,
  repeat: RepeatMode,
  titleFor: (trackId: string) => string,
) {
  const nextIndex =
    index + 1 < trackIds.length ? index + 1 : repeat === 'one' ? index : repeat === 'all' ? 0 : -1
  if (nextIndex < 0) return ''
  return titleFor(trackIds[nextIndex] ?? '')
}

export function NowPlaying({
  presentation,
  closing = false,
  onClosed,
}: {
  presentation: 'sheet' | 'column'
  closing?: boolean
  onClosed?: () => void
}) {
  const music = useMusic()
  const [menuOpen, setMenuOpen] = useState(false)
  const [volumeOpen, setVolumeOpen] = useState(false)
  const [sleepOpen, setSleepOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const volumeSliderRef = useRef<HTMLInputElement>(null)
  const session = music.session

  useEffect(() => {
    if (!menuOpen) return
    if (volumeOpen) volumeSliderRef.current?.focus()
    function closeMenu() {
      setMenuOpen(false)
      setVolumeOpen(false)
      setSleepOpen(false)
    }
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) closeMenu()
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen, volumeOpen])

  if (!session || session.trackIds.length === 0) return null

  const playlist = music.library.playlists.find((item) => item.id === session.playlistId)
  const trackId = session.trackIds[session.index]
  const track = playlist?.tracks.find((item) => item.id === trackId)
  const remaining = Math.max(0, music.duration - music.currentTime)
  const nextTitle = nextSongTitle(session.trackIds, session.index, music.repeat, (id) => {
    return playlist?.tracks.find((item) => item.id === id)?.title ?? ''
  })
  const upNext = `Up Next: ${nextTitle}`

  function closeSheet() {
    music.closeNowPlaying()
    document.getElementById('mini-player-open')?.focus()
  }

  function onAnimationEnd(event: AnimationEvent<HTMLElement>) {
    if (event.target !== event.currentTarget || !closing) return
    onClosed?.()
  }

  function closeMenu() {
    setMenuOpen(false)
    setVolumeOpen(false)
    setSleepOpen(false)
  }

  function chooseSleep(minutes: SleepMinutes) {
    music.setSleepTimer(music.sleepMinutes === minutes ? null : minutes)
    setSleepOpen(false)
  }

  function clearSleep() {
    music.setSleepTimer(null)
    setSleepOpen(false)
  }

  const sheetClass = closing ? 'now-playing now-playing-sheet is-closing' : 'now-playing now-playing-sheet'
  const sleepOn = music.sleepMinutes != null

  return (
    <section
      className={presentation === 'sheet' ? sheetClass : 'now-playing now-playing-column'}
      aria-label="Now playing"
      onAnimationEnd={presentation === 'sheet' ? onAnimationEnd : undefined}
    >
      <div className="now-playing-bar">
        {presentation === 'sheet' ? (
          <button type="button" className="now-playing-close icon-button" aria-label="Close" onClick={closeSheet}>
            <ChevronDown className="player-icon" />
          </button>
        ) : null}
        <div className="now-playing-menu" ref={menuRef}>
          <button
            type="button"
            className={menuOpen || sleepOn ? 'icon-button is-on' : 'icon-button'}
            aria-label="Now playing options"
            aria-expanded={menuOpen}
            aria-controls="now-playing-options"
            onClick={() => {
              if (menuOpen) closeMenu()
              else setMenuOpen(true)
            }}
          >
            <EllipsisVertical className="player-icon" aria-hidden="true" />
          </button>
          {menuOpen ? (
            <div id="now-playing-options" className="now-playing-menu-list" role="menu">
              <button
                type="button"
                role="menuitem"
                className={sleepOpen || sleepOn ? 'now-playing-option is-on' : 'now-playing-option'}
                aria-expanded={sleepOpen}
                onClick={() => {
                  setVolumeOpen(false)
                  setSleepOpen((open) => !open)
                }}
              >
                <Moon className="player-icon" aria-hidden="true" />
                Timer
              </button>
              {sleepOpen ? (
                <div className="now-playing-option-panel" role="group" aria-label="Sleep timer minutes">
                  {sleepChoices.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      aria-pressed={music.sleepMinutes === minutes}
                      onClick={() => chooseSleep(minutes)}
                    >
                      {minutes} minutes
                    </button>
                  ))}
                  {music.sleepMinutes != null ? (
                    <button type="button" className="sleep-popover-remove" onClick={clearSleep}>
                      Remove timer
                    </button>
                  ) : null}
                </div>
              ) : null}
              <button
                type="button"
                role="menuitem"
                className={volumeOpen ? 'now-playing-option is-on' : 'now-playing-option'}
                aria-expanded={volumeOpen}
                aria-controls={volumeOpen ? 'volume-slider' : undefined}
                onClick={() => {
                  setSleepOpen(false)
                  setVolumeOpen((open) => !open)
                }}
              >
                {music.muted ? (
                  <VolumeX className="player-icon" aria-hidden="true" />
                ) : (
                  <Volume2 className="player-icon" aria-hidden="true" />
                )}
                Volume
              </button>
              {volumeOpen ? (
                <div className="now-playing-option-panel">
                  <input
                    id="volume-slider"
                    ref={volumeSliderRef}
                    type="range"
                    aria-label="Volume level"
                    min={0}
                    max={100}
                    step={1}
                    value={music.volume}
                    onChange={(event) => music.setVolume(Number(event.target.value))}
                  />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <SongCover videoId={track?.videoId ?? ''} title={track?.title ?? ''} className="cover-tile cover-tile-lg" />
      <p className="now-playing-title">{track?.title ?? ''}</p>
      <p className="now-playing-playlist">{playlist?.name ?? ''}</p>
      <div className="now-playing-seek">
        <span>{formatTime(music.currentTime)}</span>
        <input
          type="range"
          aria-label="Seek"
          min={0}
          max={music.duration || 0}
          step={0.1}
          value={Math.min(music.currentTime, music.duration || 0)}
          onChange={(event) => music.seek(Number(event.target.value))}
        />
        <span>{formatTime(remaining)}</span>
      </div>
      <div className="transport">
        <div className="transport-main">
          <button
            type="button"
            className={music.shuffle ? 'icon-button is-on' : 'icon-button'}
            aria-label={music.shuffle ? 'Shuffle on' : 'Shuffle off'}
            aria-pressed={music.shuffle}
            onClick={music.toggleShuffle}
          >
            <Shuffle className="player-icon" />
          </button>
          <button type="button" className="icon-button" aria-label="Previous" onClick={music.goPrevious}>
            <SkipBack className="player-icon" />
          </button>
          <button
            type="button"
            className="icon-button transport-play"
            aria-label={session.paused ? 'Play' : 'Pause'}
            onClick={music.togglePlay}
          >
            {session.paused ? <Play className="player-icon player-icon-lg" /> : <Pause className="player-icon player-icon-lg" />}
          </button>
          <button type="button" className="icon-button" aria-label="Next" onClick={music.goNext} disabled={!nextTitle}>
            <SkipForward className="player-icon" />
          </button>
          <button
            type="button"
            className={music.repeat === 'off' ? 'icon-button' : 'icon-button is-on'}
            aria-label={`Repeat ${music.repeat}`}
            aria-pressed={music.repeat !== 'off'}
            onClick={music.cycleRepeatMode}
          >
            {music.repeat === 'one' ? <Repeat1 className="player-icon" /> : <Repeat className="player-icon" />}
          </button>
        </div>
      </div>
      {nextTitle ? (
        <p className="up-next">
          <span className="visually-hidden">{upNext}</span>
          <span className="up-next-ticker" aria-hidden="true">
            <span className="up-next-track">{upNext}</span>
          </span>
        </p>
      ) : null}
    </section>
  )
}
