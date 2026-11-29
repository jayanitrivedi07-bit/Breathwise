/**
 * AirQualityPage — Full-Stack Real-Time Atmospheric Intelligence
 * Source of truth: stitch_breathewise_gamified_learning_platform/air_quality_explorer/code.html
 *
 * Integrated with real Open-Meteo Air Quality Live API & Geocoding.
 * Includes live pollutant forensics, 24h forecast, and server mission triggering.
 */

import React, { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchAQI, triggerMissionAction } from '@/services/api'
import type { AQICategory, Pollutant } from '@/types'

const CITY_PRESETS = [
  'Seattle',
  'San Francisco',
  'New York',
  'London',
  'Tokyo',
  'Delhi',
  'Paris',
]

function getCategoryColor(category: AQICategory): {
  bg: string
  text: string
  border: string
  gradient: string
} {
  switch (category) {
    case 'Good':
      return {
        bg: 'bg-leaf-green',
        text: 'text-leaf-green',
        border: 'border-leaf-green/40',
        gradient: 'from-leaf-green to-canopy-deep',
      }
    case 'Moderate':
      return {
        bg: 'bg-warm-amber',
        text: 'text-on-primary-container',
        border: 'border-warm-amber/40',
        gradient: 'from-warm-amber to-amber-600',
      }
    case 'Unhealthy for Sensitive Groups':
      return {
        bg: 'bg-amber-600',
        text: 'text-amber-700',
        border: 'border-amber-500/40',
        gradient: 'from-amber-600 to-orange-700',
      }
    case 'Unhealthy':
      return {
        bg: 'bg-error',
        text: 'text-error',
        border: 'border-error/40',
        gradient: 'from-orange-600 to-red-600',
      }
    case 'Very Unhealthy':
    case 'Hazardous':
      return {
        bg: 'bg-red-800',
        text: 'text-red-800',
        border: 'border-red-900/40',
        gradient: 'from-red-700 to-purple-900',
      }
    default:
      return {
        bg: 'bg-leaf-green',
        text: 'text-leaf-green',
        border: 'border-leaf-green/40',
        gradient: 'from-leaf-green to-canopy-deep',
      }
  }
}

