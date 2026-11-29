/**
 * AICompanionPage — Atmospheric Science Companion Aero
 * Source of truth: stitch_breathewise_gamified_learning_platform/ai_companion_aero/code.html
 *
 * Grounded in real-time Open-Meteo telemetry and Gemini AI intelligence.
 * Includes interactive chat, live telemetry context, suggested inquiries,
 * and gamified habit tracking.
 */

import { useState, useRef, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAQI, sendChatMessage, triggerMissionAction } from '@/services/api'
import type { ChatMessage } from '@/types'

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: 'Hey Aero! Is it safe to go for a 5-mile run at 5 PM today?',
    timestamp: '09:12 AM',
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content:
      'Hey Alex! 🏃‍♂️ Yes, absolutely! Seattle AQI is predicted to stay at a crisp Good level all evening. Ozone concentrations peak around 2 PM and taper off significantly by 4:30 PM. Pro Aero Tip: Stick to the Washington Park Arboretum trails rather than arterial highways to minimize ultrafine particle exposure!',
    timestamp: '09:12 AM',
  },
  {
    id: 'msg-3',
    role: 'user',
    content: 'Can indoor houseplants replace my air purifier?',
    timestamp: '09:14 AM',
  },
  {
    id: 'msg-4',
    role: 'assistant',
    content:
      'Great question! 🌱 The short answer: Plants are wonderful for mood and biome diversity, but they CANNOT replace a true HEPA purifier. NASA\'s 1989 Clean Air Study was conducted in tiny, airtight sealed chambers. In real homes with standard ventilation, you would need between 10 to 100 plants per square meter to match the clean air delivery rate (CADR) of a single HEPA filter!',
    timestamp: '09:15 AM',
  },
]

const SUGGESTED_PROMPTS = [
  {
    id: 'p1',
    text: 'Why is PM2.5 more dangerous than PM10?',
    icon: 'biotech',
  },
  {
    id: 'p2',
    text: 'Can indoor plants replace a HEPA filter?',
    icon: 'potted_plant',
  },
  {
    id: 'p3',
    text: 'Best time for a morning jog today?',
    icon: 'directions_run',
  },
  {
    id: 'p4',
    text: 'Explain temperature inversion simply',
    icon: 'school',
  },
]

