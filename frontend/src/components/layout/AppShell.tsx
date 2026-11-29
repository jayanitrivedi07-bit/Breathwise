import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { getAuthToken } from '@/services/api'

/**
 * AppShell — Core authenticated/guest dashboard shell layout.
 * Redirects to /login when no session token is present or on 401 unauthorized.
 */
export default function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/login', { replace: true })
    }
    const onUnauthorized = () => {
      navigate('/login', { replace: true })
    }
    window.addEventListener('bw:unauthorized', onUnauthorized)
    return () => window.removeEventListener('bw:unauthorized', onUnauthorized)
  }, [navigate])

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans">
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <Header
        onMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
      />

      <main className="lg:pl-64 pt-16 min-h-screen bg-surface w-full flex-1">
        <div className="w-full px-4 sm:px-gutter py-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
