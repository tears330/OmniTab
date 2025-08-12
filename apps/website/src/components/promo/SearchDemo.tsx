import React from 'react'
import { Container, MockInterface } from './shared'
import MockBrowserTab from './shared/MockBrowserTab'
import MockOmniTab from './shared/MockOmniTab'

const SearchDemo: React.FC = () => {
  const mockResults = [
    {
      icon: 'https://github.com/fluidicon.png',
      title: 'dashboard-analytics',
      subtitle: 'github.com/company/dashboard-analytics • Open tab',
      type: 'tab' as const,
      highlighted: true,
    },
    {
      icon: 'https://www.google.com/favicon.ico',
      title: 'Analytics Dashboard - Google Analytics',
      subtitle: 'analytics.google.com/dashboard/overview',
      type: 'tab' as const,
    },
    {
      icon: 'https://static.figma.com/app/icon/1/favicon.png',
      title: 'Dashboard Design System',
      subtitle: 'figma.com/file/dashboard-components',
      type: 'tab' as const,
    },
    {
      icon: 'https://www.notion.so/images/favicon.ico',
      title: 'Dashboard Components - Notion',
      subtitle: 'notion.so/workspace/dashboard-components',
      type: 'tab' as const,
    },
    {
      icon: 'https://vercel.com/favicon.ico',
      title: 'Dashboard Deployment',
      subtitle: 'vercel.com/dashboard/analytics-prod',
      type: 'tab' as const,
    },
  ]

  // Config-driven chaotic tabs
  const chaoticTabs = [
    // Top row
    { id: 'gmail-inbox', children: 'Gmail - Inbox (127)', position: { x: 32, y: 24 }, rotate: 2, color: 'gray' as const, width: 36 },
    { id: 'slack-general', children: 'Slack - #general', position: { x: 176, y: 16 }, rotate: -3, color: 'blue' as const, width: 44 },
    { id: 'figma-design', children: 'Figma - Design System', position: { x: 320, y: 40 }, rotate: 1, color: 'green' as const, width: 40 },
    { id: 'github-prs', children: 'GitHub - Pull Requests', position: { x: 480, y: 8 }, rotate: -2, color: 'gray' as const, width: 48 },
    { id: 'youtube-music', children: 'YouTube - Music', position: { x: 640, y: 48 }, rotate: 3, color: 'red' as const, width: 40 },
    { id: 'notion-projects', children: 'Notion - Projects', position: { x: 800, y: 32 }, rotate: -1, color: 'yellow' as const, width: 44 },
    { id: 'analytics-dashboard', children: 'Analytics Dashboard', position: { x: 960, y: 64 }, rotate: 4, color: 'indigo' as const, width: 40 },

    // Middle row
    { id: 'documentation', children: 'Documentation', position: { x: 48, y: 112 }, rotate: -2, color: 'pink' as const, width: 42 },
    { id: 'vercel-deploy', children: 'Vercel Deploy', position: { x: 208, y: 128 }, rotate: 1, color: 'teal' as const, width: 38 },
    { id: 'stack-overflow', children: 'Stack Overflow', position: { x: 360, y: 96 }, rotate: -3, color: 'orange' as const, width: 40 },
    { id: 'linear-tasks', children: 'Linear - Tasks', position: { x: 520, y: 144 }, rotate: 2, color: 'cyan' as const, width: 36 },
    { id: 'discord-dev', children: 'Discord - Development', position: { x: 680, y: 120 }, rotate: -1, color: 'violet' as const, width: 44 },
    { id: 'aws-console', children: 'AWS Console', position: { x: 840, y: 160 }, rotate: 3, color: 'emerald' as const, width: 38 },
    { id: 'trello-boards', children: 'Trello - Boards', position: { x: 1000, y: 104 }, rotate: -2, color: 'rose' as const, width: 42 },

    // Bottom row
    { id: 'zoom-meeting', children: 'Zoom - Meeting', position: { x: 64, y: 208 }, rotate: 1, color: 'lime' as const, width: 40 },
    { id: 'google-drive', children: 'Google Drive - Folder', position: { x: 280, y: 192 }, rotate: -3, color: 'sky' as const, width: 44 },
    { id: 'spotify-playlist', children: 'Spotify - Playlist', position: { x: 500, y: 224 }, rotate: 2, color: 'amber' as const, width: 36 },
    { id: 'mailchimp-campaign', children: 'Mailchimp - Campaign', position: { x: 720, y: 176 }, rotate: -1, color: 'fuchsia' as const, width: 42 },
    { id: 'jira-dashboard', children: 'Jira - Dashboard', position: { x: 920, y: 240 }, rotate: 4, color: 'stone' as const, width: 38 },
  ]

  return (
    <Container className="screenshot-1280x800">
      {/* Chaotic Tab Background Montage - Config-driven */}
      <div className="absolute top-30 left-5 inset-0 opacity-35">
        {chaoticTabs.map(tab => (
          <MockBrowserTab
            key={tab.id}
            position={tab.position}
            rotate={tab.rotate}
            color={tab.color}
            width={tab.width}
          >
            {tab.children}
          </MockBrowserTab>
        ))}
      </div>

      {/* Vignette Layer - pushes tabs back and enhances text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-5" />

      {/* Balanced layout container */}
      <div className="relative z-10 h-full flex flex-col justify-center items-center px-16 mt-15">
        {/* Hero Text - refined hierarchy */}
        <div className="text-center max-w-5xl mb-16">
          <h2 className="text-8xl font-black leading-[0.85] tracking-[-0.03em] text-white mb-2">
            Find your Tabs
          </h2>
          <h3 className="text-6xl font-medium bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent mb-6">
            Instantly
          </h3>
        </div>

        <MockInterface
          glowColor="purple"
          scale={1.2}
          wrapperClassName="w-[700px] translate-x-8 -translate-y-4"
          rotateZ={-3}
        >
          <MockOmniTab
            query="dashboard"
            results={mockResults}
            darkMode={true}
          />
        </MockInterface>
      </div>
    </Container>
  )
}

export default SearchDemo
