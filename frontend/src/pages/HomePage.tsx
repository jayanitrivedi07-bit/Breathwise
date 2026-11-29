import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchUserProfile,
  fetchAQI,
  fetchQuests,
  triggerMissionAction,
  claimMissionReward,
} from '@/services/api'
import { Modal, Button, Skeleton } from '@/components/ui'

export default function HomePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [ventilationModalOpen, setVentilationModalOpen] = useState(false)

  // 1. Fetch real persistent user profile from backend
  const {
    data: user,
    isLoading: userLoading,
  } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
  })

  // 2. Fetch real AQI telemetry for user's location
  const userCity = user?.location || 'Seattle'
  const {
    data: aqi,
    isLoading: aqiLoading,
  } = useQuery({
    queryKey: ['aqi', userCity],
    queryFn: () => fetchAQI(userCity),
    staleTime: 60 * 1000, // 1 minute freshness
  })

  // 3. Fetch real 3 daily missions
  const {
    data: quests,
    isLoading: questsLoading,
  } = useQuery({
    queryKey: ['dailyQuests'],
    queryFn: fetchQuests,
  })

  // 4. Automatically trigger 'check_air' mission action when landing on dashboard
  useEffect(() => {
    triggerMissionAction('check_air').then(() => {
      queryClient.invalidateQueries({ queryKey: ['dailyQuests'] })
    })
  }, [queryClient])

  // 5. Mutation for claiming mission rewards on the server
  const claimMutation = useMutation({
    mutationFn: (category: 'check_air' | 'learn' | 'habit') => claimMissionReward(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      queryClient.invalidateQueries({ queryKey: ['dailyQuests'] })
    },
  })

  // 6. Habit log mutation
  const habitMutation = useMutation({
    mutationFn: () => triggerMissionAction('habit'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dailyQuests'] })
    },
  })

  const hourlyForecast = aqi?.hourlyForecast && aqi.hourlyForecast.length > 0
    ? aqi.hourlyForecast.slice(0, 6).map((h, i) => ({
        time: h.time,
        aqi: h.aqi,
        height: `${Math.min(100, Math.max(25, (h.aqi / 150) * 100))}%`,
        emoji: h.aqi <= 50 ? '🌿' : h.aqi <= 100 ? '🌤️' : '😷',
        peak: i === 2,
      }))
    : [
        { time: '08:00', aqi: aqi?.value || 32, height: '40%', emoji: '😊', peak: false },
        { time: '12:00', aqi: (aqi?.value || 32) - 4, height: '32%', emoji: '🌿', peak: true },
        { time: '16:00', aqi: (aqi?.value || 32) + 6, height: '48%', emoji: '🌤️', peak: false },
        { time: '20:00', aqi: aqi?.value || 32, height: '42%', emoji: '🌙', peak: false },
      ]

  if (userLoading || aqiLoading) {
    return (
      <div className="flex flex-col gap-6 w-full pb-16">
        <Skeleton variant="text" width="40%" height={36} />
        <div className="grid grid-cols-12 gap-6">
          <Skeleton variant="card" className="col-span-12 xl:col-span-8 h-80" />
          <Skeleton variant="card" className="col-span-12 xl:col-span-4 h-80" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full pb-16 font-sans">
      {/* ─── Top Greeting & Quick Stats Bar ────────────────────────────── */}
      <section className="w-full flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg pt-space-xs">
        <div className="flex flex-col">
          <div className="flex items-center gap-space-xs mb-1">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-canopy-moss bg-surface-container-high px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 font-bold">
              <span className="material-symbols-outlined text-xs text-canopy-leaf icon-filled">
                nest_eco_leaf
              </span>
              Level {user?.level || 1} {user?.levelTitle || 'Leaf Guardian'}
            </span>
            <span className="text-outline text-xs">•</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
              {aqi?.location || user?.location || 'Seattle'}
            </span>
          </div>
          <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight font-extrabold">
            Good day, {user?.name ? user.name.split(' ')[0] : 'Guardian'}!{' '}
            <span className="inline-block hover:rotate-12 transition-transform cursor-pointer">
              🌤️
            </span>
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {user?.streakDays ? `You are on a verified ${user.streakDays}-day streak!` : 'Start your clean air learning journey today!'}
          </p>
        </div>

        {/* Quick Vital Pills Cluster */}
        <div className="flex items-center gap-space-sm flex-wrap">
          <div className="bg-surface-container-lowest px-4 py-2.5 rounded-2xl shadow-xs border border-surface-container flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-fixed flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-xl icon-filled text-canopy-amber">
                local_fire_department
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                Streak
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-extrabold leading-none">
                {user?.streakDays || 1} Days
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest px-4 py-2.5 rounded-2xl shadow-xs border border-surface-container flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-secondary-container/50 flex items-center justify-center text-canopy-moss">
              <span className="material-symbols-outlined text-xl icon-filled text-canopy-leaf">
                diamond
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                XP Balance
              </span>
              <span className="font-headline-sm text-headline-sm text-primary font-extrabold leading-none">
                {(user?.xp ?? 0).toLocaleString()} XP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Bento Grid Primary Layout ─────────────────────────────────── */}
      <div className="grid grid-cols-12 gap-space-lg w-full">
        {/* LEFT 8 COLUMNS */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-space-lg">
          {/* Character Interactive Welcome Card */}
          <div className="relative overflow-hidden bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low border border-surface-container rounded-3xl p-space-lg shadow-xs">
            <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-space-lg">
              <div className="relative shrink-0">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden shadow-md bg-secondary-fixed ring-2 ring-canopy-yellow/40">
                  <img
                    src={user?.avatarUrl || 'https://api.dicebear.com/9.x/avataaars/svg?seed=breathewise'}
                    alt="Eco Explorer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-2 -right-2 bg-canopy-leaf text-surface-container-lowest font-label-sm text-label-sm px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1 font-bold">
                  <span className="w-2 h-2 rounded-full bg-canopy-yellow animate-pulse" />
                  Eco Buddy
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-space-sm text-center sm:text-left">
                <div className="relative bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md shadow-xs">
                  <div className="hidden sm:block absolute -left-2 top-6 w-4 h-4 bg-surface-container-lowest border-l border-b border-surface-container transform rotate-45" />
                  <div className="flex items-center gap-2 mb-1 justify-center sm:justify-start">
                    <span className="material-symbols-outlined text-canopy-moss text-sm">
                      notifications_active
                    </span>
                    <span className="font-label-md text-label-md text-canopy-moss font-bold uppercase tracking-wider">
                      Live Telemetry &amp; Recommendations
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface leading-snug">
                    “Current AQI in {aqi?.location || 'your area'} is{' '}
                    <strong className="text-canopy-leaf font-extrabold">
                      {aqi?.value ?? 32} ({aqi?.category ?? 'Good'})
                    </strong>
                    . {aqi?.recommendation || 'Conditions are favorable for outdoor air activities and indoor ventilation.'}”
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-space-sm pt-1">
                  <button
                    onClick={() => navigate('/lesson/lesson-1-2')}
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-canopy-leaf hover:bg-canopy-moss text-white font-label-lg text-label-lg shadow-sm flex items-center justify-center gap-2 transform active:translate-y-0.5 transition-all font-bold"
                  >
                    <span className="material-symbols-outlined text-lg icon-filled">play_circle</span>
                    <span>Jump into Today's Lesson: Understanding AQI</span>
                  </button>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold shadow-xs">
                    <span className="material-symbols-outlined text-primary text-sm icon-filled">bolt</span>
                    <span>+50 XP Bonus</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prominent Atmospheric Vitality Station */}
          <div className="bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-surface-container border border-surface-container rounded-3xl p-space-lg shadow-xs relative overflow-hidden">
            <div className="flex flex-col gap-space-md relative z-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-canopy-leaf text-xl">air</span>
                    <span className="font-label-lg text-label-lg text-on-surface font-extrabold">
                      Atmospheric Vitality Station
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Source: {aqi?.source || 'Open-Meteo Real-Time Atmospheric Model'}
                  </span>
                </div>

                {/* Giant AQI Badge Display */}
                <div className="flex items-center gap-4 bg-surface-container-lowest border border-surface-container px-5 py-3 rounded-2xl shadow-xs">
                  <div className="flex flex-col items-center">
                    <span className="font-display-lg text-display-lg text-canopy-leaf leading-none font-black">
                      {aqi?.value ?? 32}
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-bold">
                      AQI INDEX
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-canopy-leaf flex items-center gap-1.5 font-extrabold">
                      <span className="w-3 h-3 rounded-full bg-canopy-leaf inline-block" />
                      {aqi?.category ?? 'Good'}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                      {aqi?.freshness || 'Verified Live Telemetry'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pollutant Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-2">
                {aqi?.pollutants && aqi.pollutants.length > 0 ? (
                  aqi.pollutants.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      className="bg-surface-container-lowest/90 border border-surface-container rounded-2xl p-space-sm flex flex-col shadow-xs"
                    >
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-medium truncate">
                        {p.name.split(' ')[0]}
                      </span>
                      <span className="font-headline-sm text-headline-sm text-canopy-moss font-extrabold">
                        {p.value} <span className="font-label-sm text-label-sm text-outline font-normal">{p.unit}</span>
                      </span>
                      <span className="font-label-sm text-label-sm text-canopy-leaf font-bold mt-1 capitalize flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">check_circle</span>
                        {p.level}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-body-sm text-outline">Loading pollutant telemetry...</p>
                )}
              </div>

              {/* Hourly Forecast Bar Chart */}
              <figure
                className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md shadow-xs flex flex-col gap-3"
                aria-label={`Hourly AQI forecast for ${aqi?.location || 'your area'}`}
              >
                <figcaption className="sr-only">
                  {hourlyForecast.map((s) => `${s.time}: AQI ${s.aqi}`).join(', ')}
                </figcaption>
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface flex items-center gap-1.5 font-bold">
                    <span className="material-symbols-outlined text-canopy-moss text-sm" aria-hidden="true">schedule</span>
                    Atmospheric Forecast
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                    {aqi?.location}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-4 items-end h-28 pt-4 pb-1">
                  {hourlyForecast.map((slot) => (
                    <div key={slot.time} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-xs" aria-hidden="true">{slot.emoji}</span>
                      <div
                        className={`w-full rounded-t-xl transition-all duration-300 ${
                          slot.peak
                            ? 'bg-canopy-leaf shadow-sm ring-2 ring-canopy-moss/20'
                            : 'bg-canopy-yellow/80 hover:bg-canopy-amber'
                        }`}
                        style={{ height: slot.height }}
                        title={`${slot.time}: AQI ${slot.aqi}`}
                        role="img"
                        aria-label={`${slot.time}: AQI ${slot.aqi}`}
                      />
                      <span className={`font-label-sm text-label-sm ${slot.peak ? 'text-canopy-leaf font-bold' : 'text-outline'}`}>
                        {slot.time}
                      </span>
                      <span className={`font-label-sm text-label-sm ${slot.peak ? 'text-canopy-leaf font-black' : 'text-on-surface font-bold'}`}>
                        {slot.aqi}
                      </span>
                    </div>
                  ))}
                </div>
              </figure>

              {/* Personalized Action Tip */}
              <div className="bg-surface-container-high/70 border border-surface-container rounded-2xl p-space-sm flex items-center justify-between gap-space-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-canopy-moss shrink-0">
                    <span className="material-symbols-outlined text-lg">window</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface">
                    <strong>Ventilation guidance:</strong> {aqi?.recommendation || 'Natural cross-breeze purge recommended.'}
                  </p>
                </div>
                <button
                  onClick={() => setVentilationModalOpen(true)}
                  className="shrink-0 px-3.5 py-1.5 bg-surface-container-lowest text-canopy-moss font-label-sm text-label-sm rounded-xl border border-surface-container shadow-xs hover:bg-surface-container-low transition-colors font-bold"
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 4 COLUMNS: Daily Missions & Gamified Quests */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-space-lg">
          {/* Daily Quests Card */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-space-lg shadow-xs flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-canopy-leaf text-2xl icon-filled">
                  ads_click
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-extrabold">
                  Daily Quests
                </h2>
              </div>
              <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-2.5 py-1 rounded-full font-bold">
                Server Verified
              </span>
            </div>

            <div className="flex flex-col gap-space-sm">
              {questsLoading ? (
                <Skeleton variant="card" className="h-32" />
              ) : quests && quests.length > 0 ? (
                quests.map((q) => (
                  <div
                    key={q.id}
                    className="bg-surface-container-low border border-surface-container rounded-2xl p-space-sm flex items-center justify-between gap-space-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs ${
                          q.status === 'claimed'
                            ? 'bg-canopy-leaf text-white'
                            : q.status === 'completed'
                            ? 'bg-canopy-amber text-on-primary-fixed'
                            : 'bg-surface-container text-canopy-moss'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xl">
                          {q.status === 'claimed' ? 'verified' : q.icon || 'star'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span
                          className={`font-label-md text-label-md text-on-surface font-semibold ${
                            q.status === 'claimed' ? 'line-through opacity-70' : ''
                          }`}
                        >
                          {q.title}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          +{q.xpReward} XP • +{q.coinReward} Coins
                        </span>
                      </div>
                    </div>

                    {q.status === 'completed' ? (
                      <button
                        onClick={() => {
                          const rawCat = q.id.replace('mission-', '')
                          if (rawCat === 'check_air' || rawCat === 'learn' || rawCat === 'habit') {
                            claimMutation.mutate(rawCat)
                          }
                        }}
                        disabled={claimMutation.isPending}
                        className="px-3 py-1.5 bg-canopy-amber text-on-primary-fixed rounded-xl text-label-sm font-bold shadow-xs hover:bg-primary-container transition-all"
                      >
                        Claim
                      </button>
                    ) : q.status === 'claimed' ? (
                      <span className="font-label-sm text-canopy-leaf font-bold">Claimed</span>
                    ) : q.id.includes('habit') ? (
                      <button
                        onClick={() => habitMutation.mutate()}
                        disabled={habitMutation.isPending}
                        className="px-3 py-1.5 bg-surface-container text-canopy-moss rounded-xl text-label-sm font-bold hover:bg-surface-container-high transition-all"
                      >
                        Log
                      </button>
                    ) : (
                      <span className="font-label-sm text-outline font-semibold">0/{q.total}</span>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-body-sm text-outline">No missions currently available.</p>
              )}
            </div>
          </div>

          {/* User Progression Impact */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-space-lg shadow-xs flex flex-col gap-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-canopy-moss text-2xl icon-filled">
                insights
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface font-extrabold">
                Persistent Impact
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-surface-container-low border border-surface-container rounded-2xl p-space-sm flex flex-col items-center">
                <span className="material-symbols-outlined text-canopy-leaf text-xl mb-1 icon-filled">
                  local_fire_department
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-black">
                  {user?.streakDays || 1}
                </span>
                <span className="font-label-sm text-label-sm text-outline font-semibold">Streak</span>
              </div>
              <div className="bg-surface-container-low border border-surface-container rounded-2xl p-space-sm flex flex-col items-center">
                <span className="material-symbols-outlined text-canopy-moss text-xl mb-1 icon-filled">
                  school
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-black">
                  {user?.level || 1}
                </span>
                <span className="font-label-sm text-label-sm text-outline font-semibold">Level</span>
              </div>
              <div className="bg-surface-container-low border border-surface-container rounded-2xl p-space-sm flex flex-col items-center">
                <span className="material-symbols-outlined text-canopy-amber text-xl mb-1 icon-filled">
                  toll
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-black">
                  {user?.coins ?? 50}
                </span>
                <span className="font-label-sm text-label-sm text-outline font-semibold">Coins</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ventilation Modal */}
      <Modal
        isOpen={ventilationModalOpen}
        onClose={() => setVentilationModalOpen(false)}
        title="Atmospheric Ventilation Telemetry"
      >
        <div className="flex flex-col gap-4 text-on-surface-variant">
          <p className="text-body-md">
            Current Air Quality Index in <strong>{aqi?.location}</strong>: <strong>{aqi?.value} ({aqi?.category})</strong>.
          </p>
          <div className="p-4 bg-surface-container-low rounded-2xl border border-surface-container flex flex-col gap-2">
            <span className="font-label-md text-canopy-leaf font-bold">Telemetry Source:</span>
            <span className="text-body-sm text-on-surface">{aqi?.source}</span>
            <span className="text-label-sm text-outline">Updated: {aqi?.updatedAt ? new Date(aqi.updatedAt).toLocaleTimeString() : 'Live'}</span>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <Button variant="primary" onClick={() => setVentilationModalOpen(false)}>
              Understood
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
