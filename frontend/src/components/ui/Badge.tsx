import React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'amber' | 'leaf' | 'moss' | 'yellow' | 'surface' | 'error' | 'outline'
  size?: 'sm' | 'md'
  icon?: string
  dot?: boolean
  pulse?: boolean
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'amber',
  size = 'md',
  icon,
  dot = false,
  pulse = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center rounded-full font-bold uppercase tracking-wider transition-colors'

  const sizeStyles = {
    sm: 'text-label-sm px-2 py-0.5 gap-1',
    md: 'text-label-md px-3 py-1 gap-1.5',
  }

  const variantStyles = {
    amber: 'bg-canopy-amber/20 text-on-primary-container border border-canopy-amber/40',
    leaf: 'bg-canopy-leaf/15 text-canopy-leaf border border-canopy-leaf/30',
    moss: 'bg-surface-container text-canopy-moss border border-surface-container-high',
    yellow: 'bg-canopy-yellow/30 text-canopy-moss border border-canopy-yellow/50',
    surface: 'bg-surface-container-high text-on-surface-variant border border-outline-variant/40',
    error: 'bg-error-container text-on-error-container border border-error/20',
    outline: 'border border-outline-variant text-on-surface-variant bg-transparent',
  }

  const dotColor = {
    amber: 'bg-canopy-amber',
    leaf: 'bg-canopy-leaf',
    moss: 'bg-canopy-moss',
    yellow: 'bg-canopy-yellow',
    surface: 'bg-outline',
    error: 'bg-error',
    outline: 'bg-outline',
  }

  return (
    <span className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`} {...props}>
      {dot && (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor[variant]}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor[variant]}`} />
        </span>
      )}
      {icon && (
        <span className="material-symbols-outlined text-[1.1em] icon-filled leading-none">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

export default Badge
