import React, { forwardRef } from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: string
  iconPosition?: 'left' | 'right'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      icon,
      iconPosition = 'left',
      id,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="text-label-md font-bold text-on-surface">
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          {icon && iconPosition === 'left' && (
            <span className="material-symbols-outlined absolute left-3.5 text-outline pointer-events-none text-xl leading-none">
              {icon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            className={`w-full bg-surface-container-lowest border rounded-xl py-2.5 px-4 text-body-md text-on-surface placeholder:text-outline transition-all duration-200 outline-none
              ${
                error
                  ? 'border-error focus:ring-2 focus:ring-error/20'
                  : 'border-surface-container-high focus:border-canopy-moss focus:ring-2 focus:ring-canopy-amber/30'
              }
              ${icon && iconPosition === 'left' ? 'pl-11' : ''}
              ${icon && iconPosition === 'right' ? 'pr-11' : ''}
              disabled:opacity-50 disabled:bg-surface-container disabled:cursor-not-allowed
              ${className}`}
            {...props}
          />
          {icon && iconPosition === 'right' && (
            <span className="material-symbols-outlined absolute right-3.5 text-outline pointer-events-none text-xl leading-none">
              {icon}
            </span>
          )}
        </div>
        {error && <span className="text-body-sm text-error font-medium">{error}</span>}
        {!error && hint && <span className="text-body-sm text-outline font-medium">{hint}</span>}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
