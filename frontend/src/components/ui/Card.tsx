import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'surface' | 'lowest' | 'tinted' | 'interactive'
  elevation?: 'none' | 'xs' | 'sm' | 'warm' | 'floating'
  rounded?: 'DEFAULT' | 'lg' | 'xl' | '2xl'
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'lowest',
  elevation = 'xs',
  rounded = 'xl',
  className = '',
  ...props
}) => {
  const variantStyles = {
    lowest: 'bg-surface-container-lowest border border-surface-container-high/70 text-on-surface',
    surface: 'bg-surface-container-low border border-surface-container-high/60 text-on-surface',
    tinted: 'bg-surface-container border border-surface-container-highest text-on-surface',
    interactive:
      'bg-surface-container-lowest border border-surface-container-high/70 hover:border-canopy-amber/50 hover:shadow-md transition-all duration-200 cursor-pointer text-on-surface',
  }

  const elevationStyles = {
    none: 'shadow-none',
    xs: 'shadow-xs',
    sm: 'shadow-sm',
    warm: 'shadow-warm',
    floating: 'shadow-floating',
  }

  const roundedStyles = {
    DEFAULT: 'rounded-xl',
    lg: 'rounded-2xl',
    xl: 'rounded-2xl md:rounded-3xl',
    '2xl': 'rounded-3xl',
  }

  return (
    <div
      className={`${variantStyles[variant]} ${elevationStyles[elevation]} ${roundedStyles[rounded]} p-space-md ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
