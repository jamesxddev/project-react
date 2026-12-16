import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import mainSource from '../main.tsx?raw'
import { apiTestPath } from '../api-test/paths.ts'
import { loginPath } from '../auth/paths.ts'
import { drawingPath } from '../drawing/paths.ts'
import { worldClockPath } from '../world-clock/paths.ts'
import { isMusicRoute } from '../music/paths.ts'
import { pickleballPath } from '../pickleball/paths.ts'
import { ThemeProvider } from '../theme/ThemeProvider.tsx'
import appSource from '../App.tsx?raw'
import shellSource from './AppShell.tsx?raw'
import { Header } from './Header.tsx'
import { Sidebar } from './Sidebar.tsx'
import sidebarSource from './Sidebar.tsx?raw'

function sidebar(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar hidden={false} />
    </MemoryRouter>,
  )
}

describe('Sidebar health menu', () => {
  it('lists Health under Home and keeps the child collapsed', () => {
    const html = sidebar('/')
    const home = html.indexOf('>Home<')
    const health = html.indexOf('>Health<')
    const entertainment = html.indexOf('>Entertainment<')
    const projects = html.indexOf('>Projects<')
    const auth = html.indexOf('>Auth<')

    expect(home).toBeGreaterThan(-1)
    expect(home).toBeLessThan(health)
    expect(health).toBeLessThan(entertainment)
    expect(entertainment).toBeLessThan(projects)
    expect(projects).toBeLessThan(auth)
    expect(html).not.toContain('>Settings<')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('Protein Calculator')
    expect(html).not.toContain('>Music<')
    expect(html).toContain('nav-icon')
    const entertainmentAt = html.indexOf('>Entertainment<')
    const entertainmentControl = html.slice(0, entertainmentAt)
    expect(entertainmentControl.lastIndexOf('<button')).toBeGreaterThan(entertainmentControl.lastIndexOf('<a '))
  })

  it('opens Protein Calculator as the selected child and titles the header', () => {
    const html = sidebar('/health/protein-calculator')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/health/protein-calculator']}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Protein Calculator')
    expect(html).toContain('href="/health/protein-calculator"')
    expect(html).toContain('aria-current="page"')
    expect(header).toContain('Protein Calculator')
  })

  it('lists Work Timer under Protein Calculator and titles the header', () => {
    const html = sidebar('/health/work-timer')
    const protein = html.indexOf('Protein Calculator')
    const work = html.indexOf('>Work Timer<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/health/work-timer']}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(protein).toBeGreaterThan(-1)
    expect(work).toBeGreaterThan(protein)
    expect(html).toContain('href="/health/work-timer"')
    expect(html).toContain('href="/health/protein-calculator"')
    expect(html).toContain('nav-child')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-current="page"')
    expect(header).toContain('Work Timer')
    expect(sidebarSource).toContain('workTimerPath')
    expect(sidebarSource).toContain('isHealthRoute(trackedPath)')
    expect(sidebarSource).toContain('setHealthOpen(false)')
  })

  it('offers hide and show for the sidebar', () => {
    const hidden = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter>
          <Header sidebarHidden onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )
    const shown = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(hidden).toContain('Show sidebar')
    expect(hidden).toContain('aria-expanded="false"')
    expect(shown).toContain('Hide sidebar')
    expect(shown).toContain('aria-expanded="true"')
  })

  it('keeps stroke icons, hover scale, and the narrow overlay', () => {
    const appCss = readFileSync(new URL('../index.css', import.meta.url), 'utf8')
    expect(appCss).toContain('stroke: currentColor')
    expect(appCss).toContain('transform: scale(1.08)')
    expect(appCss).toContain('width: 1.25rem')
    expect(appCss).toContain('gap: 0.75rem')
    expect(appCss).not.toMatch(/icon-rail|64px/)
    expect(shellSource).toContain('max-width: 48rem')
    expect(shellSource).toContain('hidden={sidebarHidden}')
    expect(shellSource).toContain('data-sidebar-collapsed')
    expect(mainSource).toContain('BrowserRouter')
    expect(mainSource).not.toContain('HashRouter')
  })

  it('adds Entertainment between Health and Projects and opens Music from that child', () => {
    const collapsed = sidebar('/')
    const expanded = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <Sidebar hidden={false} initialEntertainmentOpen />
      </MemoryRouter>,
    )
    const music = sidebar('/entertainment/music')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/entertainment/music']}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(collapsed).not.toContain('>Music<')
    expect(collapsed).toContain('aria-expanded="false"')
    expect(expanded).toContain('>Music<')
    expect(expanded).toContain('href="/entertainment/music"')
    expect(expanded).toContain('nav-child')
    expect(music).toContain('aria-expanded="true"')
    expect(music).toContain('aria-current="page"')
    expect(header).toContain('Music')
    expect(sidebarSource).toContain('setMusicOpen((open) => !open)')
    expect(sidebarSource).toContain('if (musicForced) return')
    expect(sidebarSource).not.toContain('HashRouter')
  })

  it('lists Pickleball under Music and does not treat it as the music screen', () => {
    const html = sidebar(pickleballPath)
    const music = html.indexOf('>Music<')
    const pickleball = html.indexOf('>Pickleball<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={[pickleballPath]}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )
    const musicPage = sidebar('/entertainment/music')

    expect(music).toBeGreaterThan(-1)
    expect(pickleball).toBeGreaterThan(music)
    expect(html).toContain('href="/entertainment/pickleball"')
    expect(html).toContain('href="/entertainment/music"')
    expect(html).toContain('nav-child')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-current="page"')
    expect(header).toContain('Pickleball')
    expect(header).not.toContain('>Music<')
    expect(musicPage).toContain('href="/entertainment/music"')
    expect(isMusicRoute(pickleballPath)).toBe(false)
    expect(sidebarSource).toContain('CircleDot')
    expect(sidebarSource).toContain('pickleballPath')
    expect(shellSource).toContain('isMusicRoute')
    expect(shellSource).toContain('scrollTo(0, 0)')
    expect(shellSource).not.toContain('pickleball')
  })

  it('opens Drawing under Projects and leaves /projects in place', () => {
    const home = sidebar('/')
    const drawing = sidebar(drawingPath)
    const entertainment = drawing.indexOf('>Entertainment<')
    const projects = drawing.indexOf('>Projects<')
    const auth = drawing.indexOf('>Auth<')
    const child = drawing.indexOf('>Drawing<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={[drawingPath]}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(entertainment).toBeLessThan(projects)
    expect(projects).toBeLessThan(auth)
    expect(drawing).not.toContain('>Settings<')
    const beforeProjects = drawing.slice(0, projects)
    expect(home).not.toContain('>Drawing<')
    expect(beforeProjects.lastIndexOf('<button')).toBeGreaterThan(beforeProjects.lastIndexOf('<a '))
    expect(drawing).not.toContain('href="/projects"')
    expect(child).toBeGreaterThan(projects)
    expect(drawing).toContain('href="/projects/drawing"')
    expect(drawing).toContain('nav-child')
    expect(drawing).toContain('aria-current="page"')
    expect(header).toContain('Drawing')
    expect(sidebarSource).toContain('Folder')
    expect(sidebarSource).toContain('Pencil')
    expect(sidebarSource).toContain('setProjectsOpen((open) => !open)')
    expect(sidebarSource).toContain('setProjectsOpen(false)')
    expect(appSource).toContain('path="projects" element={<EmptyDestinationPage />}')
    expect(appSource).toContain('path="projects/drawing" element={<DrawingPage />}')
  })

  it('opens World Clock under Projects after Drawing', () => {
    const home = sidebar('/')
    const page = sidebar(worldClockPath)
    const drawing = page.indexOf('>Drawing<')
    const clock = page.indexOf('>World Clock<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={[worldClockPath]}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(home).not.toContain('>World Clock<')
    expect(drawing).toBeGreaterThan(page.indexOf('>Projects<'))
    expect(clock).toBeGreaterThan(drawing)
    expect(page).toContain('href="/projects/world-clock"')
    expect(page).toContain('href="/projects/drawing"')
    expect(page).toContain('nav-child')
    expect(page).toContain('aria-expanded="true"')
    expect(page).toContain('aria-current="page"')
    expect(header).toContain('World Clock')
    expect(sidebarSource).toContain('Clock')
    expect(sidebarSource).toContain('isWorldClockRoute')
    expect(appSource).toContain('path="projects/world-clock" element={<WorldClockPage />}')
  })

  it('opens API Test under Projects after World Clock', () => {
    const home = sidebar('/')
    const page = sidebar(apiTestPath)
    const clock = page.indexOf('>World Clock<')
    const apiTest = page.indexOf('>API Test<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={[apiTestPath]}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(home).not.toContain('>API Test<')
    expect(clock).toBeGreaterThan(page.indexOf('>Projects<'))
    expect(apiTest).toBeGreaterThan(clock)
    expect(page).toContain('href="/projects/api-test"')
    expect(page).toContain('aria-current="page"')
    expect(header).toContain('API Test')
    expect(sidebarSource).toContain('FlaskConical')
    expect(sidebarSource).toContain('isApiTestRoute')
    expect(appSource).toContain('path="projects/api-test" element={<ApiTestPage />}')
  })

  it('opens Login under Auth after Projects', () => {
    const home = sidebar('/')
    const page = sidebar(loginPath)
    const projects = page.indexOf('>Projects<')
    const auth = page.indexOf('>Auth<')
    const login = page.indexOf('>Login<')
    const header = renderToStaticMarkup(
      <ThemeProvider>
        <MemoryRouter initialEntries={[loginPath]}>
          <Header sidebarHidden={false} onSidebarToggle={() => {}} />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(home).not.toContain('>Login<')
    expect(projects).toBeGreaterThan(page.indexOf('>Entertainment<'))
    expect(auth).toBeGreaterThan(projects)
    expect(login).toBeGreaterThan(auth)
    expect(page).not.toContain('>Settings<')
    expect(page).toContain('href="/auth/login"')
    expect(page).toContain('nav-child')
    expect(page).toContain('aria-expanded="true"')
    expect(page).toContain('aria-current="page"')
    expect(header).toContain('Login')
    expect(sidebarSource).toContain('KeyRound')
    expect(sidebarSource).toContain('LogIn')
    expect(sidebarSource).toContain('isAuthRoute')
    expect(sidebarSource).toContain('setAuthOpen(false)')
    expect(appSource).toContain('path="auth/login" element={<LoginPage />}')
  })
})
