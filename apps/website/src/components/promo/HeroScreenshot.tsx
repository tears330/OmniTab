import React from 'react'
import { Container, HeroText, MockInterface } from './shared'
import MockOmniTab from './shared/MockOmniTab'

const HeroScreenshot: React.FC = () => {
  const mockResults = [
    {
      icon: '🚀',
      title: 'React Performance Guide',
      subtitle: 'github.com/facebook/react/docs/performance',
      type: 'tab' as const,
      highlighted: true,
    },
    {
      icon: '📖',
      title: 'React Optimization Tips',
      subtitle: 'web.dev/react-performance • Visited 2 hours ago',
      type: 'history' as const,
    },
    {
      icon: '⭐',
      title: 'React DevTools Profiler',
      subtitle: 'reactjs.org/blog/profiler',
      type: 'bookmark' as const,
    },
    {
      icon: 'https://www.google.com/favicon.ico',
      title: 'react performance - Google Search',
      subtitle: '',
      type: 'command' as const,
    },
    {
      icon: 'https://github.com/fluidicon.png',
      title: 'react performance - GitHub Search',
      subtitle: '',
      type: 'command' as const,
    },
    {
      icon: 'https://www.youtube.com/favicon.ico',
      title: 'react performance - YouTube Search',
      subtitle: '',
      type: 'command' as const,
    },
  ]

  return (
    <Container className="screenshot-1280x800">
      {/* Premium layout container */}
      <div className="relative z-10 flex flex-col items-center px-16 pt-28">
        <HeroText title="Your intelligent command center" />

        <MockInterface
          glowColor="indigo"
          wrapperClassName="w-[750px] mt-8 mb-[-40px] translate-x-2 -translate-y-8"
          className="scale-[0.9]"
        >
          <MockOmniTab
            query="react performance"
            results={mockResults}
            darkMode={true}
          />
        </MockInterface>
      </div>
    </Container>
  )
}

export default HeroScreenshot
