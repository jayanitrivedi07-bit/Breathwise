/**
 * ProgressPage — Learning Progression & Achievements
 * Source of truth: stitch_breathewise_gamified_learning_platform/progress_achievements/code.html
 *
 * Integrated with real backend user profile and dynamic curriculum stats.
 */

import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchUserProfile, fetchWorlds, fetchAchievements } from '@/services/api'

const rarityColor: Record<string, string> = {
  common: 'bg-surface-container text-on-surface-variant',
  rare: 'bg-canopy-leaf/15 text-canopy-leaf',
  epic: 'bg-primary-fixed/40 text-primary',
  legendary: 'bg-canopy-amber/25 text-primary',
}

export default function ProgressPage() {
  const navigate = useNavigate()

  const { data: user, isLoading: userLoading, isError: userError } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
  })

  const { data: worlds = [] } = useQuery({
    queryKey: ['worlds'],
    queryFn: fetchWorlds,
  })

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: fetchAchievements,
  })

  if (userLoading) {
    return <div className="p-8 text-on-surface-variant">Loading atmospheric progress...</div>
  }

  if (userError || !user) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-red-800 max-w-xl">
        Unable to load progress from the backend. Please ensure you are signed in and the API is running.
      </div>
    )
  }

  const totalNodes = worlds.reduce((s, w) => s + w.totalNodes, 0)
  const clearedNodes = worlds.reduce((s, w) => s + w.clearedNodes, 0)
  const masteryPct = totalNodes > 0 ? Math.round((clearedNodes / totalNodes) * 100) : 0

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
              Atmospheric Progress & Mastery
            </h1>
            <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold">
              Level {user.level}
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant mt-1">
            Track your verified curriculum milestones, streak consistency, and atmospheric knowledge achievements.
          </p>
        </div>

        <button
          onClick={() => navigate('/explore')}
          className="flex items-center gap-2 px-6 py-3 bg-canopy-deep text-white rounded-xl font-bold text-label-lg shadow-xs hover:bg-canopy-deep/90 transition-all self-start lg:self-auto"
        >
          <span className="material-symbols-outlined icon-filled">play_arrow</span>
          <span>Explore Curriculum</span>
        </button>
      </div>

      {/* Curriculum Mastery Card */}
      <div className="p-space-lg bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-label-lg text-on-surface font-bold">Curriculum Mastery</span>
          <span className="text-label-sm text-canopy-moss font-bold bg-secondary-container px-3 py-1 rounded-full">
            {masteryPct}% Complete
          </span>
        </div>

        <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden flex">
          <div
            className="h-full bg-canopy-leaf transition-all duration-700"
            style={{ width: `${masteryPct}%` }}
            title={`${clearedNodes} of ${totalNodes} nodes cleared`}
          />
        </div>

        <div className="flex items-center justify-between text-body-sm text-on-surface-variant mt-1">
          <span>
            {clearedNodes} / {totalNodes} learning nodes cleared
          </span>
          <span className="font-bold text-canopy-moss">
            {user.xp.toLocaleString()} XP • {user.streakDays}-Day Streak
          </span>
        </div>
      </div>

      {/* Achievements Grid */}
      <div>
        <h2 className="text-headline-md font-bold text-on-surface mb-4">
          Atmospheric Badges & Honors
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-space-md rounded-2xl border flex items-center gap-4 shadow-xs transition-all ${
                ach.earnedAt
                  ? 'bg-surface-container-lowest border-surface-container hover:border-canopy-amber/40'
                  : 'bg-surface-container-low border-surface-container opacity-60'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  rarityColor[ach.rarity]
                }`}
              >
                <span className="material-symbols-outlined text-2xl icon-filled">{ach.icon}</span>
              </div>
              <div className="min-w-0">
                <p className="text-label-lg text-on-surface font-bold truncate">{ach.title}</p>
                <p className="text-body-sm text-on-surface-variant line-clamp-2">
                  {ach.description}
                </p>
                {ach.earnedAt && (
                  <p className="text-label-sm text-canopy-moss font-bold mt-1">
                    Earned {new Date(ach.earnedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
