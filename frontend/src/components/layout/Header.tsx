import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchUserProfile, fetchAQI } from '@/services/api'

export interface HeaderProps {
  onMenuToggle?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { data: user } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
    staleTime: 1000 * 60,
  })

  // AQI pill uses user's saved location, falls back to Seattle
  const userCity = user?.location || 'Seattle'
  const { data: aqi } = useQuery({
    queryKey: ['aqi', userCity],
    queryFn: () => fetchAQI(userCity),
    staleTime: 1000 * 60 * 5,
  })

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/90 backdrop-blur-xl z-30 border-b border-surface-container-high/60 shadow-[0_1px_8px_rgba(24,29,16,0.03)] transition-all">
      <div className="h-full w-full px-4 md:px-gutter flex items-center justify-between gap-space-md">
        {/* Left Side: Mobile Menu Button & Live AQI Pill */}
        <div className="flex items-center gap-2.5">
          {/* Mobile hamburger menu toggle */}
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-xl text-on-surface hover:bg-surface-container transition-colors"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-2xl leading-none">menu</span>
          </button>

          {/* Live AQI Telemetry Pill */}
          <div
            className="flex items-center gap-space-sm bg-surface-container-lowest border border-surface-container px-3 py-1.5 rounded-full shadow-xs"
            aria-label={aqi ? `Live AQI: ${aqi.value} ${aqi.category} in ${aqi.location}` : 'Loading live AQI'}
          >
            <span className="relative flex h-3 w-3" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-canopy-leaf opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-canopy-leaf" />
            </span>
            <span className="font-label-md text-label-md text-on-surface font-semibold truncate max-w-[200px] sm:max-w-none">
              {aqi
                ? `AQI ${aqi.value} • ${aqi.category} (${aqi.location})`
                : 'Loading AQI…'}
            </span>
          </div>
        </div>

        {/* Right Side: Dynamic Gamification Badges & User Profile */}
        <div className="flex items-center gap-2 sm:gap-space-md">
          {/* Stats Bar */}
          <div className="hidden sm:flex items-center gap-2">
            {/* Streak Counter */}
            <div
              className="flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss"
              aria-label={user ? `${user.streakDays} day streak` : 'Streak'}
            >
              <span className="material-symbols-outlined text-canopy-amber text-base icon-filled" aria-hidden="true">
                local_fire_department
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user?.streakDays ?? '—'}
              </span>
            </div>

            {/* Total XP */}
            <div
              className="flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss"
              aria-label={user ? `${user.xp} XP` : 'XP'}
            >
              <span className="material-symbols-outlined text-canopy-amber text-base icon-filled" aria-hidden="true">
                diamond
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user != null ? user.xp.toLocaleString() : '—'} XP
              </span>
            </div>

            {/* Eco Coins */}
            <div className="hidden md:flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss">
              <span className="material-symbols-outlined text-canopy-leaf text-base icon-filled" aria-hidden="true">
                toll
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user?.coins ?? '—'} 🪙
              </span>
            </div>
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center gap-2 bg-surface-container-lowest border border-surface-container pl-1 pr-3 py-1 rounded-full shadow-xs">
            {user ? (
              <>
                <img
                  src={user.avatarUrl}
                  alt={`${user.name}'s avatar`}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-canopy-amber/30"
                />
                <span className="font-label-md text-label-md text-on-surface font-bold truncate max-w-[110px] sm:max-w-none">
                  {user.name} • Lvl {user.level}
                </span>
              </>
            ) : (
              <span className="font-label-md text-label-md text-on-surface-variant font-medium px-2">
                Loading…
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
