import React from 'react'

export interface ProgressBarProps {
  value: number
  max?: number
  variant?: 'leaf' | 'amber' | 'multi' | 'gradient'
  size?: 'sm' | 'md' | 'lg'
  segments?: Array<{ value: number; colorClass: string; label?: string }>
  showLabel?: boolean
  label?: string
  className?: string
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  variant = 'leaf',
  size = 'md',
  segments,
  showLabel = false,
  label,
  className = '',
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  }

  const singleColorClasses = {
    leaf: 'bg-canopy-leaf',
    amber: 'bg-canopy-amber',
    multi: 'bg-canopy-leaf',
    gradient: 'bg-gradient-to-r from-canopy-leaf via-canopy-yellow to-canopy-amber',
  }

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-label-sm font-semibold text-on-surface-variant">
          <span>{label}</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div
        className={`w-full ${sizeClasses[size]} bg-surface-container rounded-full overflow-hidden flex shadow-inner`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        {segments && segments.length > 0 ? (
          <>
            {segments.map((seg, idx) => {
              const segPct = Math.min(Math.max((seg.value / max) * 100, 0), 100)
              return (
                <div
                  key={idx}
                  className={`h-full ${seg.colorClass} transition-all duration-500`}
                  style={{ width: `${segPct}%` }}
                  title={seg.label}
                />
              )
            })}
            <div className="h-full bg-surface-container-high flex-1" />
          </>
        ) : (
          <div
            className={`h-full ${singleColorClasses[variant]} rounded-full transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>
    </div>
  )
}

export default ProgressBar
