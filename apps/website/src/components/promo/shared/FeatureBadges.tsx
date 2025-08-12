import React from 'react'

import { DEFAULT_FEATURES } from './constants'

export interface FeatureBadge {
  icon: string
  title: string
  description: string
}

interface FeatureBadgesProps {
  badges: FeatureBadge[]
  layout?: 'grid' | 'floating'
  className?: string
}

const FeatureBadges: React.FC<FeatureBadgesProps> = ({
  badges = DEFAULT_FEATURES,
  layout = 'grid',
  className = '',
}) => {
  if (layout === 'grid') {
    return (
      <div className={`grid grid-cols-2 gap-x-6 gap-y-4 ${className}`}>
        {badges.map(badge => (
          <div
            key={badge.title}
            className="bg-white/8 backdrop-blur-md rounded-xl border border-white/15 p-5 shadow-lg"
          >
            <div className="flex items-center gap-4">
              <span className="text-white font-bold text-xl">{badge.icon}</span>
              <div>
                <h3 className="text-white font-semibold text-base">{badge.title}</h3>
                <p className="text-white/70 text-xs">{badge.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Floating layout with configurable positions
  const floatingPositions = [
    { top: '15%', left: '8%', transform: 'rotate(-5deg) scale(1.1)' },
    { top: '20%', left: '35%', transform: 'rotate(8deg) scale(1.0)' },
    { bottom: '25%', left: '5%', transform: 'rotate(-8deg) scale(1.15)' },
    { bottom: '20%', left: '28%', transform: 'rotate(12deg) scale(0.95)' },
  ]

  return (
    <>
      {badges.map((badge, index) => {
        const position = floatingPositions[index] || {}
        return (
          <div
            key={badge.title}
            className={`absolute z-20 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6 shadow-2xl ${className}`}
            style={position}
          >
            <div className="flex items-center gap-4">
              <span className="text-white font-bold text-2xl">{badge.icon}</span>
              <div>
                <h3 className="text-white font-semibold text-xl">{badge.title}</h3>
                <p className="text-white/80 text-base">{badge.description}</p>
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

export default FeatureBadges
