import React from 'react'
import { HeroText } from './shared'
import DiagonalSplitContainer from './shared/DiagonalSplitContainer'
import MockOmniTab from './shared/MockOmniTab'

const IntegrationDemo: React.FC = () => {
  const mockResults = [
    {
      icon: '🎨',
      title: 'Toggle Theme',
      subtitle: 'Switch between light and dark mode',
      type: 'command' as const,
      highlighted: true,
    },
    {
      icon: '🌓',
      title: 'Auto Theme',
      subtitle: 'Match system preferences',
      type: 'command' as const,
    },
    {
      icon: '☀️',
      title: 'Light Mode',
      subtitle: 'Switch to light theme',
      type: 'command' as const,
    },
    {
      icon: '🌙',
      title: 'Dark Mode',
      subtitle: 'Switch to dark theme',
      type: 'command' as const,
    },
    {
      icon: '⚙️',
      title: 'Theme Settings',
      subtitle: 'Customize appearance',
      type: 'command' as const,
    },
  ]

  return (
    <DiagonalSplitContainer className="screenshot-1280x800">
      {/* Premium layout container */}
      <div className="relative z-10 flex flex-col items-center px-16 pt-28">
        <HeroText title="Intelligent theming everywhere" />

        {/* Dual OmniTab Panels - Mirrored Diagonal Layout */}
        <div className="relative w-full h-96 flex items-center justify-center">
          {/* Light Mode OmniTab on Light Background (bottom-left) */}
          <div className="absolute left-0 bottom-0 z-20">
            <div className="transform scale-95 shadow-2xl">
              <MockOmniTab
                query="> theme"
                results={mockResults}
                darkMode={false}
              />
            </div>
          </div>

          {/* Dark Mode OmniTab on Dark Background (top-right) */}
          <div className="absolute right-0 top-0 z-20">
            <div className="transform scale-95 shadow-2xl">
              <MockOmniTab
                query="> theme"
                results={mockResults}
                darkMode={true}
              />
            </div>
          </div>
        </div>
      </div>
    </DiagonalSplitContainer>
  )
}

export default IntegrationDemo
