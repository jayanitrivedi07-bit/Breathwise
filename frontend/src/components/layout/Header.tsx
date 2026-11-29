import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchUserProfile, fetchAQI } from '@/services/api'
import { mockUser, mockAQI } from '@/data/mockData'

export interface HeaderProps {
  onMenuToggle?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { data: user = mockUser } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
    staleTime: 1000 * 60,
  })

  const { data: aqi = mockAQI } = useQuery({
    queryKey: ['aqi', 'Seattle'],
    queryFn: () => fetchAQI('Seattle'),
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
          <div className="flex items-center gap-space-sm bg-surface-container-lowest border border-surface-container px-3 py-1.5 rounded-full shadow-xs">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-canopy-leaf opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-canopy-leaf" />
            </span>
            <span className="font-label-md text-label-md text-on-surface font-semibold truncate max-w-[200px] sm:max-w-none">
              AQI {aqi.value} • {aqi.category} ({aqi.location})
            </span>
          </div>
        </div>

        {/* Right Side: Dynamic Gamification Badges & User Profile */}
        <div className="flex items-center gap-2 sm:gap-space-md">
          {/* Stats Bar */}
          <div className="hidden sm:flex items-center gap-2">
            {/* Streak Counter */}
            <div className="flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss">
              <span className="material-symbols-outlined text-canopy-amber text-base icon-filled">
                local_fire_department
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user.streakDays}
              </span>
            </div>

            {/* Total XP */}
            <div className="flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss">
              <span className="material-symbols-outlined text-canopy-amber text-base icon-filled">
                diamond
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user.xp.toLocaleString()} XP
              </span>
            </div>

            {/* Eco Coins */}
            <div className="hidden md:flex items-center gap-1 bg-surface-container-lowest border border-surface-container px-3 py-1 rounded-full shadow-xs text-canopy-moss">
              <span className="material-symbols-outlined text-canopy-leaf text-base icon-filled">
                toll
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                {user.coins} 🪙
              </span>
            </div>
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center gap-2 bg-surface-container-lowest border border-surface-container pl-1 pr-3 py-1 rounded-full shadow-xs">
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-canopy-amber/30"
            />
            <span className="font-label-md text-label-md text-on-surface font-bold truncate max-w-[110px] sm:max-w-none">
              {user.name} • Lvl {user.level}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
