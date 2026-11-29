import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { navItems } from '@/data/mockData'
import { fetchUserProfile } from '@/services/api'

export interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const location = useLocation()

  // Real user data for Guardian Node Widget — no mock fallback
  const { data: user } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
    staleTime: 1000 * 60,
  })

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-surface-container-lowest z-50 flex flex-col justify-between p-space-md border-r border-surface-container-high/60 shadow-[0_1px_8px_rgba(24,29,16,0.03)] transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        aria-label="Main sidebar navigation"
      >
        <div className="flex flex-col gap-space-lg">
          {/* Logo & Close Button (on mobile) */}
          <div className="flex items-center justify-between px-space-xs pt-space-xs">
            <NavLink
              to="/home"
              onClick={onClose}
              className="flex items-center gap-space-sm group"
              aria-label="BreatheWise home"
            >
              <div className="w-9 h-9 rounded-xl bg-canopy-amber/20 border border-canopy-amber/40 flex items-center justify-center text-primary shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-2xl font-bold icon-filled" aria-hidden="true">spa</span>
              </div>
              <span className="font-headline-sm text-headline-sm text-canopy-moss tracking-tight font-extrabold">
                BreatheWise
              </span>
            </NavLink>

            {/* Close button for mobile */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">close</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-space-sm px-space-md py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'font-bold bg-surface-container text-canopy-moss border-l-4 border-canopy-amber shadow-xs'
                      : 'font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined transition-colors ${
                      isActive ? 'text-canopy-amber icon-filled' : 'text-canopy-leaf'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="flex-1 font-semibold">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className="bg-canopy-amber text-on-primary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold"
                      aria-label={`${item.badge} notifications`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}

            {/* Quick link to UI Component Showcase */}
            <NavLink
              to="/showcase"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-space-sm px-space-md py-2 rounded-xl text-xs font-semibold mt-2 transition-all ${
                  isActive
                    ? 'bg-surface-container text-primary font-bold'
                    : 'text-outline hover:text-on-surface hover:bg-surface-container-low'
                }`
              }
            >
              <span className="material-symbols-outlined text-sm text-canopy-moss" aria-hidden="true">palette</span>
              <span>Design System</span>
            </NavLink>
          </nav>
        </div>

        {/* Guardian Node Widget — real user data, never mock */}
        <div className="bg-surface-container-low border border-surface-container-high/70 rounded-2xl p-space-md shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-canopy-moss uppercase tracking-wider font-extrabold">
              Guardian Node
            </span>
            {user ? (
              <div className="flex items-center gap-1 bg-canopy-amber/20 text-on-primary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold">
                <span className="material-symbols-outlined text-xs text-canopy-amber icon-filled" aria-hidden="true">
                  local_fire_department
                </span>
                <span>{user.streakDays} {user.streakDays === 1 ? 'Day' : 'Days'}</span>
              </div>
            ) : (
              <div className="w-16 h-5 rounded-full bg-surface-container animate-pulse" />
            )}
          </div>
          {user ? (
            <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {user.levelTitle}
            </div>
          ) : (
            <div className="w-32 h-5 rounded bg-surface-container animate-pulse" />
          )}
          <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            Tip: Air purifier filters absorb 40% more pollutants if replaced bi-monthly.
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
