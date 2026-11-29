/**
 * BreatheWise — Mock / Sample Data
 *
 * Purpose: Provides realistic sample data for all pages while the backend is
 * not yet integrated. When the API layer is ready, replace these imports with
 * real TanStack Query hooks that fetch from the backend.
 *
 * Rule: Keep this file as the ONLY source of "fake" data — never inline
 * hardcoded values in page components.
 */

import type {
  UserProfile,
  LearningWorld,
  Lesson,
  Quest,
  Achievement,
  AQIReading,
  ChatMessage,
  SuggestedPrompt,
  NavItem,
} from '@/types'

// ─── User ──────────────────────────────────────────────────────────────────

export const mockUser: UserProfile = {
  id: 'user-001',
  name: 'Alex M.',
  username: 'alex_breathewise',
  avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=breathewise',
  level: 8,
  levelTitle: 'Leaf Level 8',
  xp: 1840,
  coins: 320,
  streakDays: 14,
  joinedAt: '2026-01-15',
  location: 'Seattle, WA',
}

// ─── Navigation ────────────────────────────────────────────────────────────

export const navItems: NavItem[] = [
  { path: '/home', label: 'Home', icon: 'explore' },
  { path: '/explore', label: 'Explore', icon: 'route' },
  { path: '/air-quality', label: 'Air Quality', icon: 'air' },
  { path: '/ai-companion', label: 'AI Companion', icon: 'smart_toy' },
  { path: '/quests', label: 'Quests', icon: 'ads_click', badge: 3 },
  { path: '/progress', label: 'Progress', icon: 'emoji_events' },
  { path: '/profile', label: 'Profile', icon: 'account_circle' },
]

// ─── Learning Worlds ───────────────────────────────────────────────────────

export const mockWorlds: LearningWorld[] = [
  {
    id: 'world-1',
    number: 1,
    title: 'Understand Air',
    theme: 'Atmospheric Foundations',
    icon: 'air',
    colorClass: 'bg-canopy-leaf',
    totalNodes: 10,
    clearedNodes: 10,
    status: 'mastered',
  },
  {
    id: 'world-2',
    number: 2,
    title: 'Pollution Sources',
    theme: 'Origins & Impact',
    icon: 'factory',
    colorClass: 'bg-canopy-amber',
    totalNodes: 8,
    clearedNodes: 4,
    status: 'in-progress',
  },
  {
    id: 'world-3',
    number: 3,
    title: 'Health & Bodies',
    theme: 'Human Impact',
    icon: 'favorite',
    colorClass: 'bg-surface-container-high',
    totalNodes: 10,
    clearedNodes: 0,
    status: 'locked',
  },
  {
    id: 'world-4',
    number: 4,
    title: 'Climate Systems',
    theme: 'The Big Picture',
    icon: 'public',
    colorClass: 'bg-surface-container-high',
    totalNodes: 12,
    clearedNodes: 0,
    status: 'locked',
  },
  {
    id: 'world-5',
    number: 5,
    title: 'Take Action',
    theme: 'Live Sustainably',
    icon: 'eco',
    colorClass: 'bg-surface-container-high',
    totalNodes: 10,
    clearedNodes: 0,
    status: 'locked',
  },
]

// ─── Lessons ────────────────────────────────────────────────────────────────

export const mockLessons: Lesson[] = [
  {
    id: 'lesson-1-1',
    worldId: 'world-1',
    number: 1.1,
    title: 'What Is Air?',
    description: 'Explore the composition of the atmosphere and why clean air matters.',
    durationMinutes: 8,
    xpReward: 50,
    status: 'completed',
    steps: [],
  },
  {
    id: 'lesson-1-2',
    worldId: 'world-1',
    number: 1.2,
    title: 'Understanding AQI',
    description: 'Learn how the Air Quality Index is calculated and what each category means.',
    durationMinutes: 12,
    xpReward: 50,
    status: 'in-progress',
    steps: [
      { id: 's1', number: 1, title: 'The Yardstick', type: 'reading', completed: true },
      { id: 's2', number: 2, title: 'Interactive Scale', type: 'interactive', completed: true },
      { id: 's3', number: 3, title: 'Tactile Match', type: 'match', completed: true },
      { id: 's4', number: 4, title: 'Real Scenario', type: 'interactive', completed: false },
      { id: 's5', number: 5, title: 'Mastery Quiz', type: 'quiz', completed: false },
    ],
  },
]

// ─── Quests ─────────────────────────────────────────────────────────────────

