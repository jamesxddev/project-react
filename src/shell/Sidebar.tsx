import { useState } from 'react'
import {
  Calculator,
  ChevronDown,
  CircleDot,
  Clock,
  Clapperboard,
  FlaskConical,
  Folder,
  HeartPulse,
  House,
  KeyRound,
  LogIn,
  Music,
  Pencil,
  Timer,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { account, product } from '../content/placeholders.ts'
import { isApiTestRoute, apiTestPath } from '../api-test/paths.ts'
import { isAuthRoute, loginPath } from '../auth/paths.ts'
import { drawingPath, isDrawingRoute } from '../drawing/paths.ts'
import { isMusicRoute, musicPath } from '../music/paths.ts'
import { pickleballPath } from '../pickleball/paths.ts'
import { isWorldClockRoute, worldClockPath } from '../world-clock/paths.ts'
import { ProfileAvatar } from './ProfileAvatar.tsx'

export const proteinCalculatorPath = '/health/protein-calculator'
export const workTimerPath = '/health/work-timer'

function isHealthRoute(pathname: string) {
  return pathname === proteinCalculatorPath || pathname === workTimerPath
}

function isEntertainmentRoute(pathname: string) {
  return isMusicRoute(pathname) || pathname === pickleballPath
}

export function Sidebar({
  hidden,
  initialEntertainmentOpen = false,
}: {
  hidden: boolean
  initialEntertainmentOpen?: boolean
}) {
  const { pathname } = useLocation()
  const healthForced = isHealthRoute(pathname)
  const musicForced = isEntertainmentRoute(pathname)
  const projectsForced = isDrawingRoute(pathname) || isWorldClockRoute(pathname) || isApiTestRoute(pathname)
  const authForced = isAuthRoute(pathname)
  const [healthOpen, setHealthOpen] = useState(false)
  const [musicOpen, setMusicOpen] = useState(initialEntertainmentOpen)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [trackedPath, setTrackedPath] = useState(pathname)

  if (trackedPath !== pathname) {
    setTrackedPath(pathname)
    if (isHealthRoute(trackedPath)) setHealthOpen(false)
    if (isEntertainmentRoute(trackedPath)) setMusicOpen(false)
    if (isDrawingRoute(trackedPath) || isWorldClockRoute(trackedPath) || isApiTestRoute(trackedPath)) setProjectsOpen(false)
    if (isAuthRoute(trackedPath)) setAuthOpen(false)
  }

  const healthExpanded = healthForced || healthOpen
  const musicExpanded = musicForced || musicOpen
  const projectsExpanded = projectsForced || projectsOpen
  const authExpanded = authForced || authOpen

  function toggleHealth() {
    if (healthForced) return
    setHealthOpen((open) => !open)
  }

  function toggleEntertainment() {
    if (musicForced) return
    setMusicOpen((open) => !open)
  }

  function toggleProjects() {
    setProjectsOpen((open) => !open)
  }

  function toggleAuth() {
    if (authForced) return
    setAuthOpen((open) => !open)
  }

  return (
    <aside className="sidebar" id="app-sidebar" inert={hidden ? true : undefined}>
      <div className="brand">
        <span className="monogram" aria-hidden="true">
          {product.monogram}
        </span>
        <span className="product-name">{product.name}</span>
      </div>
      <nav className="nav" aria-label="Primary">
        <ul className="nav-list">
          <li>
            <NavLink to="/" end className="nav-link">
              <House className="nav-icon" aria-hidden="true" />
              <span>Home</span>
            </NavLink>
          </li>
          <li>
            <button
              type="button"
              className="nav-link nav-group"
              aria-expanded={healthExpanded}
              onClick={toggleHealth}
            >
              <HeartPulse className="nav-icon" aria-hidden="true" />
              <span>Health</span>
              <ChevronDown className="nav-chevron" aria-hidden="true" />
            </button>
            {healthExpanded ? (
              <ul className="nav-children">
                <li>
                  <NavLink to={proteinCalculatorPath} className="nav-link nav-child">
                    <Calculator className="nav-icon" aria-hidden="true" />
                    <span>Protein Calculator</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to={workTimerPath} className="nav-link nav-child">
                    <Timer className="nav-icon" aria-hidden="true" />
                    <span>Work Timer</span>
                  </NavLink>
                </li>
              </ul>
            ) : null}
          </li>
          <li>
            <button
              type="button"
              className="nav-link nav-group"
              aria-expanded={musicExpanded}
              onClick={toggleEntertainment}
            >
              <Clapperboard className="nav-icon" aria-hidden="true" />
              <span>Entertainment</span>
              <ChevronDown className="nav-chevron" aria-hidden="true" />
            </button>
            {musicExpanded ? (
              <ul className="nav-children">
                <li>
                  <NavLink to={musicPath} className="nav-link nav-child">
                    <Music className="nav-icon" aria-hidden="true" />
                    <span>Music</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to={pickleballPath} className="nav-link nav-child">
                    <CircleDot className="nav-icon" aria-hidden="true" />
                    <span>Pickleball</span>
                  </NavLink>
                </li>
              </ul>
            ) : null}
          </li>
          <li>
            <button
              type="button"
              className="nav-link nav-group"
              aria-expanded={projectsExpanded}
              onClick={toggleProjects}
            >
              <Folder className="nav-icon" aria-hidden="true" />
              <span>Projects</span>
              <ChevronDown className="nav-chevron" aria-hidden="true" />
            </button>
            {projectsExpanded ? (
              <ul className="nav-children">
                <li>
                  <NavLink to={drawingPath} className="nav-link nav-child">
                    <Pencil className="nav-icon" aria-hidden="true" />
                    <span>Drawing</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to={worldClockPath} className="nav-link nav-child">
                    <Clock className="nav-icon" aria-hidden="true" />
                    <span>World Clock</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to={apiTestPath} className="nav-link nav-child">
                    <FlaskConical className="nav-icon" aria-hidden="true" />
                    <span>API Test</span>
                  </NavLink>
                </li>
              </ul>
            ) : null}
          </li>
          <li>
            <button
              type="button"
              className="nav-link nav-group"
              aria-expanded={authExpanded}
              onClick={toggleAuth}
            >
              <KeyRound className="nav-icon" aria-hidden="true" />
              <span>Auth</span>
              <ChevronDown className="nav-chevron" aria-hidden="true" />
            </button>
            {authExpanded ? (
              <ul className="nav-children">
                <li>
                  <NavLink to={loginPath} className="nav-link nav-child">
                    <LogIn className="nav-icon" aria-hidden="true" />
                    <span>Login</span>
                  </NavLink>
                </li>
              </ul>
            ) : null}
          </li>
        </ul>
      </nav>
      <div className="account-row">
        <ProfileAvatar imageUrl={account.imageUrl} name={account.name} />
        <span className="account-name">{account.name}</span>
      </div>
    </aside>
  )
}
