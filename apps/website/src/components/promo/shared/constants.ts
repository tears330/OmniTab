import type { FeatureBadge } from './FeatureBadges'

// Default feature badges configuration
export const DEFAULT_FEATURES: FeatureBadge[] = [
  {
    icon: '🔍',
    title: 'Smart Search',
    description: 'Find anything',
  },
  {
    icon: '⌘',
    title: 'Automation',
    description: 'Smart actions',
  },
  {
    icon: '🏷️',
    title: 'Tab Groups',
    description: 'Organize smartly',
  },
  {
    icon: '⌨️',
    title: 'Keyboard First',
    description: 'Lightning fast',
  },
]

// Size configurations
export interface SizeConfig {
  key: string
  label: string
  dimensions: string
  scale: number
  width: number
  height: number
}

export const SCREENSHOT_SIZES: SizeConfig[] = [
  {
    key: 'full',
    label: 'Full Size (1280×800)',
    dimensions: '1280×800',
    scale: 1,
    width: 1280,
    height: 800,
  },
  {
    key: 'webstore',
    label: 'Web Store Preview (593×371)',
    dimensions: '593×371',
    scale: 0.463,
    width: 593,
    height: 371,
  },
]

export const PROMO_TILE_SIZES: SizeConfig[] = [
  {
    key: '440x280',
    label: 'Standard (440×280)',
    dimensions: '440×280',
    scale: 1,
    width: 440,
    height: 280,
  },
  {
    key: '208x133',
    label: 'Small (208×133)',
    dimensions: '208×133',
    scale: 0.47,
    width: 208,
    height: 133,
  },
]
