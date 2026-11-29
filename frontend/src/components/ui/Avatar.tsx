import React from 'react'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  name?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'busy' | 'offline'
  ringColor?: 'amber' | 'leaf' | 'none'
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'Avatar',
  name,
  size = 'md',
  status,
  ringColor = 'amber',
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-20 h-20 text-xl font-bold',
  }

  const ringStyles = {
    amber: 'ring-2 ring-canopy-amber/40',
    leaf: 'ring-2 ring-canopy-leaf/40',
    none: '',
  }

  const statusSize = {
    sm: 'h-2 w-2 ring-1',
    md: 'h-2.5 w-2.5 ring-2',
    lg: 'h-3.5 w-3.5 ring-2',
    xl: 'h-4 w-4 ring-2',
  }

  const statusColor = {
    online: 'bg-canopy-leaf',
    busy: 'bg-canopy-amber',
    offline: 'bg-outline',
  }

  // Get initials if name is provided and no src
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'BW'

  return (
    <div className={`relative inline-block flex-shrink-0 ${className}`} {...props}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={`rounded-full object-cover bg-surface-container-low ${sizeStyles[size]} ${ringStyles[ringColor]}`}
        />
      ) : (
        <div
          className={`rounded-full bg-canopy-amber/20 text-primary font-bold flex items-center justify-center border border-canopy-amber/40 ${sizeStyles[size]} ${ringStyles[ringColor]}`}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-surface-container-lowest ${statusSize[size]} ${statusColor[status]}`}
        />
      )}
    </div>
  )
}

export default Avatar
