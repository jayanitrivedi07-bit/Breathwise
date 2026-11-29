/**
 * QuestsPage — Daily Eco Missions & Atmospheric Quests
 * Source of truth: stitch_breathewise_gamified_learning_platform/quests_eco_missions_warm_canopy/code.html
 *
 * Integrated with real backend server-validated missions, progress tracking,
 * and anti-cheat claim validation.
 */

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchQuests, claimMissionReward } from '@/services/api'
import type { Quest } from '@/types'

export default function QuestsPage() {
  const queryClient = useQueryClient()
  const [claimNotification, setClaimNotification] = useState<string | null>(null)

  const { data: quests = [] as Quest[], isLoading } = useQuery({
    queryKey: ['quests'],
    queryFn: fetchQuests,
    refetchInterval: 1000 * 30, // 30s auto sync
  })

  const claimMutation = useMutation<
    { success: boolean; xp_awarded: number; coins_awarded?: number; message?: string },
    Error,
    'check_air' | 'learn' | 'habit'
  >({
    mutationFn: (category) => claimMissionReward(category),
    onSuccess: (data) => {
      if (data.success) {
        setClaimNotification(`Successfully claimed +${data.xp_awarded} XP and +${data.coins_awarded} 🪙!`)
      } else {
        setClaimNotification(data.message || 'Mission already claimed.')
      }
      queryClient.invalidateQueries({ queryKey: ['quests'] })
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      setTimeout(() => setClaimNotification(null), 4000)
    },
  })

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
            Daily Eco Missions & Quests
          </h1>
          <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold">
            Server Validated
          </span>
        </div>
        <p className="text-body-md text-on-surface-variant mt-1">
          Complete verified daily missions to protect respiratory health and earn clean-air rewards.
        </p>
      </div>

      {/* Claim Notification Toast */}
      {claimNotification && (
        <div className="bg-primary-container text-on-primary-fixed p-4 rounded-2xl flex items-center gap-3 shadow-md border border-canopy-amber/40 animate-fade-in">
          <span className="material-symbols-outlined text-2xl icon-filled text-canopy-amber">
            verified
          </span>
          <span className="text-label-md font-bold">{claimNotification}</span>
        </div>
      )}

      {/* Daily Quests List */}
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="p-8 text-center bg-surface-container-lowest rounded-2xl animate-pulse">
            <p className="text-body-md text-on-surface-variant">Syncing daily missions from server…</p>
          </div>
        ) : (
          quests.map((quest: Quest) => {
            const isCompleted = quest.status === 'completed'
            const isClaimed = quest.status === 'claimed'
            const categoryKey = quest.id.replace('mission-', '') as 'check_air' | 'learn' | 'habit'

            return (
              <div
                key={quest.id}
                className="p-space-md bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-canopy-amber/40"
              >
                <div className="flex items-start sm:items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-secondary-container text-canopy-deep flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-2xl icon-filled">
                      {quest.icon}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-headline-sm font-bold text-on-surface">{quest.title}</h3>
                      <span className="bg-surface-container text-canopy-moss text-label-sm px-2.5 py-0.5 rounded-full font-bold">
                        Daily
                      </span>
                    </div>
                    <p className="text-body-sm text-on-surface-variant mt-0.5">
                      {quest.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-2.5 w-full max-w-md h-2 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className="h-full bg-canopy-leaf rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, quest.progress))}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 text-label-sm text-on-surface-variant font-medium">
                      <span>
                        {quest.current} / {quest.total} Completed
                      </span>
                      <span>•</span>
                      <span className="text-canopy-moss font-bold">+{quest.xpReward} XP</span>
                      <span>•</span>
                      <span className="text-canopy-leaf font-bold">+{quest.coinReward} 🪙</span>
                    </div>
                  </div>
                </div>

                {/* Claim / Action Button */}
                <div className="shrink-0 flex items-center gap-2 self-end sm:self-auto">
                  {isClaimed ? (
                    <span className="flex items-center gap-1 bg-surface-container text-outline px-4 py-2 rounded-xl text-label-md font-bold">
                      <span className="material-symbols-outlined text-base">check</span>
                      <span>Claimed</span>
                    </span>
                  ) : isCompleted ? (
                    <button
                      onClick={() => claimMutation.mutate(categoryKey)}
                      disabled={claimMutation.isPending}
                      className="bg-canopy-deep hover:bg-canopy-deep/90 text-white px-5 py-2 rounded-xl text-label-md font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-base icon-filled">
                        redeem
                      </span>
                      <span>Claim Reward</span>
                    </button>
                  ) : (
                    <span className="bg-surface-container-low text-on-surface-variant border border-surface-container px-3.5 py-1.5 rounded-xl text-label-sm font-medium">
                      In Progress
                    </span>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
