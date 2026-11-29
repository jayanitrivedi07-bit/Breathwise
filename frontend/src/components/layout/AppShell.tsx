import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

/**
 * AppShell — Milestone 3
 *
 * Implements the core dashboard shell layout from Google Stitch designs:
 * - Fixed 256px left navigation sidebar with responsive mobile drawer
 * - Fixed 64px top telemetry header with live AQI & gamified indicators
 * - Main viewport with appropriate gutter and top padding
 */
export default function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Top Header */}
      <Header
        onMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
      />

      {/* Main Content Area */}
      <main className="lg:pl-64 pt-16 min-h-screen bg-surface w-full flex-1">
        <div className="w-full px-4 sm:px-gutter py-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
