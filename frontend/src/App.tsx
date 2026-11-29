import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from '@components/layout/AppShell'
import LandingPage from '@pages/LandingPage'
import HomePage from '@pages/HomePage'
import ExplorePage from '@pages/ExplorePage'
import AirQualityPage from '@pages/AirQualityPage'
import AICompanionPage from '@pages/AICompanionPage'
import QuestsPage from '@pages/QuestsPage'
import ProgressPage from '@pages/ProgressPage'
import ProfilePage from '@pages/ProfilePage'
import LessonPage from '@pages/LessonPage'
import ShowcasePage from '@pages/ShowcasePage'
import AuthPage from '@pages/AuthPage'
import NotFoundPage from '@pages/NotFoundPage'

/**
 * App — Route configuration
 *
 * Layout structure:
 * - "/" — Landing page (no sidebar/header shell)
 * - "/home" and all dashboard routes — wrapped in AppShell (sidebar + header)
 * - "/lesson/:id" — full-screen lesson player (uses AppShell header only)
 */
export default function App() {
  return (
    <Routes>
      {/* Landing & Auth pages — standalone, no app chrome */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />

      {/* Dashboard pages — all share sidebar + header layout */}
      <Route element={<AppShell />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/air-quality" element={<AirQualityPage />} />
        <Route path="/ai-companion" element={<AICompanionPage />} />
        <Route path="/quests" element={<QuestsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/lesson/:id" element={<LessonPage />} />
        <Route path="/showcase" element={<ShowcasePage />} />
      </Route>

      {/* Catch-all redirects */}
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