export const mockQuests: Quest[] = [
  {
    id: 'quest-daily-1',
    title: 'Morning Air Check',
    description: 'Check the AQI for your location 3 days in a row.',
    category: 'daily',
    xpReward: 25,
    coinReward: 10,
    progress: 66,
    total: 3,
    current: 2,
    status: 'in-progress',
    expiresAt: '2026-11-30T00:00:00Z',
    icon: 'wb_sunny',
  },
  {
    id: 'quest-daily-2',
    title: 'Curious Learner',
    description: 'Complete 1 lesson today.',
    category: 'daily',
    xpReward: 30,
    coinReward: 15,
    progress: 0,
    total: 1,
    current: 0,
    status: 'available',
    expiresAt: '2026-11-30T00:00:00Z',
    icon: 'auto_stories',
  },
  {
    id: 'quest-weekly-1',
    title: 'Eco Warrior',
    description: 'Complete 5 lessons in a week.',
    category: 'weekly',
    xpReward: 150,
    coinReward: 50,
    progress: 60,
    total: 5,
    current: 3,
    status: 'in-progress',
    expiresAt: '2026-12-05T00:00:00Z',
    icon: 'military_tech',
  },
  {
    id: 'quest-challenge-1',
    title: 'Streak Guardian',
    description: 'Maintain a 14-day learning streak.',
    category: 'challenge',
    xpReward: 500,
    coinReward: 200,
    progress: 100,
    total: 14,
    current: 14,
    status: 'completed',
    icon: 'local_fire_department',
  },
]

// ─── Achievements ───────────────────────────────────────────────────────────

export const mockAchievements: Achievement[] = [
  {
    id: 'ach-1',
    title: 'First Breath',
    description: 'Completed your first lesson.',
    icon: 'air',
    earnedAt: '2026-01-20',
    category: 'learning',
    rarity: 'common',
  },
  {
    id: 'ach-2',
    title: 'Streak Starter',
    description: 'Maintained a 7-day learning streak.',
    icon: 'local_fire_department',
    earnedAt: '2026-02-01',
    category: 'streak',
    rarity: 'rare',
  },
  {
    id: 'ach-3',
    title: 'AQI Expert',
    description: 'Mastered the full AQI understanding module.',
    icon: 'biotech',
    earnedAt: '2026-03-10',
    category: 'learning',
    rarity: 'epic',
  },
  {
    id: 'ach-4',
    title: 'World 1 Champion',
    description: 'Cleared all nodes in World 1: Understand Air.',
    icon: 'emoji_events',
    earnedAt: '2026-04-05',
    category: 'learning',
    rarity: 'legendary',
  },
  {
    id: 'ach-5',
    title: 'Carbon Cutter',
    description: 'Logged 10 eco-friendly actions.',
    icon: 'eco',
    category: 'environment',
    rarity: 'rare',
  },
]

// ─── Air Quality ─────────────────────────────────────────────────────────────

export const mockAQI: AQIReading = {
  value: 32,
  category: 'Good',
  location: 'Seattle, WA',
  station: 'Station #104',
  updatedAt: new Date().toISOString(),
  pollutants: [
    { id: 'pm25', name: 'PM2.5', value: 8.4, unit: 'µg/m³', level: 'low' },
    { id: 'pm10', name: 'PM10', value: 14.2, unit: 'µg/m³', level: 'low' },
    { id: 'o3', name: 'Ozone (O₃)', value: 42.0, unit: 'ppb', level: 'moderate' },
    { id: 'no2', name: 'NO₂', value: 18.6, unit: 'ppb', level: 'low' },
    { id: 'so2', name: 'SO₂', value: 2.1, unit: 'ppb', level: 'low' },
    { id: 'co', name: 'CO', value: 0.4, unit: 'ppm', level: 'low' },
  ],
}

// ─── AI Companion ─────────────────────────────────────────────────────────────

export const mockChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    content: "Hi! I'm Aero ☁️ — your atmospheric science companion. The air in Seattle looks really clean today (AQI 32). Want to learn why PM2.5 is more dangerous than PM10?",
    timestamp: new Date(Date.now() - 120000).toISOString(),
  },
]

export const suggestedPrompts: SuggestedPrompt[] = [
  { id: 'p1', text: 'Why is PM2.5 more dangerous than PM10?', icon: 'biotech' },
  { id: 'p2', text: 'Can indoor plants replace a HEPA filter?', icon: 'potted_plant' },
  { id: 'p3', text: 'Best time for a morning jog today?', icon: 'directions_run' },
  { id: 'p4', text: 'How does humidity affect air quality?', icon: 'water_drop' },
  { id: 'p5', text: 'What is the AQI scale?', icon: 'bar_chart' },
]
