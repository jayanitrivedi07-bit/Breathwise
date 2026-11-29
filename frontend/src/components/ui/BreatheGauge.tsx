import React from 'react'

export interface BreatheGaugeProps {
  aqi: number
  category?: string
  location?: string
  size?: 'sm' | 'md' | 'lg'
  showLabels?: boolean
  className?: string
}

export const BreatheGauge: React.FC<BreatheGaugeProps> = ({
  aqi,
  category,
  location,
  size = 'md',
  showLabels = true,
  className = '',
}) => {
  // Determine standard AQI category and theme color if not explicitly provided
  let computedCategory = category
  let statusColor = '#71951E' // Good (leaf green)
  let statusTextColor = 'text-canopy-leaf'

  if (aqi <= 50) {
    computedCategory = category || 'Good'
    statusColor = '#71951E'
    statusTextColor = 'text-canopy-leaf'
  } else if (aqi <= 100) {
    computedCategory = category || 'Moderate'
    statusColor = '#EDDA5E'
    statusTextColor = 'text-canopy-yellow'
  } else if (aqi <= 150) {
    computedCategory = category || 'Unhealthy for Sensitive Groups'
    statusColor = '#F4BE38'
    statusTextColor = 'text-canopy-amber'
  } else if (aqi <= 200) {
    computedCategory = category || 'Unhealthy'
    statusColor = '#E05D26'
    statusTextColor = 'text-[#E05D26]'
  } else {
    computedCategory = category || 'Hazardous'
    statusColor = '#BA1A1A'
    statusTextColor = 'text-error'
  }

  // Radius and geometry for semicircular SVG arc
  const radius = 80
  const circumference = Math.PI * radius // semicircle
  // 0-300 scale mapped to 0-1
  const normalizedAqi = Math.min(Math.max(aqi, 0), 300)
  const strokeDashoffset = circumference - (normalizedAqi / 300) * circumference

  const dimensionStyles = {
    sm: { width: 140, height: 90, viewBox: '0 0 200 125', textVal: 'text-2xl', textLabel: 'text-xs' },
    md: { width: 220, height: 135, viewBox: '0 0 200 125', textVal: 'text-4xl', textLabel: 'text-sm' },
    lg: { width: 280, height: 170, viewBox: '0 0 200 125', textVal: 'text-5xl', textLabel: 'text-base' },
  }

  const dim = dimensionStyles[size]

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="relative" style={{ width: dim.width, height: dim.height }}>
        <svg
          viewBox={dim.viewBox}
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={`Air Quality Index gauge: ${aqi} — ${computedCategory}${location ? ` in ${location}` : ''}`}
        >
          <defs>
            {/* Smooth Warm Canopy gradient for the AQI arc */}
            <linearGradient id="canopyAqiGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#71951E" />
              <stop offset="35%" stopColor="#EDDA5E" />
              <stop offset="65%" stopColor="#F4BE38" />
              <stop offset="100%" stopColor="#BA1A1A" />
            </linearGradient>
          </defs>

          {/* Background track arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#e4ebd5"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Dynamic indicator arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#canopyAqiGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />

          {/* Pulse dot indicator at end position or center marker */}
          <circle cx="100" cy="100" r="4" fill={statusColor} />
        </svg>

        {/* Central metric readout */}
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
          <span className={`font-black tracking-tight text-on-surface ${dim.textVal}`}>
            {aqi}
          </span>
          <span className="text-label-sm uppercase font-bold text-outline -mt-0.5">
            AQI INDEX
          </span>
        </div>
      </div>

      {showLabels && (
        <div className="mt-2 flex flex-col items-center gap-0.5">
          <span className={`font-bold ${statusTextColor} ${dim.textLabel}`}>
            {computedCategory}
          </span>
          {location && (
            <span className="text-body-sm text-on-surface-variant font-medium">
              {location}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default BreatheGauge