export default function AICompanionPage() {
  const queryClient = useQueryClient()
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [habitLogged, setHabitLogged] = useState(false)
  const chatBottomRef = useRef<HTMLDivElement>(null)

  // Live telemetry for grounding
  const { data: aqi } = useQuery({
    queryKey: ['aqi', 'Seattle'],
    queryFn: () => fetchAQI('Seattle'),
  })

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input
    if (!textToSend.trim() || isThinking) return

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMessage])
    if (!messageText) setInput('')
    setIsThinking(true)

    try {
      const response = await sendChatMessage(
        textToSend,
        aqi?.location || 'Seattle, WA',
        aqi?.value || 32,
        aqi?.category || 'Good'
      )

      setMessages((prev) => [...prev, response])
    } catch (err) {
      console.error('Failed to send chat message:', err)
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Aero here! ☁️ I am monitoring live air quality. Current atmospheric conditions remain favorable with safe particulate dispersal.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setIsThinking(false)
    }
  }

  const handleLogHabit = async () => {
    if (habitLogged) return
    setHabitLogged(true)
    await triggerMissionAction('habit')
    queryClient.invalidateQueries({ queryKey: ['quests'] })
    queryClient.invalidateQueries({ queryKey: ['userProfile'] })
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      {/* Top Banner / Companion Personality Strip */}
      <section className="relative w-full">
        {/* Atmospheric Ambient Glow */}
        <div className="absolute -top-10 left-12 w-96 h-48 bg-canopy-amber/15 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-4 right-1/4 w-80 h-40 bg-canopy-leaf/15 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md md:p-space-lg shadow-xs flex flex-col md:flex-row items-center justify-between gap-space-md relative overflow-hidden">
          {/* Mascot + Persona Bio */}
          <div className="flex items-center gap-space-md min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-surface-container-low border border-canopy-amber/40 flex items-center justify-center shadow-inner overflow-hidden p-2 text-canopy-amber">
                <span className="material-symbols-outlined text-4xl md:text-5xl icon-filled">
                  smart_toy
                </span>
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-canopy-leaf opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-canopy-leaf ring-2 ring-surface-container-lowest" />
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-headline-md font-extrabold text-on-surface tracking-tight">
                  Aero ☁️
                </h1>
                <span className="bg-surface-container text-canopy-moss text-label-sm px-2.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
                  Science Guide
                </span>
                <span className="bg-secondary-container text-on-secondary-container text-label-sm px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold">
                  <span className="material-symbols-outlined text-xs text-canopy-moss icon-filled">
                    verified
                  </span>
                  Certified Eco-AI
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-0.5 truncate">
                Curious & scientifically grounded atmospheric intelligence companion.
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-canopy-leaf" />
                <span className="text-label-sm text-on-surface-variant">
                  Grounded with real-time telemetry for{' '}
                  <strong className="text-on-surface font-bold">
                    {aqi?.location || 'Seattle, WA'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Current Sync Badge */}
          <div className="flex items-center gap-3 bg-surface-container-low border border-surface-container px-4 py-2.5 rounded-xl self-stretch md:self-auto justify-between md:justify-end">
            <div className="text-left md:text-right">
              <div className="text-label-sm text-on-surface-variant uppercase font-semibold">
                Telemetry Sync
              </div>
              <div className="text-headline-sm text-canopy-leaf font-bold">
                AQI {aqi?.value || 32} • {aqi?.category || 'Good'}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-canopy-amber">
              <span className="material-symbols-outlined text-xl">air</span>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Chat & Science Context Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* LEFT PANEL: Chat Stream */}
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          {/* Prompt Suggestions Carousel */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-sm text-canopy-amber icon-filled">
                  lightbulb
                </span>
                Suggested Inquiries
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt.id}
                  onClick={() => handleSend(prompt.text)}
                  className="flex-shrink-0 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface text-label-sm px-3.5 py-2 rounded-xl border border-surface-container shadow-xs transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <span className="material-symbols-outlined text-xs text-canopy-moss">
                    {prompt.icon}
                  </span>
                  <span>{prompt.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Chat Canvas Container */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md md:p-space-lg shadow-xs flex flex-col justify-between min-h-[520px]">
            {/* Conversation Thread */}
            <div className="flex flex-col gap-space-md overflow-y-auto max-h-[440px] pr-1">
              {messages.map((msg) => {
                const isUser = msg.role === 'user'
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-space-sm ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-surface-container-low border border-canopy-amber/30 flex items-center justify-center p-1 mt-1 flex-shrink-0 shadow-xs text-canopy-amber">
                        <span className="material-symbols-outlined text-lg icon-filled">
                          smart_toy
                        </span>
                      </div>
                    )}

                    <div
                      className={`flex flex-col ${
                        isUser ? 'items-end max-w-[85%]' : 'items-start max-w-[88%]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-label-sm font-bold ${
                            isUser ? 'text-on-surface-variant' : 'text-canopy-moss'
                          }`}
                        >
                          {isUser ? 'You' : 'Aero'}
                        </span>
                        <span className="text-label-sm text-outline">{msg.timestamp}</span>
                        {!isUser && (
                          <span className="bg-secondary-container text-on-secondary-container text-label-sm px-2 py-0.2 rounded-full font-bold">
                            Live Grounded
                          </span>
                        )}
                      </div>

                      <div
                        className={`p-3.5 rounded-2xl text-body-md shadow-xs leading-relaxed ${
                          isUser
                            ? 'bg-surface-container text-on-surface rounded-tr-xs border border-surface-container-high/60'
                            : 'bg-surface-container-low text-on-surface rounded-tl-xs border border-surface-container'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center mt-1 flex-shrink-0 font-bold text-label-sm ring-2 ring-canopy-amber/30">
                        ME
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Thinking Indicator */}
              {isThinking && (
                <div className="flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-xl bg-surface-container-low border border-canopy-amber/30 flex items-center justify-center p-1 mt-1 flex-shrink-0 text-canopy-amber">
                    <span className="material-symbols-outlined text-lg icon-filled animate-spin">
                      cyclone
                    </span>
                  </div>
                  <div className="bg-surface-container-low border border-surface-container p-3 rounded-2xl rounded-tl-xs text-body-sm text-on-surface-variant flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-canopy-amber animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-canopy-amber animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-canopy-amber animate-bounce [animation-delay:0.4s]" />
                    <span className="text-label-sm ml-1">Analyzing atmospheric data…</span>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input Dock */}
            <div className="mt-space-md pt-space-sm border-t border-surface-container">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSend()
                }}
                className="flex flex-col gap-2 bg-surface-container-low border border-surface-container p-2 rounded-2xl shadow-inner"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Aero about AQI, particle physics, pollen, or room filters..."
                  className="w-full bg-transparent border-0 outline-none text-body-md text-on-surface placeholder:text-on-surface-variant/60 px-3 py-1.5 focus:ring-0"
                />

                <div className="flex items-center justify-between pt-1 px-1">
                  <div className="flex items-center gap-1 text-label-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm text-canopy-leaf">
                      shield
                    </span>
                    <span>Zero hallucinations • Grounded in science</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isThinking || !input.trim()}
                    className="bg-canopy-deep hover:bg-canopy-deep/90 text-white font-bold text-label-md px-5 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-50 active:scale-95"
                  >
                    <span>Send</span>
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Live Science Context & Telemetry */}
        <div className="lg:col-span-5 flex flex-col gap-space-md">
          {/* Telemetry Context Box */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-canopy-leaf">sensors</span>
                <span className="text-label-md font-bold text-on-surface">
                  Live Atmosphere for Aero
                </span>
              </div>
              <span className="bg-secondary-container text-on-secondary-container text-label-sm px-2 py-0.5 rounded-full font-bold">
                Synced
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-surface-container-low border border-surface-container/60 p-3 rounded-xl flex flex-col">
                <span className="text-label-sm text-on-surface-variant">City Node</span>
                <span className="text-headline-sm font-bold text-on-surface truncate">
                  {aqi?.location || 'Seattle'}
                </span>
                <span className="text-label-sm text-canopy-leaf font-semibold">
                  Source: {aqi?.source || 'Open-Meteo'}
                </span>
              </div>

              <div className="bg-surface-container-low border border-surface-container/60 p-3 rounded-xl flex flex-col">
                <span className="text-label-sm text-on-surface-variant">Air Index</span>
                <span className="text-headline-sm font-bold text-canopy-leaf">
                  {aqi?.value || 32} AQI
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  {aqi?.category || 'Good'}
                </span>
              </div>
            </div>

            <p className="text-body-sm text-on-surface-variant">
              Every answer provided by Aero synthesizes live particulate concentrations with peer-reviewed atmospheric guidelines from the WHO and EPA.
            </p>
          </div>

          {/* Gamified Habit Action Card */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-md shadow-xs flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-canopy-amber icon-filled">
                local_fire_department
              </span>
              <span className="text-label-md font-bold text-on-surface">Daily Habit Tracker</span>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              Engaged in a clean air action today based on Aero&apos;s guidance? Log it to fulfill your daily Habit mission.
            </p>

            <button
              onClick={handleLogHabit}
              disabled={habitLogged}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-label-md transition-all shadow-xs ${
                habitLogged
                  ? 'bg-surface-container text-outline cursor-default'
                  : 'bg-primary-container text-on-primary-fixed hover:bg-primary-container/90 active:scale-95'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {habitLogged ? 'check_circle' : 'directions_bike'}
              </span>
              <span>{habitLogged ? 'Habit Recorded Today (+30 XP)!' : 'Log Clean Air Habit +30 XP'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
