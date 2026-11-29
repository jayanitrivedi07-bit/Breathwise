/**
 * BreatheWise — Shared TypeScript Types
 *
 * This file contains the core domain types used across the entire application.
 * When the backend is integrated, these interfaces will map directly to API
 * response shapes. For now they serve as the contract for mock data.
 */

// ─── User / Profile ────────────────────────────────────────────────────────

export interface UserProfile {
  id: string
  name: string
  username: string
  avatarUrl: string
  level: number
  levelTitle: string   // e.g. "Guardian Node", "Leaf Level 8"
  xp: number
  coins: number
  streakDays: number
  joinedAt: string     // ISO date
  location: string     // e.g. "Seattle, WA"
}

// ─── Gamification ─────────────────────────────────────────────────────────

export interface LearningWorld {
  id: string
  number: number
  title: string        // e.g. "Understand Air"
  theme: string
  icon: string         // Material Symbol name
  colorClass: string   // Tailwind class string
  totalNodes: number
  clearedNodes: number
  status: 'mastered' | 'in-progress' | 'locked'
}

export interface Lesson {
  id: string
  worldId: string
  number: number       // e.g. 1.2
  title: string
  description: string
  durationMinutes: number
  xpReward: number
  status: 'locked' | 'available' | 'in-progress' | 'completed'
  steps: LessonStep[]
}

export interface LessonStep {
  id: string
  number: number
  title: string
  type: 'reading' | 'interactive' | 'quiz' | 'match'
  completed: boolean
}

export interface Quest {
  id: string
  title: string
  description: string
  category: 'daily' | 'weekly' | 'challenge'
  xpReward: number
  coinReward: number
  progress: number     // 0–100
  total: number
  current: number
  status: 'available' | 'in-progress' | 'completed' | 'claimed'
  expiresAt?: string   // ISO date — for daily/weekly quests
  icon: string         // Material Symbol name
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  earnedAt?: string    // ISO date — undefined if not yet earned
  category: 'learning' | 'streak' | 'environment' | 'social'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

// ─── Air Quality ───────────────────────────────────────────────────────────

export type AQICategory = 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous'

export interface HourlyForecast {
  time: string
  aqi: number
  category: string
}

export interface AQIReading {
  value: number
  category: AQICategory
  location: string
  station: string
  updatedAt: string    // ISO datetime
  source?: string
  freshness?: string
  recommendation?: string
  pollutants: Pollutant[]
  hourlyForecast?: HourlyForecast[]
}

export interface Pollutant {
  id: string           // e.g. 'pm25', 'pm10', 'o3', 'no2', 'so2', 'co'
  name: string         // e.g. 'PM2.5'
  value: number
  unit: string         // e.g. 'µg/m³'
  level: 'low' | 'moderate' | 'high' | 'very-high'
}

// ─── AI Companion ──────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string    // ISO datetime
}

export interface SuggestedPrompt {
  id: string
  text: string
  icon: string         // Material Symbol name
}

// ─── Navigation ────────────────────────────────────────────────────────────

export interface NavItem {
  path: string
  label: string
  icon: string         // Material Symbol name
  badge?: number       // notification count badge
}
