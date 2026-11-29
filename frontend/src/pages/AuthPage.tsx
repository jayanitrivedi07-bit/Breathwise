import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchAuthStatus,
  loginAccount,
  registerAccount,
  createGuestSession,
} from '@/services/api'

export default function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const isRegister = location.pathname === '/register'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const { data: authStatus } = useQuery({
    queryKey: ['authStatus'],
    queryFn: fetchAuthStatus,
    retry: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)

    try {
      if (isRegister) {
        const res = await registerAccount(email, password, fullName)
        if (res.email_confirmation_required) {
          setNotice('Account created! Please check your email to confirm your address, then sign in.')
          return
        }
      } else {
        await loginAccount(email, password)
      }
      await queryClient.invalidateQueries()
      navigate('/home')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGuestContinue = async () => {
    setError(null)
    setSubmitting(true)
    try {
      await createGuestSession()
      await queryClient.invalidateQueries()
      navigate('/home')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start guest session.')
    } finally {
      setSubmitting(false)
    }
  }

  const supabaseReady = authStatus?.supabase_configured ?? true

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-surface-container-lowest border border-surface-container rounded-3xl p-8 shadow-sm flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-on-surface font-extrabold text-xl">
            <span className="material-symbols-outlined text-canopy-leaf icon-filled">eco</span>
            BreatheWise
          </Link>
          <span className="text-label-sm font-bold px-3 py-1 rounded-full bg-surface-container text-on-surface-variant">
            {isRegister ? 'Create Account' : 'Sign In'}
          </span>
        </div>

        <div>
          <h1 className="text-headline-lg font-extrabold text-on-surface tracking-tight">
            {isRegister ? 'Join BreatheWise' : 'Welcome Back'}
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            {isRegister
              ? 'Save your air quality checks, lessons, and daily streaks.'
              : 'Sign in to access your persistent atmospheric progress.'}
          </p>
        </div>

        {!supabaseReady && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-body-sm">
            <strong>Supabase Auth not configured:</strong> Set{' '}
            <code className="font-mono text-xs">SUPABASE_URL</code> and{' '}
            <code className="font-mono text-xs">SUPABASE_ANON_KEY</code> in{' '}
            <code className="font-mono text-xs">backend/.env</code> to enable email accounts.
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-body-sm" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-body-sm">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-bold text-on-surface">Full Name</span>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Miller"
                className="px-4 py-2.5 rounded-xl border border-surface-container bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-canopy-leaf"
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-bold text-on-surface">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="px-4 py-2.5 rounded-xl border border-surface-container bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-canopy-leaf"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-bold text-on-surface">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="px-4 py-2.5 rounded-xl border border-surface-container bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-canopy-leaf"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-canopy-leaf text-white font-bold hover:opacity-95 disabled:opacity-60 transition"
          >
            {submitting
              ? 'Please wait...'
              : isRegister
              ? 'Create Account'
              : 'Sign In'}
          </button>
        </form>

        {authStatus?.guest_mode_enabled !== false && (
          <div className="pt-2 border-t border-surface-container flex flex-col gap-2">
            <button
              type="button"
              onClick={handleGuestContinue}
              disabled={submitting}
              className="w-full py-2.5 rounded-xl border border-surface-container bg-surface-container-low text-on-surface font-bold text-body-sm hover:bg-surface-container transition"
            >
              Continue in Guest Mode (Unauthenticated)
            </button>
            <p className="text-xs text-on-surface-variant text-center">
              Guest mode is separate from authenticated accounts and stores a local session token.
            </p>
          </div>
        )}

        <p className="text-body-sm text-center text-on-surface-variant">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="text-canopy-moss font-bold hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to BreatheWise?{' '}
              <Link to="/register" className="text-canopy-moss font-bold hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
