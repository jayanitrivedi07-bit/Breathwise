import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-6 text-center px-6">
      <span className="material-symbols-outlined text-8xl text-canopy-amber">sentiment_very_dissatisfied</span>
      <h1 className="text-headline-xl font-bold text-on-surface">Page Not Found</h1>
      <p className="text-body-lg text-on-surface-variant max-w-md">
        Looks like this atmospheric node doesn't exist. Navigate back to cleaner air.
      </p>
      <Link
        to="/"
        className="px-8 py-3.5 bg-canopy-amber text-on-primary-fixed rounded-full font-bold text-label-lg shadow-glow-amber hover:bg-primary-container/90 transition-all"
      >
        Back to BreatheWise
      </Link>
    </div>
  )
}