export default function AirQualityPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [selectedCity, setSelectedCity] = useState('Seattle')
  const [searchInput, setSearchInput] = useState('')
  const [selectedPollutant, setSelectedPollutant] = useState<Pollutant | null>(null)

  // Real-time AQI query
  const {
    data: aqi,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['aqi', selectedCity],
    queryFn: () => fetchAQI(selectedCity),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Trigger daily mission 'check_air' action whenever a real AQI is fetched
  useEffect(() => {
    if (aqi) {
      triggerMissionAction('check_air').then(() => {
        queryClient.invalidateQueries({ queryKey: ['quests'] })
        queryClient.invalidateQueries({ queryKey: ['userProfile'] })
      })
    }
  }, [aqi, queryClient])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchInput.trim()) {
      setSelectedCity(searchInput.trim())
      setSearchInput('')
    }
  }

  const categoryStyle = aqi ? getCategoryColor(aqi.category) : getCategoryColor('Good')

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-headline-xl font-extrabold text-on-surface tracking-tight">
              Air Quality Explorer
            </h1>
            <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold">
              Live Open-Meteo
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant mt-1">
            Real-time multi-pollutant telemetry, atmospheric dispersion, and science-backed health guidance.
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search any global city…"
              className="w-full bg-surface-container-lowest border border-surface-container rounded-full pl-9 pr-4 py-2 text-label-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-canopy-amber/40 shadow-xs"
            />
            <span className="material-symbols-outlined text-outline absolute left-3 top-2.5 text-base pointer-events-none">
              search
            </span>
          </form>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center justify-center gap-1.5 bg-surface-container-lowest border border-surface-container px-4 py-2 rounded-full shadow-xs text-on-surface hover:bg-surface-container-low font-label-md text-label-md transition-all disabled:opacity-50"
            title="Refresh live telemetry"
          >
            <span className={`material-symbols-outlined text-canopy-moss text-sm ${isFetching ? 'animate-spin' : ''}`}>
              sync
            </span>
            <span>{isFetching ? 'Syncing…' : 'Sync'}</span>
          </button>
        </div>
      </div>

      {/* Preset City Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-label-sm text-on-surface-variant font-bold uppercase tracking-wider shrink-0">
          Quick Cities:
        </span>
        {CITY_PRESETS.map((city) => (
          <button
            key={city}
            onClick={() => setSelectedCity(city)}
            className={`px-3 py-1 rounded-full text-label-sm font-semibold transition-all shrink-0 ${
              selectedCity.toLowerCase() === city.toLowerCase()
                ? 'bg-canopy-deep text-white shadow-xs'
                : 'bg-surface-container-lowest border border-surface-container text-on-surface hover:bg-surface-container'
            }`}
          >
            {city}
          </button>
        ))}
      </div>

      {/* Hero Master Gauge Card */}
      {isLoading ? (
        <div className="p-8 bg-surface-container-lowest border border-surface-container rounded-2xl animate-pulse flex flex-col items-center justify-center min-h-[220px]">
          <span className="material-symbols-outlined text-4xl text-canopy-moss animate-spin mb-2">
            cyclone
          </span>
          <p className="text-body-md text-on-surface-variant font-medium">
            Fetching atmospheric telemetry for {selectedCity} from Open-Meteo…
          </p>
        </div>
      ) : aqi ? (
        <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest border border-surface-container shadow-md p-space-lg">
          {/* Ambient Warm Canopy Aura */}
          <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-primary-container/15 blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -bottom-24 w-80 h-80 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            {/* Left: Chunky Visual AQI Badge */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row items-center sm:items-start gap-space-lg">
              <div
                className={`relative flex flex-col items-center justify-center p-6 bg-gradient-to-br ${categoryStyle.gradient} text-white rounded-2xl shadow-xl w-44 h-44 shrink-0 transition-transform hover:scale-105 duration-200 border-2 ${categoryStyle.border}`}
              >
                <div className="absolute top-2.5 right-2.5">
                  <span className="material-symbols-outlined text-sun-yellow text-lg icon-filled">
                    verified
                  </span>
                </div>
                <span className="text-label-sm uppercase tracking-widest text-white/90 font-bold">
                  LIVE AQI
                </span>
                <span className="text-display-lg tracking-tighter leading-none my-1 text-white font-extrabold">
                  {aqi.value}
                </span>
                <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-label-sm text-white font-bold">
                  <span className="material-symbols-outlined text-xs">eco</span>
                  <span>{aqi.category}</span>
                </div>
              </div>

              <div className="flex flex-col text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                  <span className="text-label-sm uppercase tracking-wider text-canopy-leaf font-bold">
                    {aqi.location}
                  </span>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-canopy-leaf opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-canopy-leaf" />
                  </span>
                </div>
                <h2 className="text-headline-lg text-on-surface leading-tight font-extrabold">
                  {aqi.category === 'Good'
                    ? 'Pristine Clean Air'
                    : aqi.category === 'Moderate'
                    ? 'Moderate Air Conditions'
                    : 'Cautionary Atmospheric Advisory'}
                </h2>
                <p className="text-body-md text-on-surface-variant mt-2 max-w-sm">
                  {aqi.recommendation ||
                    'Atmospheric conditions are stable. Particulate saturation remains within monitored standards.'}
                </p>

                {/* Sensory Comfort Gauge Visual */}
                <div className="mt-4 flex items-center gap-3">
                  <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full ${categoryStyle.bg} transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(5, (aqi.value / 300) * 100))}%` }}
                      title={`AQI ${aqi.value} / 500 Range`}
                    />
                  </div>
                  <span className="text-label-sm text-on-surface-variant whitespace-nowrap font-medium">
                    AQI {aqi.value} / 500
                  </span>
                </div>

                {/* Honest Telemetry Attribution */}
                <div className="flex items-center gap-2 mt-3 text-label-sm text-outline">
                  <span className="material-symbols-outlined text-xs">info</span>
                  <span>
                    Source: {aqi.source || 'Open-Meteo Air Quality API'} • {aqi.freshness || 'Updated live'}
                  </span>
                </div>
              </div>
            </div>

            {/* Center-Right: Practical Living Recommendations */}
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <div className="text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                Optimal Activity Guide
              </div>

              <div className="flex items-center gap-3 bg-surface-container-low border border-surface-container/60 p-3 rounded-xl hover:bg-surface-container transition-colors">
                <div className="w-9 h-9 rounded-xl bg-secondary-container text-canopy-deep flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">directions_run</span>
                </div>
                <div className="min-w-0">
                  <div className="text-label-md font-bold text-on-surface">Outdoor Cardio & Sports</div>
                  <div className="text-body-sm text-on-surface-variant truncate">
                    {aqi.value <= 50
                      ? 'Ideal. Lung airflow capacity at peak performance.'
                      : aqi.value <= 100
                      ? 'Acceptable for most. Sensitive individuals take pauses.'
                      : 'Reduce intense outdoor exertion.'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-surface-container-low border border-surface-container/60 p-3 rounded-xl hover:bg-surface-container transition-colors">
                <div className="w-9 h-9 rounded-xl bg-primary-container/30 text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">window</span>
                </div>
                <div className="min-w-0">
                  <div className="text-label-md font-bold text-on-surface">Home Cross-Ventilation</div>
                  <div className="text-body-sm text-on-surface-variant truncate">
                    {aqi.value <= 50
                      ? 'Open windows wide. Outdoor air is crisp and pure.'
                      : aqi.value <= 100
                      ? 'Moderate ventilation. Keep closed near heavy traffic.'
                      : 'Keep windows sealed; engage HEPA filtration.'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-surface-container-low border border-surface-container/60 p-3 rounded-xl hover:bg-surface-container transition-colors">
                <div className="w-9 h-9 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">child_friendly</span>
                </div>
                <div className="min-w-0">
                  <div className="text-label-md font-bold text-on-surface">Sensitive & Asthmatic Care</div>
                  <div className="text-body-sm text-on-surface-variant truncate">
                    {aqi.value <= 50
                      ? 'No protective gear or inhaler adjustments required.'
                      : aqi.value <= 100
                      ? 'Carry inhaler as standard precaution.'
                      : 'Wear N95/FFP2 protective mask outdoors.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: AI Quick Consultation Link */}
            <div className="lg:col-span-3 bg-surface-container-low border border-surface-container p-4 rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label-md font-bold text-on-surface">Aero AI Guide</span>
                <span className="material-symbols-outlined text-canopy-amber text-sm icon-filled">
                  smart_toy
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant">
                Have specific health questions regarding {aqi.location}&apos;s air quality today?
              </p>
              <button
                onClick={() => navigate('/companion')}
                className="w-full mt-1 flex items-center justify-center gap-2 bg-canopy-deep text-white px-4 py-2.5 rounded-xl text-label-md font-bold shadow-xs hover:bg-canopy-deep/90 transition-all"
              >
                <span>Ask Aero About This Air</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Educational Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-sm mt-4 mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-label-sm uppercase tracking-wider text-canopy-leaf font-bold">
              PARTICULATE & CHEMICAL BREAKDOWN
            </span>
            <span className="bg-secondary-container text-on-secondary-container text-label-sm px-2 py-0.5 rounded-full font-bold">
              Real Multi-Pollutant Sensors
            </span>
          </div>
          <h2 className="text-headline-lg font-bold text-on-surface mt-1">
            Interactive Pollutant Forensics
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Inspecting airborne molecular concentrations for {aqi?.location || selectedCity}.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-surface-container-lowest border border-surface-container px-3.5 py-1.5 rounded-full shadow-xs">
          <span className="material-symbols-outlined text-canopy-amber text-sm icon-filled">
            stars
          </span>
          <span className="text-label-md text-on-surface font-semibold">
            Daily &ldquo;Check Air&rdquo; quest updated
          </span>
        </div>
      </div>

      {/* Interactive 6-Card Pollutant Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
        {aqi?.pollutants.map((p) => {
          const isSelected = selectedPollutant?.id === p.id
          return (
            <div
              key={p.id}
              onClick={() => setSelectedPollutant(isSelected ? null : p)}
              className={`bg-surface-container-lowest rounded-2xl p-space-md shadow-xs border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-canopy-leaf ring-2 ring-canopy-leaf/30 shadow-md'
                  : 'border-surface-container hover:shadow-md hover:border-canopy-amber/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-secondary-container text-canopy-deep flex items-center justify-center">
                      <span className="material-symbols-outlined text-xl">
                        {p.id === 'pm25'
                          ? 'blur_circular'
                          : p.id === 'pm10'
                          ? 'grain'
                          : p.id === 'o3'
                          ? 'wb_sunny'
                          : p.id === 'no2'
                          ? 'commute'
                          : p.id === 'co'
                          ? 'local_fire_department'
                          : 'factory'}
                      </span>
                    </div>
                    <div>
                      <div className="text-headline-sm font-bold text-on-surface">{p.name}</div>
                      <div className="text-label-sm text-on-surface-variant">
                        {p.id === 'pm25'
                          ? 'Fine Inhalable Particles'
                          : p.id === 'pm10'
                          ? 'Coarse Inhalable Dust'
                          : p.id === 'o3'
                          ? 'Ground-Level Ozone'
                          : p.id === 'no2'
                          ? 'Nitrogen Dioxide'
                          : p.id === 'co'
                          ? 'Carbon Monoxide'
                          : 'Sulfur Dioxide'}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-label-sm font-bold capitalize ${
                      p.level === 'low'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : p.level === 'moderate'
                        ? 'bg-primary-container/40 text-on-primary-container'
                        : 'bg-error/15 text-error'
                    }`}
                  >
                    {p.level}
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-headline-xl font-extrabold text-on-surface">
                    {p.value}
                  </span>
                  <span className="text-label-md text-on-surface-variant font-medium">{p.unit}</span>
                  <span className="text-body-sm text-canopy-leaf ml-auto font-bold">
                    {p.id === 'pm25'
                      ? 'Safe < 15 µg/m³'
                      : p.id === 'pm10'
                      ? 'Safe < 45 µg/m³'
                      : p.id === 'o3'
                      ? 'Safe < 100 µg/m³'
                      : 'Monitored'}
                  </span>
                </div>

                {/* Gauge bar */}
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full ${
                      p.level === 'low'
                        ? 'bg-canopy-leaf'
                        : p.level === 'moderate'
                        ? 'bg-canopy-amber'
                        : 'bg-error'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(10, p.id === 'pm25' ? (p.value / 50) * 100 : (p.value / 100) * 100))}%`,
                    }}
                  />
                </div>

                <p className="text-body-sm text-on-surface-variant">
                  {p.id === 'pm25'
                    ? 'Microscopic particles (< 2.5 µm) that penetrate deep into pulmonary alveoli and the cardiovascular bloodstream.'
                    : p.id === 'pm10'
                    ? 'Inhalable dust, pollen, and roadway particles irritating the respiratory mucosal barrier.'
                    : p.id === 'o3'
                    ? 'Secondary gas formed when nitrogen oxides and VOCs react under solar UV radiation.'
                    : p.id === 'no2'
                    ? 'Emissions from thermal combustion engines and domestic gas heating.'
                    : p.id === 'co'
                    ? 'Incomplete combustion byproduct reducing cellular hemoglobin oxygen affinity.'
                    : 'Industrial fuel combustion byproduct causing atmospheric acidification.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                <span className="text-label-sm text-on-surface-variant font-medium">
                  {p.id === 'pm25' ? 'Diameter: 2.5 µm' : p.id === 'pm10' ? 'Diameter: 10 µm' : 'Gas Phase'}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate('/explore')
                  }}
                  className="inline-flex items-center gap-1 text-label-md text-canopy-leaf hover:text-canopy-deep font-bold transition-colors"
                >
                  <span>Learn Module</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* 24-Hour Forecast Radar */}
      {aqi?.hourlyForecast && aqi.hourlyForecast.length > 0 && (
        <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md border border-surface-container flex flex-col gap-4 mt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-label-sm uppercase tracking-wider text-canopy-leaf font-bold">
                  24-HOUR FORECAST HORIZON
                </span>
                <span className="bg-secondary-container text-on-secondary-container text-label-sm px-2 py-0.5 rounded-full font-bold">
                  Hourly Dispersion
                </span>
              </div>
              <h3 className="text-headline-md font-bold text-on-surface mt-0.5">
                Predictive Atmospheric Trends for {aqi.location}
              </h3>
            </div>
          </div>

          {/* Visual Forecast Bars */}
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-2">
            {aqi.hourlyForecast.slice(0, 12).map((hf, idx) => (
              <div
                key={idx}
                className="bg-surface-container-low border border-surface-container rounded-xl p-2.5 flex flex-col items-center justify-between min-h-[110px]"
              >
                <span className="text-label-sm text-on-surface-variant font-semibold">
                  {hf.time}
                </span>

                <div className="w-full flex items-end justify-center h-12 my-1">
                  <div
                    className={`w-4 rounded-t-sm transition-all ${
                      hf.aqi <= 50
                        ? 'bg-canopy-leaf'
                        : hf.aqi <= 100
                        ? 'bg-canopy-amber'
                        : 'bg-error'
                    }`}
                    style={{ height: `${Math.min(100, Math.max(15, (hf.aqi / 150) * 100))}%` }}
                    title={`AQI ${hf.aqi}`}
                  />
                </div>

                <span className="text-label-sm font-extrabold text-on-surface">
                  {hf.aqi}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
