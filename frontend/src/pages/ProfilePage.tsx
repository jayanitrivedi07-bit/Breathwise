/**
 * ProfilePage — User Profile & Environmental Settings
 * Source of truth: stitch_breathewise_gamified_learning_platform/profile_settings/code.html
 *
 * Integrated with real backend user profile endpoints.
 */

import { useQuery } from '@tanstack/react-query'
import { fetchUserProfile } from '@/services/api'
import { mockUser } from '@/data/mockData'

export default function ProfilePage() {
  const { data: user = mockUser } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
  })

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl max-w-3xl">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
            Profile & Environmental Preferences
          </h1>
          <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold">
            Live Account
          </span>
        </div>
        <p className="text-body-md text-on-surface-variant mt-1">
          Manage your verified credentials, notifications, and telemetry preferences.
        </p>
      </div>

      {/* Profile Card */}
      <div className="flex items-center gap-space-md p-space-lg bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xs">
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-20 h-20 rounded-full object-cover ring-4 ring-canopy-amber/30"
        />
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-headline-md font-bold text-on-surface truncate">{user.name}</h2>
            <span className="material-symbols-outlined text-canopy-leaf text-base icon-filled">
              verified
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant">@{user.username}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="bg-primary-container text-on-primary-fixed text-label-sm px-3 py-0.5 rounded-full font-bold">
              Level {user.level} • {user.levelTitle}
            </span>
            <span className="bg-surface-container text-canopy-moss text-label-sm px-3 py-0.5 rounded-full font-bold">
              {user.location}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Verified XP', value: user.xp.toLocaleString(), icon: 'diamond' },
          { label: 'Eco Coins', value: `${user.coins} 🪙`, icon: 'toll' },
          { label: 'Active Streak', value: `${user.streakDays} Days 🔥`, icon: 'local_fire_department' },
        ].map((s) => (
          <div
            key={s.label}
            className="p-4 bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xs text-center flex flex-col items-center justify-center"
          >
            <p className="text-label-sm text-on-surface-variant uppercase tracking-wider font-bold">
              {s.label}
            </p>
            <p className="text-headline-sm font-extrabold text-on-surface mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Environmental Preferences */}
      <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-lg shadow-xs flex flex-col gap-4">
        <h3 className="text-headline-sm font-bold text-on-surface">Telemetry Settings</h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
            <div>
              <p className="text-label-md font-bold text-on-surface">Open-Meteo High Precision Sync</p>
              <p className="text-body-sm text-on-surface-variant">
                Query 0.1° grid atmospheric telemetry automatically.
              </p>
            </div>
            <span className="text-canopy-leaf font-bold text-label-sm">Active</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
            <div>
              <p className="text-label-md font-bold text-on-surface">Aero AI Grounding</p>
              <p className="text-body-sm text-on-surface-variant">
                Send real-time PM2.5 and Ozone context with queries to prevent hallucinations.
              </p>
            </div>
            <span className="text-canopy-leaf font-bold text-label-sm">Enforced</span>
          </div>
        </div>
      </div>
    </div>
  )
}
