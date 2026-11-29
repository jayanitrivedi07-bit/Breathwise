/**
 * ProfilePage — User Profile & Environmental Settings
 * Connected to real backend user profile endpoints with edit & sign-out support.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchUserProfile,
  updateUserProfile,
  logoutAccount,
  isGuestSession,
} from '@/services/api'

export default function ProfilePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const guest = isGuestSession()

  const { data: user, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['userProfile'],
    queryFn: fetchUserProfile,
  })

  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setName(user.name)
      setLocation(user.location)
    }
  }, [user])

  const updateMutation = useMutation({
    mutationFn: () => updateUserProfile({ name, location }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      setSavedNotice('Profile saved to database.')
      setTimeout(() => setSavedNotice(null), 3000)
    },
  })

  const handleLogout = async () => {
    await logoutAccount()
    queryClient.clear()
    navigate('/login')
  }

  if (isLoading) {
    return <div className="p-8 text-on-surface-variant">Loading profile...</div>
  }

  if (isError || !user) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-red-800 flex flex-col gap-3 max-w-xl">
        <p className="font-bold">Unable to load profile</p>
        <p className="text-body-sm">{error instanceof Error ? error.message : 'Backend unavailable.'}</p>
        <button
          onClick={() => refetch()}
          className="self-start px-4 py-2 rounded-xl bg-red-700 text-white text-body-sm font-bold"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl max-w-3xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
              Profile & Environmental Preferences
            </h1>
            <span
              className={`font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold ${
                guest
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              {guest ? 'Guest Session' : 'Authenticated Account'}
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant mt-1">
            Manage your persistent profile, default city, and session.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl border border-surface-container bg-surface-container-lowest text-on-surface font-bold text-body-sm hover:bg-surface-container transition"
        >
          {guest ? 'Exit Guest / Sign In' : 'Sign Out'}
        </button>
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
            {!guest && (
              <span className="material-symbols-outlined text-canopy-leaf text-base icon-filled">
                verified
              </span>
            )}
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
          { label: 'Total Verified XP', value: user.xp.toLocaleString() },
          { label: 'Eco Coins', value: `${user.coins} 🪙` },
          { label: 'Active Streak', value: `${user.streakDays} Days 🔥` },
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

      {/* Edit Profile Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateMutation.mutate()
        }}
        className="bg-surface-container-lowest border border-surface-container rounded-2xl p-space-lg shadow-xs flex flex-col gap-4"
      >
        <h3 className="text-headline-sm font-bold text-on-surface">Account Settings</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-bold text-on-surface">Display Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-surface-container bg-surface text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-bold text-on-surface">Default City</span>
            <input
              type="text"
              required
              minLength={2}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-surface-container bg-surface text-on-surface"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-5 py-2.5 rounded-xl bg-canopy-leaf text-white font-bold text-body-sm hover:opacity-95 disabled:opacity-60"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Preferences'}
          </button>
          {savedNotice && <span className="text-body-sm text-canopy-leaf font-bold">{savedNotice}</span>}
          {updateMutation.isError && (
            <span className="text-body-sm text-red-700">
              {updateMutation.error instanceof Error ? updateMutation.error.message : 'Save failed.'}
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
