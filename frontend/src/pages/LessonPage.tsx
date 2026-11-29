/**
 * LessonPage — Interactive Atmospheric Lesson Player
 * Source of truth: stitch_breathewise_gamified_learning_platform/lesson_understanding_aqi_warm_canopy/code.html
 *
 * Integrated with backend /api/lessons/{lesson_id}/complete endpoint.
 * Features multi-step progress, interactive scenario quiz, and server-validated anti-cheat XP awards.
 */

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchLesson, completeLesson } from '@/services/api'
import type { LessonStep } from '@/types'

interface QuizOption {
  id: string
  letter: string
  text: string
  subtext: string
  isCorrect: boolean
}

const SAMPLE_OPTIONS: QuizOption[] = [
  {
    id: 'opt-a',
    letter: 'A',
    text: 'Run as normal without any adjustments.',
    subtext: '85 is completely risk-free for every human activity regardless of duration.',
    isCorrect: false,
  },
  {
    id: 'opt-b',
    letter: 'B',
    text: 'Proceed with caution: consider reduced intensity or sensitive group indoor adjustments.',
    subtext: 'Healthy adults can exercise, but unusually sensitive people or high-strain 10-mile sessions benefit from shorter duration or indoor options.',
    isCorrect: true,
  },
  {
    id: 'opt-c',
    letter: 'C',
    text: 'Immediately shelter indoors and activate an emergency respirator.',
    subtext: '85 AQI indicates toxic catastrophic atmospheric poisoning.',
    isCorrect: false,
  },
]

