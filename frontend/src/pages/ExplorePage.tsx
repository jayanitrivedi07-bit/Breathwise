/**
 * ExplorePage — Atmospheric Learning Universe & Roadmap
 * Source of truth: stitch_breathewise_gamified_learning_platform/explore_learning_roadmap/code.html
 *
 * Integrated with real backend curriculum, world progression, and node selection.
 */

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchWorlds, fetchLessons } from '@/services/api'
import type { LearningWorld, Lesson } from '@/types'

export default function ExplorePage() {
  const navigate = useNavigate()
  const [selectedWorldId, setSelectedWorldId] = useState<string>('world-1')

  const { data: worlds = [], isLoading: worldsLoading } = useQuery({
    queryKey: ['worlds'],
    queryFn: fetchWorlds,
  })

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ['lessons', selectedWorldId],
    queryFn: () => fetchLessons(selectedWorldId),
  })

  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0]

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
            Atmospheric Learning Universe
          </h1>
          <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold">
            Curriculum
          </span>
        </div>
        <p className="text-body-md text-on-surface-variant mt-1">
          Traverse atmospheric realms, unlock clean-air superpowers, and build evidence-based climate resilience.
        </p>
      </div>

      {/* World Realm Selector Carousel */}
      {worldsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 bg-surface-container-lowest rounded-2xl animate-pulse border border-surface-container"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {worlds.map((world: LearningWorld) => {
            const isSelected = world.id === selectedWorldId
            const isLocked = world.status === 'locked'
            const isMastered = world.status === 'mastered'

            return (
              <div
                key={world.id}
                onClick={() => !isLocked && setSelectedWorldId(world.id)}
                className={`relative flex flex-col justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-surface-container-low border-2 border-canopy-amber shadow-md -translate-y-0.5'
                    : isLocked
                    ? 'bg-surface-container/60 border-surface-container-high/60 opacity-60 cursor-not-allowed'
                    : 'bg-surface-container-lowest border-surface-container hover:border-canopy-leaf/40 hover:bg-surface-container-low shadow-xs hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-xs ${world.colorClass}`}
                  >
                    <span className="material-symbols-outlined text-xl icon-filled">
                      {world.icon}
                    </span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-label-sm font-bold flex items-center gap-1 ${
                      isMastered
                        ? 'bg-canopy-leaf/15 text-canopy-leaf'
                        : isSelected
                        ? 'bg-primary-container text-on-primary-container'
                        : isLocked
                        ? 'bg-surface-container-high text-outline'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {isMastered ? (
                      <>
                        <span className="material-symbols-outlined text-xs">task_alt</span>
                        <span>Mastered</span>
                      </>
                    ) : isLocked ? (
                      <>
                        <span className="material-symbols-outlined text-xs">lock</span>
                        <span>Locked</span>
                      </>
                    ) : (
                      <span>Active</span>
                    )}
                  </span>
                </div>

                <div className="mt-3">
                  <span className="text-label-sm uppercase tracking-wider text-canopy-moss font-bold block">
                    Realm 0{world.number}
                  </span>
                  <h3 className="text-headline-sm font-bold text-on-surface leading-tight mt-0.5">
                    {world.title}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant line-clamp-2 mt-1">
                    {world.theme}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-surface-container flex items-center justify-between">
                  <span className="text-label-sm text-on-surface-variant font-medium">
                    {world.clearedNodes} / {world.totalNodes} Nodes
                  </span>
                  <span
                    className={`material-symbols-outlined text-sm ${
                      isSelected ? 'text-canopy-amber' : 'text-outline'
                    }`}
                  >
                    {isLocked ? 'lock' : 'arrow_forward'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Main Roadmap & Nodes View */}
      {activeWorld && (
        <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col gap-6">
          {/* Active World Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-surface-container">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xs ${activeWorld.colorClass}`}
              >
                <span className="material-symbols-outlined text-2xl icon-filled">
                  {activeWorld.icon}
                </span>
              </div>
              <div>
                <span className="text-label-sm uppercase tracking-wider text-canopy-leaf font-bold">
                  Realm 0{activeWorld.number} • {activeWorld.theme}
                </span>
                <h2 className="text-headline-lg font-bold text-on-surface">
                  {activeWorld.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md font-bold">
              <span className="material-symbols-outlined text-base">task_alt</span>
              <span>
                {activeWorld.clearedNodes} / {activeWorld.totalNodes} Cleared
              </span>
            </div>
          </div>

          {/* Lessons Node Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessonsLoading ? (
              <p className="text-body-md text-on-surface-variant">Loading learning nodes…</p>
            ) : lessons.length > 0 ? (
              lessons.map((lesson: Lesson) => {
                const isCompleted = lesson.status === 'completed'
                const isAvailable = lesson.status === 'available' || lesson.status === 'in-progress'

                return (
                  <div
                    key={lesson.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCompleted
                        ? 'bg-surface-container-lowest border-canopy-leaf/30 shadow-xs'
                        : isAvailable
                        ? 'bg-surface-container-low border-canopy-amber/40 shadow-xs hover:shadow-md'
                        : 'bg-surface-container/60 border-surface-container opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-label-sm text-canopy-moss font-bold uppercase tracking-wider">
                          Node {lesson.number}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-label-sm font-bold ${
                            isCompleted
                              ? 'bg-canopy-leaf/15 text-canopy-leaf'
                              : isAvailable
                              ? 'bg-canopy-amber/20 text-on-primary-container'
                              : 'bg-surface-container-high text-outline'
                          }`}
                        >
                          {isCompleted ? 'Cleared' : isAvailable ? 'Available' : 'Locked'}
                        </span>
                      </div>

                      <h4 className="text-headline-sm font-bold text-on-surface">
                        {lesson.title}
                      </h4>
                      <p className="text-body-sm text-on-surface-variant mt-1 line-clamp-2">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                      <div className="flex items-center gap-2 text-label-sm text-on-surface-variant font-medium">
                        <span className="material-symbols-outlined text-sm text-canopy-amber icon-filled">
                          diamond
                        </span>
                        <span>+{lesson.xpReward} XP</span>
                        <span>•</span>
                        <span>{lesson.durationMinutes} min</span>
                      </div>

                      <button
                        onClick={() => navigate(`/lesson/${lesson.id}`)}
                        className={`px-4 py-1.5 rounded-xl text-label-md font-bold flex items-center gap-1 transition-all ${
                          isCompleted
                            ? 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                            : isAvailable
                            ? 'bg-canopy-deep text-white hover:bg-canopy-deep/90 shadow-xs'
                            : 'bg-surface-container text-outline cursor-not-allowed'
                        }`}
                      >
                        <span>{isCompleted ? 'Review' : 'Start'}</span>
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-body-md text-on-surface-variant">No lessons found for this realm.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
