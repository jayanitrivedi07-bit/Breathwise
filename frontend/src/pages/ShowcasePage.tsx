import { useState } from 'react'
import {
  Button,
  Badge,
  Chip,
  Card,
  ProgressBar,
  BreatheGauge,
  Input,
  Avatar,
  Modal,
  Tooltip,
  Skeleton,
  EmptyState,
} from '@/components/ui'

export default function ShowcasePage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedChip, setSelectedChip] = useState('AQI')
  const [inputValue, setInputValue] = useState('')

  return (
    <div className="flex flex-col gap-10 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="amber" icon="palette">Warm Canopy Design System</Badge>
          <Badge variant="leaf" dot pulse>Live Preview</Badge>
        </div>
        <h1 className="text-headline-xl font-black text-on-surface tracking-tight">
          UI Primitives Showcase
        </h1>
        <p className="text-body-lg text-on-surface-variant">
          Reusable, accessible atomic components crafted specifically for BreatheWise.
        </p>
      </div>

      {/* Buttons */}
      <Card variant="lowest" elevation="xs" className="flex flex-col gap-4">
        <h2 className="text-headline-sm font-bold text-on-surface">1. Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon="play_arrow">Primary Action</Button>
          <Button variant="secondary" icon="eco">Leaf Action</Button>
          <Button variant="outline" icon="download">Outline Button</Button>
          <Button variant="tonal" icon="tune">Tonal</Button>
          <Button variant="ghost" icon="close">Ghost</Button>
          <Button variant="destructive" icon="delete">Destructive</Button>
          <Button variant="primary" isLoading>Loading State</Button>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <Button size="sm" variant="primary">Small</Button>
          <Button size="md" variant="primary">Medium (Default)</Button>
          <Button size="lg" variant="primary">Large CTA</Button>
        </div>
      </Card>

      {/* Badges & Chips */}
      <Card variant="lowest" elevation="xs" className="flex flex-col gap-4">
        <h2 className="text-headline-sm font-bold text-on-surface">2. Badges & Chips</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="amber" icon="local_fire_department">14 Days</Badge>
          <Badge variant="leaf" icon="verified">Mastered</Badge>
          <Badge variant="moss" icon="public">Global World</Badge>
          <Badge variant="yellow" icon="diamond">+50 XP</Badge>
          <Badge variant="surface">Level 8</Badge>
          <Badge variant="leaf" dot pulse>Live 32 AQI</Badge>
          <Badge variant="error">High Pollutant</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {['AQI', 'PM2.5', 'Ozone', 'Humidity', 'Pollen'].map((tag) => (
            <Chip
              key={tag}
              active={selectedChip === tag}
              onClick={() => setSelectedChip(tag)}
              icon="filter_alt"
            >
              {tag}
            </Chip>
          ))}
          <Chip removable onRemove={() => alert('Removed')}>Removable Tag</Chip>
        </div>
      </Card>

      {/* Gauges & Progress */}
      <Card variant="lowest" elevation="xs" className="flex flex-col gap-6">
        <h2 className="text-headline-sm font-bold text-on-surface">3. BreatheGauge & Progress Bars</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <BreatheGauge aqi={32} category="Good" location="Seattle, WA" size="sm" />
          <BreatheGauge aqi={84} category="Moderate" location="Denver, CO" size="md" />
          <BreatheGauge aqi={156} category="Unhealthy" location="New Delhi, IN" size="sm" />
        </div>
        <div className="flex flex-col gap-3">
          <ProgressBar value={56} label="Curriculum Track" showLabel variant="leaf" />
          <ProgressBar
            value={75}
            label="Multi-World Progress"
            showLabel
            segments={[
              { value: 40, colorClass: 'bg-canopy-leaf', label: 'World 1 (Mastered)' },
              { value: 20, colorClass: 'bg-canopy-amber', label: 'World 2 (Active)' },
            ]}
          />
        </div>
      </Card>

      {/* Inputs, Avatars & Tooltips */}
      <Card variant="lowest" elevation="xs" className="flex flex-col gap-5">
        <h2 className="text-headline-sm font-bold text-on-surface">4. Inputs, Avatars & Tooltips</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="City Search"
            placeholder="Search air station (e.g. Seattle, Tokyo)..."
            icon="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Input
            label="API Key / Token"
            type="password"
            placeholder="Enter token..."
            icon="lock"
            hint="Stored locally in memory."
          />
        </div>
        <div className="flex items-center gap-6 mt-2">
          <Tooltip content="Guardian Level 8">
            <Avatar name="Alex Miller" size="sm" status="online" />
          </Tooltip>
          <Tooltip content="Streak: 14 Days">
            <Avatar name="Alex Miller" size="md" status="online" ringColor="amber" />
          </Tooltip>
          <Avatar name="Alex Miller" size="lg" status="busy" ringColor="leaf" />
          <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
            Open Test Modal
          </Button>
        </div>
      </Card>

      {/* Skeletons & Empty State */}
      <Card variant="lowest" elevation="xs" className="flex flex-col gap-6">
        <h2 className="text-headline-sm font-bold text-on-surface">5. Skeletons & Empty State</h2>
        <div className="flex flex-col gap-3">
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
          <div className="flex gap-4">
            <Skeleton variant="card" className="h-24 w-1/3" />
            <Skeleton variant="card" className="h-24 w-1/3" />
            <Skeleton variant="card" className="h-24 w-1/3" />
          </div>
        </div>

        <EmptyState
          icon="eco"
          title="No Missions Active"
          description="You have completed all daily air quests for today! Check back tomorrow or explore a new atmospheric world."
          actionLabel="Explore Worlds"
          onAction={() => alert('Navigating to Explore')}
        />
      </Card>

      {/* Interactive Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Warm Canopy Dialog"
      >
        <p className="text-body-md text-on-surface-variant mb-6">
          This accessible modal uses a warm atmospheric backdrop blur, keyboard ESC dismissal, and fits within the BreatheWise visual tokens.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Dismiss</Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>Confirm Action</Button>
        </div>
      </Modal>
    </div>
  )
}