export default function LessonPage() {
  const { id = 'lesson-1-2' } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const [activeStep, setActiveStep] = useState(3) // 0-indexed: Step 4 is index 3
  const [selectedOption, setSelectedOption] = useState<string | null>('opt-b')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [completionResult, setCompletionResult] = useState<{
    xpAwarded: number
    totalXp: number
    newLevel: number
  } | null>(null)

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', id],
    queryFn: () => fetchLesson(id),
  })

  const completeMutation = useMutation<
    { xpAwarded: number; totalXp: number; newLevel: number },
    Error,
    string
  >({
    mutationFn: (lessonId: string) => completeLesson(lessonId),
    onSuccess: (data) => {
      setCompletionResult(data)
      setHasSubmitted(true)
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      queryClient.invalidateQueries({ queryKey: ['quests'] })
      queryClient.invalidateQueries({ queryKey: ['lessons'] })
      queryClient.invalidateQueries({ queryKey: ['worlds'] })
    },
  })

  if (isLoading) {
    return (
      <div className="p-8 text-center bg-surface-container-lowest rounded-2xl animate-pulse">
        <p className="text-body-lg text-on-surface-variant">Loading lesson modules…</p>
      </div>
    )
  }

  const currentLesson = lesson || {
    id: 'lesson-1-2',
    worldId: 'world-1',
    number: 1.2,
    title: 'Understanding the AQI Scale',
    description: 'Learn how the Air Quality Index transforms complex pollutant readings into intuitive actionable health brackets.',
    durationMinutes: 6,
    xpReward: 50,
    status: 'available' as const,
    steps: [
      { id: 's1', number: 1, title: 'The Yardstick', type: 'reading' as const, completed: true },
      { id: 's2', number: 2, title: 'Interactive Scale', type: 'interactive' as const, completed: true },
      { id: 's3', number: 3, title: 'Tactile Match', type: 'match' as const, completed: true },
      { id: 's4', number: 4, title: 'Real Scenario', type: 'quiz' as const, completed: false },
      { id: 's5', number: 5, title: 'Mastery Quiz', type: 'quiz' as const, completed: false },
    ],
  }

  const handleFinishStep = () => {
    if (!hasSubmitted) {
      completeMutation.mutate(currentLesson.id)
    }
  }

  return (
    <div className="flex flex-col gap-space-md pb-space-xl">
      {/* Top Lesson Navigation & Mastery Bar */}
      <section className="w-full bg-surface-container-lowest rounded-2xl shadow-xs p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md border border-surface-container">
        {/* Left: Navigation & Context */}
        <div className="flex items-center gap-space-md w-full md:w-auto justify-between md:justify-start">
          <Link
            to="/explore"
            className="flex items-center gap-2 text-on-surface-variant hover:text-canopy-moss transition-colors group"
          >
            <span className="material-symbols-outlined text-canopy-moss group-hover:-translate-x-1 transition-transform">
              arrow_back
            </span>
            <span className="text-label-md font-semibold">Back to Roadmap</span>
            <span className="hidden lg:inline bg-surface-container-low px-2 py-0.5 rounded-full text-label-sm text-canopy-leaf font-bold">
              Realm 01 • Understand Air
            </span>
          </Link>

          <Link
            to="/explore"
            className="flex items-center gap-1 text-label-md text-outline hover:text-error transition-colors px-2 py-1 rounded-lg"
          >
            <span className="material-symbols-outlined text-base">close</span>
            <span className="hidden sm:inline">Exit</span>
          </Link>
        </div>

        {/* Center: Gamified 5-Step Segmented Bar */}
        <div className="flex flex-col items-center gap-1.5 w-full md:max-w-md">
          <div className="flex items-center justify-between w-full">
            <span className="text-label-sm text-canopy-moss uppercase tracking-wider font-extrabold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs text-canopy-amber icon-filled">
                auto_awesome
              </span>
              Node {currentLesson.number}: {currentLesson.title}
            </span>
            <span className="text-label-sm text-on-surface-variant font-bold">
              Step {activeStep + 1} of {currentLesson.steps.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 w-full">
            {currentLesson.steps.map((step: LessonStep, idx: number) => (
              <div
                key={step.id}
                onClick={() => setActiveStep(idx)}
                className={`h-2.5 rounded-full cursor-pointer transition-all ${
                  idx < activeStep
                    ? 'bg-canopy-leaf'
                    : idx === activeStep
                    ? 'bg-canopy-leaf shadow-[0_0_10px_rgba(113,149,30,0.6)]'
                    : 'bg-surface-container-high'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Gamification Badges */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1 bg-canopy-amber/20 text-on-primary-container px-3 py-1 rounded-full text-label-sm font-extrabold border border-canopy-amber/40">
            <span className="material-symbols-outlined text-base text-canopy-amber icon-filled">
              local_fire_department
            </span>
            <span>14 Days</span>
          </div>

          <div className="flex items-center gap-1 bg-surface-container-high px-3 py-1 rounded-full text-label-sm text-canopy-moss font-bold">
            <span className="material-symbols-outlined text-base text-canopy-amber icon-filled">
              diamond
            </span>
            <span>+{currentLesson.xpReward} XP</span>
          </div>
        </div>
      </section>

      {/* Interactive Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {currentLesson.steps.map((step: LessonStep, idx: number) => (
          <button
            key={step.id}
            onClick={() => setActiveStep(idx)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-label-md font-semibold transition-all shrink-0 ${
              activeStep === idx
                ? 'bg-canopy-deep text-white shadow-xs'
                : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {idx < activeStep ? 'check_circle' : idx === activeStep ? 'bolt' : 'lock'}
            </span>
            <span>
              {idx + 1}. {step.title}
            </span>
          </button>
        ))}
      </div>

      {/* Primary Learning Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Scenario Challenge Card */}
        <div className="lg:col-span-8 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-xs border border-surface-container flex flex-col gap-space-md">
            {/* Challenge Header */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-canopy-moss text-xl font-bold shadow-xs">
                  <span className="material-symbols-outlined">filter_drama</span>
                </span>
                <div>
                  <span className="text-label-sm text-canopy-moss uppercase font-extrabold tracking-wider">
                    Practical Application • Step {activeStep + 1}
                  </span>
                  <h2 className="text-headline-sm font-bold text-on-surface">
                    The Afternoon Run Decision
                  </h2>
                </div>
              </div>

              <span className="bg-secondary-container text-on-secondary-container text-label-sm px-3 py-1 rounded-full font-bold">
                Scenario Simulation
              </span>
            </div>

            {/* Scenario Prompt */}
            <div className="bg-surface-container-low rounded-xl p-space-md flex items-start gap-3 border border-surface-container">
              <span className="material-symbols-outlined text-canopy-moss mt-0.5">help</span>
              <p className="text-body-md text-on-surface">
                The outdoor AQI right now measures{' '}
                <strong className="text-canopy-amber font-extrabold">85 (Moderate)</strong>.
                Alex is training for a marathon and plans an intensive 10-mile afternoon run. What is
                the smartest, science-backed decision?
              </p>
            </div>

            {/* Telemetry HUD */}
            <div className="bg-surface-container-low rounded-xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 border border-surface-container">
              <div className="flex flex-col">
                <span className="text-label-sm text-on-surface-variant font-medium">Ambient Temp</span>
                <span className="text-headline-sm font-bold text-on-surface">72°F</span>
              </div>
              <div className="flex flex-col">
                <span className="text-label-sm text-on-surface-variant font-medium">AQI Value</span>
                <span className="text-headline-sm font-bold text-canopy-amber">85 Mod</span>
              </div>
              <div className="flex flex-col">
                <span className="text-label-sm text-on-surface-variant font-medium">Key Pollutant</span>
                <span className="text-headline-sm font-bold text-on-surface">PM2.5</span>
              </div>
              <div className="flex flex-col">
                <span className="text-label-sm text-on-surface-variant font-medium">Sky Condition</span>
                <span className="text-headline-sm font-bold text-on-surface">Hazy Sun</span>
              </div>
            </div>

            {/* Interactive Options */}
            <div className="flex flex-col gap-3">
              <span className="text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">
                Select the evidence-based action:
              </span>

              {SAMPLE_OPTIONS.map((opt) => {
                const isSelected = selectedOption === opt.id
                return (
                  <div
                    key={opt.id}
                    onClick={() => !hasSubmitted && setSelectedOption(opt.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-canopy-leaf/10 border-canopy-leaf ring-1 ring-canopy-leaf shadow-xs'
                        : 'bg-surface-container-lowest border-surface-container hover:bg-surface-container-low hover:border-canopy-amber/40 shadow-xs'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg font-bold text-label-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-canopy-leaf text-white'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {isSelected ? (
                        <span className="material-symbols-outlined text-sm font-bold">check</span>
                      ) : (
                        opt.letter
                      )}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-body-md font-bold text-on-surface">{opt.text}</span>
                      <span className="text-body-sm text-on-surface-variant mt-0.5">
                        {opt.subtext}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Completion Result Banner */}
            {completionResult && (
              <div className="bg-secondary-container/30 border border-secondary-container p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl text-canopy-leaf icon-filled">
                    verified
                  </span>
                  <div>
                    <h4 className="text-headline-sm font-bold text-on-surface">
                      Lesson Validated by Server!
                    </h4>
                    <p className="text-body-sm text-on-surface-variant">
                      {completionResult.xpAwarded > 0
                        ? `Awarded +${completionResult.xpAwarded} XP! Total XP: ${completionResult.totalXp.toLocaleString()}`
                        : `Lesson already completed earlier. Progress verified without duplicate XP.`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-surface-container">
              <span className="text-label-sm text-on-surface-variant">
                Server enforces unique lesson completion constraints.
              </span>

              <button
                onClick={handleFinishStep}
                disabled={completeMutation.isPending || hasSubmitted}
                className={`px-6 py-2.5 rounded-xl font-bold text-label-md flex items-center gap-2 shadow-xs transition-all ${
                  hasSubmitted
                    ? 'bg-canopy-leaf text-white cursor-default'
                    : 'bg-canopy-deep text-white hover:bg-canopy-deep/90 active:scale-95'
                }`}
              >
                <span>
                  {hasSubmitted
                    ? 'Lesson Completed'
                    : completeMutation.isPending
                    ? 'Validating on Server…'
                    : 'Complete Step & Claim XP'}
                </span>
                <span className="material-symbols-outlined text-sm">
                  {hasSubmitted ? 'check' : 'arrow_forward'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Info Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md shadow-xs flex flex-col gap-3">
            <span className="text-label-sm uppercase tracking-wider text-canopy-moss font-bold">
              Scientific Principle
            </span>
            <h3 className="text-headline-sm font-bold text-on-surface">
              The Tidal Ventilation Multiplier
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              During high-intensity cardiovascular exercise (such as a 10-mile tempo run), minute
              ventilation increases from 6 liters/min at rest up to 100+ liters/min. This means even
              moderate ambient particulate concentrations deliver an order of magnitude more airborne
              particulate mass directly into alveolar tissue.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
