import React from 'react'
import Brand from './shared/Brand'
import { DEFAULT_FEATURES } from './shared/constants'
import Container from './shared/Container'
import FeatureBadges from './shared/FeatureBadges'
import MockOmniTab from './shared/MockOmniTab'

const MarqueePromoTile: React.FC = () => {
  return (
    <Container width={1400} height={560} showBrand={false}>
      {/* Premium Logo & Brand - positioned manually */}
      <div className="absolute top-10 left-10 z-30">
        <Brand size="small" />
      </div>

      {/* Feature Tags - Organized under the title */}
      <div className="absolute top-[50%] left-[5%] z-20 max-w-[42%]">
        <FeatureBadges badges={DEFAULT_FEATURES} layout="grid" />
      </div>

      {/* Left-Right Layout Container */}
      <div className="absolute inset-0 flex items-center">
        {/* Left Side - Promo Text */}
        <div className="flex-1 pl-20 pr-10 z-40">
          <h2 className="-mt-40 text-6xl font-black leading-[0.9] tracking-[-0.02em] text-white drop-shadow-2xl max-w-2xl">
            Your Intelligent
            {' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Command Center</span>
          </h2>
        </div>

        {/* Right Side - UI Panel */}
        <div className="flex-1 flex items-center justify-center pr-20">
          <div
            className="relative z-30"
            style={{ transform: 'perspective(1200px) rotateX(-8deg) rotateY(15deg) scale(1.2)' }}
          >
            {/* Soft glow behind UI panel */}
            <div className="absolute -inset-12 bg-gradient-to-t from-indigo-600/25 via-purple-500/15 to-transparent rounded-3xl blur-2xl"></div>
            <div className="absolute -inset-8 bg-gradient-to-br from-blue-600/20 via-transparent to-pink-600/10 rounded-3xl blur-xl"></div>

            <MockOmniTab
              query="productivity tools"
              results={[
                {
                  icon: '🚀',
                  title: 'GitHub - Productivity Tools Collection',
                  subtitle: 'github.com/awesome/productivity-tools',
                  type: 'tab' as const,
                  highlighted: true,
                },
                {
                  icon: '📈',
                  title: 'Awesome Productivity Tools',
                  subtitle: 'Visited 2 hours ago',
                  type: 'history' as const,
                },
                {
                  icon: '⭐',
                  title: 'Dev Tools & Productivity',
                  subtitle: 'Bookmark folder',
                  type: 'bookmark' as const,
                },
                {
                  icon: '🔧',
                  title: 'Productivity Hacks Guide',
                  subtitle: 'medium.com/productivity-guide',
                  type: 'history' as const,
                },
                {
                  icon: '⚡',
                  title: 'Quick Tools Collection',
                  subtitle: 'Personal bookmarks',
                  type: 'bookmark' as const,
                },
              ]}
              darkMode={true}
            />
          </div>
        </div>
      </div>
    </Container>
  )
}

export default MarqueePromoTile
