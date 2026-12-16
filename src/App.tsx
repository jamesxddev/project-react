import { Navigate, Route, Routes } from 'react-router'
import { MusicStage } from './music/MusicStage.tsx'
import { musicPath } from './music/paths.ts'
import { pickleballPath } from './pickleball/paths.ts'
import { AccountPage } from './pages/AccountPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { ApiTestPage } from './pages/ApiTestPage.tsx'
import { DrawingPage } from './pages/DrawingPage.tsx'
import { WorldClockPage } from './pages/WorldClockPage.tsx'
import { EmptyDestinationPage } from './pages/EmptyDestinationPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { MusicPage } from './pages/MusicPage.tsx'
import { PickleballPage } from './pages/PickleballPage.tsx'
import { MusicSearchPage } from './pages/MusicSearchPage.tsx'
import { ProteinCalculatorPage } from './pages/ProteinCalculatorPage.tsx'
import { WorkTimerPage } from './pages/WorkTimerPage.tsx'
import { AppShell } from './shell/AppShell.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<EmptyDestinationPage />} />
        <Route path="projects/drawing" element={<DrawingPage />} />
        <Route path="projects/world-clock" element={<WorldClockPage />} />
        <Route path="projects/api-test" element={<ApiTestPage />} />
        <Route path="auth/login" element={<LoginPage />} />
        <Route path="settings" element={<EmptyDestinationPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="health/protein-calculator" element={<ProteinCalculatorPage />} />
        <Route path="health/work-timer" element={<WorkTimerPage />} />
        <Route path={musicPath.slice(1)} element={<MusicStage />}>
          <Route index element={<MusicPage />} />
          <Route path="search" element={<MusicSearchPage />} />
          <Route path=":playlistId" element={<MusicPage />} />
        </Route>
        <Route path={pickleballPath.slice(1)} element={<PickleballPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
