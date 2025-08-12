import React from 'react'
import { Container, HeroText, MockInterface } from './shared'
import MockBrowserTab from './shared/MockBrowserTab'
import MockOmniTab from './shared/MockOmniTab'

const SmartGroupDemo: React.FC = () => {
  const mockResults = [
    {
      icon: '🏷️',
      title: 'Group by Domain',
      subtitle: 'Organize tabs by their website domain',
      type: 'command' as const,
      highlighted: true,
    },
    {
      icon: '📅',
      title: 'Group by History',
      subtitle: 'Organize by browsing patterns and recency',
      type: 'command' as const,
    },
    {
      icon: '🔗',
      title: 'Group by Project',
      subtitle: 'Smart grouping based on related content',
      type: 'command' as const,
    },
    {
      icon: '⏰',
      title: 'Group by Time',
      subtitle: 'Organize tabs by when they were opened',
      type: 'command' as const,
    },
    {
      icon: '🎯',
      title: 'Group by Activity',
      subtitle: 'Group based on usage patterns',
      type: 'command' as const,
    },
  ]

  // Grouped Tab Clusters - balanced arrangement around the OmniTab interface
  const tabGroups = [
    // Top clusters - aligned with side clusters
    {
      domain: 'github.com',
      position: { x: 80, y: 120 },
      color: 'gray',
      tabs: [
        { title: 'Pull Requests', offset: { x: 0, y: 0 }, rotate: -2 },
        { title: 'Issues', offset: { x: 8, y: 12 }, rotate: 1 },
        { title: 'Actions', offset: { x: 16, y: 24 }, rotate: -1 },
      ],
    },
    {
      domain: 'google.com',
      position: { x: 1080, y: 110 },
      color: 'blue',
      tabs: [
        { title: 'Analytics', offset: { x: 0, y: 0 }, rotate: 3 },
        { title: 'Search Console', offset: { x: -8, y: 14 }, rotate: -2 },
        { title: 'Drive', offset: { x: -16, y: 28 }, rotate: 1 },
      ],
    },
    // Left side clusters - balanced vertically
    {
      domain: 'figma.com',
      position: { x: 80, y: 280 },
      color: 'green',
      tabs: [
        { title: 'Design System', offset: { x: 0, y: 0 }, rotate: -1 },
        { title: 'Prototypes', offset: { x: 12, y: 10 }, rotate: 2 },
      ],
    },
    {
      domain: 'vercel.com',
      position: { x: 60, y: 450 },
      color: 'purple',
      tabs: [
        { title: 'Dashboard', offset: { x: 0, y: 0 }, rotate: 2 },
        { title: 'Deployments', offset: { x: 14, y: 8 }, rotate: -1 },
      ],
    },
    // Right side clusters - balanced vertically
    {
      domain: 'notion.so',
      position: { x: 1080, y: 270 },
      color: 'yellow',
      tabs: [
        { title: 'Project Docs', offset: { x: 0, y: 0 }, rotate: 1 },
        { title: 'Meeting Notes', offset: { x: -10, y: 16 }, rotate: -2 },
        { title: 'Roadmap', offset: { x: -20, y: 32 }, rotate: 0 },
      ],
    },
    {
      domain: 'slack.com',
      position: { x: 1100, y: 440 },
      color: 'teal',
      tabs: [
        { title: '#general', offset: { x: 0, y: 0 }, rotate: -2 },
        { title: '#dev-team', offset: { x: -12, y: 12 }, rotate: 1 },
      ],
    },
    // Bottom clusters - symmetrically positioned below
    {
      domain: 'discord.com',
      position: { x: 300, y: 620 },
      color: 'indigo',
      tabs: [
        { title: '#dev-chat', offset: { x: 0, y: 0 }, rotate: 1 },
        { title: '#general', offset: { x: 10, y: 8 }, rotate: -2 },
      ],
    },
    {
      domain: 'linear.app',
      position: { x: 700, y: 610 },
      color: 'cyan',
      tabs: [
        { title: 'Sprint Board', offset: { x: 0, y: 0 }, rotate: -1 },
        { title: 'Backlog', offset: { x: -8, y: 12 }, rotate: 2 },
      ],
    },
  ]

  // Connecting lines between grouped tabs - updated for aligned positions
  const connectionLines = [
    // GitHub group connections (top-left, aligned with left column)
    { from: { x: 100, y: 150 }, to: { x: 108, y: 162 }, opacity: 0.3 },
    { from: { x: 108, y: 162 }, to: { x: 116, y: 174 }, opacity: 0.2 },

    // Google group connections (top-right, aligned with right column)
    { from: { x: 1100, y: 140 }, to: { x: 1092, y: 154 }, opacity: 0.3 },
    { from: { x: 1092, y: 154 }, to: { x: 1084, y: 168 }, opacity: 0.2 },

    // Figma group connections (left)
    { from: { x: 100, y: 310 }, to: { x: 112, y: 320 }, opacity: 0.3 },

    // Vercel group connections (left-bottom)
    { from: { x: 80, y: 480 }, to: { x: 94, y: 488 }, opacity: 0.3 },

    // Notion group connections (right)
    { from: { x: 1100, y: 300 }, to: { x: 1090, y: 316 }, opacity: 0.3 },
    { from: { x: 1090, y: 316 }, to: { x: 1080, y: 332 }, opacity: 0.2 },

    // Slack group connections (right-bottom)
    { from: { x: 1120, y: 470 }, to: { x: 1108, y: 482 }, opacity: 0.3 },

    // Discord group connections (bottom-left)
    { from: { x: 320, y: 650 }, to: { x: 330, y: 658 }, opacity: 0.3 },

    // Linear group connections (bottom-right)
    { from: { x: 720, y: 640 }, to: { x: 712, y: 652 }, opacity: 0.3 },
  ]

  return (
    <Container className="screenshot-1280x800">
      {/* Organized Tab Groups - with depth of field blur */}
      <div className="absolute top-50 inset-0 opacity-80">
        {/* Connection lines showing relationships */}
        {connectionLines.map(line => (
          <svg
            key={`line-${line.from.x}-${line.from.y}`}
            className="absolute inset-0 pointer-events-none"
            style={{ opacity: line.opacity }}
          >
            <line
              x1={line.from.x}
              y1={line.from.y}
              x2={line.to.x}
              y2={line.to.y}
              stroke="rgba(139, 92, 246, 0.5)"
              strokeWidth="2"
              strokeDasharray="4,4"
            />
          </svg>
        ))}

        {/* Grouped tabs */}
        {tabGroups.map(group => (
          <div key={group.domain}>
            {/* Domain label */}
            <div
              className="absolute text-xs font-medium text-white/60 px-2 py-1 bg-white/10 rounded-md backdrop-blur-sm"
              style={{
                left: `${group.position.x - 20}px`,
                top: `${group.position.y - 25}px`,
              }}
            >
              {group.domain}
            </div>

            {/* Tabs in this group */}
            {group.tabs.map(tab => (
              <MockBrowserTab
                key={`${group.domain}-${tab.title}`}
                position={{
                  x: group.position.x + tab.offset.x,
                  y: group.position.y + tab.offset.y,
                }}
                rotate={tab.rotate}
                color={group.color as any}
                width={35}
              >
                {tab.title}
              </MockBrowserTab>
            ))}
          </div>
        ))}
      </div>

      {/* Premium layout container */}
      <div className="relative z-10 flex flex-col items-center px-16 pt-28">
        <HeroText
          title="Smart Tab Group"
          subtitle="Intelligent grouping by you want"
        />

        <MockInterface
          glowColor="emerald"
          scale={1.35}
          wrapperClassName="w-[750px] mt-2 mb-[-20px] translate-x-5 -translate-y-4"
          rotateZ={-3}
          className="scale-[0.9]"
        >
          <MockOmniTab
            query="group by dom"
            results={mockResults}
            darkMode={true}
          />
        </MockInterface>
      </div>
    </Container>
  )
}

export default SmartGroupDemo
