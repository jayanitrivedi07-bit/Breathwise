import React from 'react'
import { Button } from './Button'

export interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'spa',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 md:p-12 text-center bg-surface-container-lowest border border-surface-container-high rounded-2xl md:rounded-3xl shadow-xs max-w-lg mx-auto ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-canopy-amber/20 border border-canopy-amber/40 flex items-center justify-center text-primary mb-4 shadow-sm">
        <span className="material-symbols-outlined text-3xl icon-filled">{icon}</span>
      </div>
      <h3 className="text-headline-sm font-bold text-on-surface tracking-tight mb-1.5">
        {title}
      </h3>
      <p className="text-body-md text-on-surface-variant max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
