import React, { forwardRef } from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'tonal' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  icon?: string
  iconPosition?: 'left' | 'right'
  isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      icon,
      iconPosition = 'left',
      isLoading = false,
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-bold tracking-tight rounded-full transition-all duration-200 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canopy-amber/50 focus-visible:ring-offset-2'

    const sizeStyles = {
      sm: 'text-label-sm px-3.5 py-1.5 gap-1.5',
      md: 'text-label-md px-5 py-2.5 gap-2',
      lg: 'text-label-lg px-7 py-3.5 gap-2.5',
    }

    const variantStyles = {
      primary:
        'bg-canopy-amber text-on-primary-fixed hover:bg-[#e0ac2c] shadow-sm hover:shadow-glow-amber active:translate-y-0.5',
      secondary:
        'bg-canopy-leaf text-white hover:bg-[#608018] shadow-sm hover:shadow-glow-leaf',
      outline:
        'border border-canopy-moss text-canopy-moss hover:bg-surface-container bg-transparent',
      ghost:
        'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low bg-transparent',
      tonal:
        'bg-surface-container-high text-canopy-moss hover:bg-surface-container border border-surface-container-highest/60',
      destructive:
        'bg-error text-white hover:bg-[#9a1414] shadow-sm',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="material-symbols-outlined animate-spin text-[1.125em]">
            progress_activity
          </span>
        ) : (
          icon &&
          iconPosition === 'left' && (
            <span className="material-symbols-outlined text-[1.15em] icon-filled leading-none">
              {icon}
            </span>
          )
        )}
        <span>{children}</span>
        {!isLoading && icon && iconPosition === 'right' && (
          <span className="material-symbols-outlined text-[1.15em] icon-filled leading-none">
            {icon}
          </span>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
