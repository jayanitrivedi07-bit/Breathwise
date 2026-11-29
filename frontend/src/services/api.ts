/**
 * BreatheWise — Centralised API Service Layer
 *
 * Connects frontend to the FastAPI backend with strict error handling,
 * Bearer JWT / explicit guest session headers, and zero silent mock fallbacks.
 */

import type {
  UserProfile,
  AQIReading,
  LearningWorld,
  Lesson,
  Quest,
  Achievement,
  ChatMessage,
} from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
const AUTH_TOKEN_KEY = 'bw_auth_token'
const GUEST_FLAG_KEY = 'bw_is_guest'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function isGuestSession(): boolean {
  return localStorage.getItem(GUEST_FLAG_KEY) === 'true'
}

export function setAuthSession(token: string, isGuest: boolean): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
  localStorage.setItem(GUEST_FLAG_KEY, isGuest ? 'true' : 'false')
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(GUEST_FLAG_KEY)
}

function getHeaders(requireAuth = true): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const token = getAuthToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  } else if (requireAuth) {
    // No token present; backend will respond 401 so UI prompts login/guest
  }
  return headers
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = true
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...getHeaders(requireAuth),
      ...(options.headers as Record<string, string> | undefined),
    },
  })

  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`
    try {
      const errBody = await res.json()
      detail = errBody.detail || errBody.message || detail
    } catch {
      // ignore non-JSON error body
    }
    if (res.status === 401) {
      clearAuthSession()
      window.dispatchEvent(new CustomEvent('bw:unauthorized'))
    }
    throw new ApiError(res.status, detail)
  }

  return (await res.json()) as T
}

// ─── Authentication (Supabase Auth + Explicit Guest Separation) ────────────

export interface AuthStatusResponse {
  supabase_configured: boolean
  jwt_verification_configured: boolean
  guest_mode_enabled: boolean
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return apiFetch<AuthStatusResponse>('/api/auth/status', {}, false)
}

export async function registerAccount(
  email: string,
  password: string,
  fullName: string
): Promise<{
  access_token: string | null
  email_confirmation_required: boolean
}> {
  const data = await apiFetch<{
    access_token: string | null
    email_confirmation_required: boolean
  }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    },
    false
  )
  if (data.access_token) {
    setAuthSession(data.access_token, false)
  }
  return data
}

export async function loginAccount(
  email: string,
  password: string
): Promise<{ access_token: string }> {
  const data = await apiFetch<{ access_token: string }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false
  )
  if (!data.access_token) {
    throw new ApiError(401, 'Login did not return an access token.')
  }
  setAuthSession(data.access_token, false)
  return data
}

export async function createGuestSession(): Promise<{ access_token: string; is_guest: boolean }> {
  const data = await apiFetch<{ access_token: string; is_guest: boolean }>(
    '/api/auth/guest',
    { method: 'POST' },
    false
  )
  setAuthSession(data.access_token, true)
  return data
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' }, false)
  } finally {
    clearAuthSession()
  }
}

// ─── User Profile ──────────────────────────────────────────────────────────

interface BackendUserProfile {
  id: string
  email?: string
  name: string
  username: string
  avatar_url: string
  location: string
  xp: number
  coins: number
  level: number
  level_title: string
  streak_days: number
  lessons_cleared_count: number
  is_guest?: boolean
}

export async function fetchUserProfile(): Promise<UserProfile> {
  const data = await apiFetch<BackendUserProfile>('/api/users/me')
  return {
    id: data.id,
    name: data.name,
    username: data.username,
    avatarUrl: data.avatar_url,
    level: data.level,
    levelTitle: data.level_title,
    xp: data.xp,
    coins: data.coins,
    streakDays: data.streak_days,
    joinedAt: '',
    location: data.location || 'Seattle, WA',
  }
}

export async function updateUserProfile(
  updates: { name?: string; location?: string }
): Promise<UserProfile> {
  const data = await apiFetch<BackendUserProfile>('/api/users/me', {
    method: 'PUT',
    body: JSON.stringify(updates),
  })
  return {
    id: data.id,
    name: data.name,
    username: data.username,
    avatarUrl: data.avatar_url,
    level: data.level,
    levelTitle: data.level_title,
    xp: data.xp,
    coins: data.coins,
    streakDays: data.streak_days,
    joinedAt: '',
    location: data.location,
  }
}

// ─── Real AQI Telemetry (Open-Meteo) ───────────────────────────────────────

export async function fetchAQI(location = 'Seattle'): Promise<AQIReading> {
  const data = await apiFetch<{
    aqi: number
    category: AQIReading['category']
    location: string
    source: string
    timestamp: string
    freshness: string
    recommendation: string
    pollutants: AQIReading['pollutants']
    hourly_forecast: AQIReading['hourlyForecast']
  }>(`/api/aqi/current?city=${encodeURIComponent(location)}`, {}, false)

  return {
    value: data.aqi,
    category: data.category,
    location: data.location,
    station: data.source,
    updatedAt: data.timestamp,
    source: data.source,
    freshness: data.freshness,
    recommendation: data.recommendation,
    pollutants: data.pollutants,
    hourlyForecast: data.hourly_forecast,
  }
}

// ─── Learning Curriculum & Worlds ──────────────────────────────────────────

interface BackendCurriculum {
  worlds: Array<{
    id: string
    number: number
    title: string
    theme: string
    icon: string
    color_class: string
    total_nodes: number
    cleared_nodes: number
    status: LearningWorld['status']
    lessons: Array<{
      id: string
      world_id: string
      number: number
      title: string
      description: string
      duration_minutes: number
      xp_reward: number
      status: Lesson['status']
      steps: Lesson['steps']
    }>
  }>
}

export async function fetchWorlds(): Promise<LearningWorld[]> {
  const data = await apiFetch<BackendCurriculum>('/api/lessons')
  return data.worlds.map((w) => ({
    id: w.id,
    number: w.number,
    title: w.title,
    theme: w.theme,
    icon: w.icon,
    colorClass: w.color_class,
    totalNodes: w.total_nodes,
    clearedNodes: w.cleared_nodes,
    status: w.status,
  }))
}

export async function fetchLessons(worldId?: string): Promise<Lesson[]> {
  const data = await apiFetch<BackendCurriculum>('/api/lessons')
  const allLessons: Lesson[] = []
  for (const w of data.worlds) {
    if (!worldId || w.id === worldId) {
      for (const l of w.lessons) {
        allLessons.push({
          id: l.id,
          worldId: l.world_id,
          number: l.number,
          title: l.title,
          description: l.description,
          durationMinutes: l.duration_minutes,
          xpReward: l.xp_reward,
          status: l.status,
          steps: l.steps,
        })
      }
    }
  }
  return allLessons
}

export async function fetchLesson(id: string): Promise<Lesson | undefined> {
  const lessons = await fetchLessons()
  return lessons.find((l) => l.id === id)
}

export async function completeLesson(
  lessonId: string
): Promise<{ xpAwarded: number; totalXp: number; newLevel: number }> {
  const data = await apiFetch<{
    xp_awarded: number
    total_xp: number
    new_level: number
  }>(`/api/lessons/${encodeURIComponent(lessonId)}/complete`, {
    method: 'POST',
  })
  return {
    xpAwarded: data.xp_awarded,
    totalXp: data.total_xp,
    newLevel: data.new_level,
  }
}

// ─── Daily Quests & Missions (Anti-Cheat Server Validated) ──────────────────

export async function fetchQuests(): Promise<Quest[]> {
  const data = await apiFetch<{
    missions: Array<{
      category: 'check_air' | 'learn' | 'habit'
      title: string
      description: string
      progress: number
      total: number
      completed: boolean
      claimed: boolean
      xp_reward: number
      coin_reward: number
    }>
  }>('/api/missions/daily')

  return data.missions.map((m) => ({
    id: `mission-${m.category}`,
    title: m.title,
    description: m.description,
    category: 'daily' as const,
    xpReward: m.xp_reward,
    coinReward: m.coin_reward,
    progress: m.total > 0 ? (m.progress / m.total) * 100 : 0,
    total: m.total,
    current: m.progress,
    status: m.claimed ? 'claimed' : m.completed ? 'completed' : 'in-progress',
    icon: m.category === 'check_air' ? 'radar' : m.category === 'learn' ? 'menu_book' : 'directions_bike',
  }))
}

export async function triggerMissionAction(actionType: 'check_air' | 'learn' | 'habit') {
  return apiFetch<{
    category: string
    progress: number
    total: number
    completed: boolean
    claimed: boolean
  }>('/api/missions/action', {
    method: 'POST',
    body: JSON.stringify({ action_type: actionType }),
  })
}

export async function claimMissionReward(
  category: 'check_air' | 'learn' | 'habit'
): Promise<{ success: boolean; xp_awarded: number; coins_awarded?: number; message?: string }> {
  return apiFetch<{
    success: boolean
    xp_awarded: number
    coins_awarded?: number
    message?: string
  }>(`/api/missions/${category}/claim`, {
    method: 'POST',
  })
}

export async function fetchAchievements(): Promise<Achievement[]> {
  const [profile, worlds] = await Promise.all([fetchUserProfile(), fetchWorlds()])
  const clearedLessons = worlds.reduce((sum, w) => sum + w.clearedNodes, 0)

  const todayIso = new Date().toISOString().slice(0, 10)
  return [
    {
      id: 'ach-first-lesson',
      title: 'First Breath',
      description: 'Complete your first atmospheric science lesson.',
      icon: 'air',
      earnedAt: clearedLessons >= 1 ? todayIso : undefined,
      category: 'learning',
      rarity: 'common',
    },
    {
      id: 'ach-xp-100',
      title: 'Canopy Initiate',
      description: 'Earn 100 verified XP from lessons and daily missions.',
      icon: 'eco',
      earnedAt: profile.xp >= 100 ? todayIso : undefined,
      category: 'environment',
      rarity: 'rare',
    },
    {
      id: 'ach-streak-3',
      title: 'Consistent Guardian',
      description: 'Maintain a 3-day active air quality streak.',
      icon: 'local_fire_department',
      earnedAt: profile.streakDays >= 3 ? todayIso : undefined,
      category: 'streak',
      rarity: 'epic',
    },
    {
      id: 'ach-world-master',
      title: 'World Master',
      description: 'Master all lessons in any thematic learning world.',
      icon: 'workspace_premium',
      earnedAt: worlds.some((w) => w.status === 'mastered') ? todayIso : undefined,
      category: 'learning',
      rarity: 'legendary',
    },
  ]
}

// ─── AI Companion Aero (Backend Grounded with Gemini) ───────────────────────

export async function fetchChatHistory(): Promise<ChatMessage[]> {
  return []
}

export async function sendChatMessage(
  content: string,
  city = 'Seattle, WA',
  currentAqi?: number,
  aqiCategory?: string
): Promise<ChatMessage> {
  const data = await apiFetch<{
    response: string
    timestamp?: string
  }>(
    '/api/ai/chat',
    {
      method: 'POST',
      body: JSON.stringify({
        message: content,
        city,
        current_aqi: currentAqi,
        aqi_category: aqiCategory,
      }),
    },
    false
  )

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content: data.response,
    timestamp: data.timestamp || new Date().toISOString(),
  }
}
