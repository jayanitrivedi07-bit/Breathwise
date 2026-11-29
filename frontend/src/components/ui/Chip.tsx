import React from 'react'

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  icon?: string
  removable?: boolean
  onRemove?: (e: React.MouseEvent) => void
  size?: 'sm' | 'md'
}

export const Chip: React.FC<ChipProps> = ({
  children,
  active = false,
  icon,
  removable = false,
  onRemove,
  size = 'md',
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center rounded-xl font-label-md transition-all select-none border text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

  const sizeStyles = {
    sm: 'text-label-sm px-2.5 py-1 gap-1.5',
    md: 'text-label-md px-3.5 py-2 gap-2',
  }

  const activeStyles = active
    ? 'bg-canopy-moss text-white border-canopy-moss shadow-sm'
    : 'bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border-surface-container-high shadow-xs'

  return (
    <button
      type="button"
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${activeStyles} ${className}`}
      {...props}
    >
      {icon && (
        <span
          className={`material-symbols-outlined text-[1.15em] leading-none ${
            active ? 'text-canopy-yellow' : 'text-canopy-moss'
          }`}
        >
          {icon}
        </span>
      )}
      <span className="font-medium">{children}</span>
      {removable && (
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation()
            onRemove?.(e)
          }}
          className="material-symbols-outlined text-sm hover:text-error ml-0.5 rounded-full p-0.5"
          aria-label="Remove"
        >
          close
        </span>
      )}
    </button>
  )
}

export default Chip
