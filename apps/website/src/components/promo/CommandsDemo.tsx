import React from 'react'
import { Container, MockInterface } from './shared'
import MockOmniTab from './shared/MockOmniTab'

const CommandsDemo: React.FC = () => {
  const mockResults = [
    {
      icon: '❌',
      title: 'Close Duplicate Tabs',
      subtitle: 'Remove duplicate tabs automatically',
      type: 'command' as const,
      highlighted: true,
    },
    {
      icon: '🗂️',
      title: 'Group Tabs by Domain',
      subtitle: 'Organize tabs by website',
      type: 'command' as const,
    },
    {
      icon: '🧹',
      title: 'Clear Today\'s History',
      subtitle: 'Remove all browsing history from today',
      type: 'command' as const,
    },
    {
      icon: '📋',
      title: 'Copy All Tabs as Markdown',
      subtitle: 'Export tab list in Markdown format',
      type: 'command' as const,
    },
    {
      icon: '⚡',
      title: 'Reload All Tabs',
      subtitle: 'Refresh all open tabs simultaneously',
      type: 'command' as const,
    },
    {
      icon: '🔒',
      title: 'Close Private Tabs',
      subtitle: 'Close all incognito windows',
      type: 'command' as const,
    },
    {
      icon: '🔄',
      title: 'Merge All Windows',
      subtitle: 'Combine tabs from all windows',
      type: 'command' as const,
    },
  ]

  // Floating Command Badges - colorful pills showing breadth of commands
  const floatingBadges = [
    // Top area
    { text: 'Merge Windows', position: { x: 120, y: 80 }, color: 'bg-gradient-to-r from-blue-500 to-cyan-500', rotate: -12, scale: 0.9, blur: 'blur-[0.5px]' },
    { text: 'Clear History', position: { x: 1050, y: 120 }, color: 'bg-gradient-to-r from-red-500 to-pink-500', rotate: 8, scale: 1.1, blur: '' },
    { text: 'Export Bookmarks', position: { x: 180, y: 180 }, color: 'bg-gradient-to-r from-green-500 to-emerald-500', rotate: 15, scale: 0.8, blur: 'blur-[1px]' },
    { text: 'Pin Tabs', position: { x: 980, y: 200 }, color: 'bg-gradient-to-r from-yellow-500 to-orange-500', rotate: -8, scale: 0.9, blur: 'blur-[0.5px]' },

    // Middle area
    { text: 'Mute All Audio', position: { x: 80, y: 320 }, color: 'bg-gradient-to-r from-purple-500 to-violet-500', rotate: 12, scale: 0.85, blur: 'blur-[1px]' },
    { text: 'Open New Session', position: { x: 1100, y: 350 }, color: 'bg-gradient-to-r from-indigo-500 to-blue-500', rotate: -15, scale: 1.05, blur: '' },
    { text: 'Backup Tabs', position: { x: 150, y: 450 }, color: 'bg-gradient-to-r from-teal-500 to-green-500', rotate: 6, scale: 0.9, blur: 'blur-[0.5px]' },

    // Bottom area
    { text: 'Focus Mode', position: { x: 1020, y: 480 }, color: 'bg-gradient-to-r from-pink-500 to-rose-500', rotate: -10, scale: 0.8, blur: 'blur-[1px]' },
    { text: 'Night Mode', position: { x: 90, y: 580 }, color: 'bg-gradient-to-r from-slate-600 to-gray-600', rotate: 18, scale: 0.95, blur: 'blur-[0.5px]' },
    { text: 'Save Session', position: { x: 1080, y: 600 }, color: 'bg-gradient-to-r from-amber-500 to-yellow-500', rotate: -5, scale: 1.0, blur: '' },

    // Additional scattered badges
    { text: 'Quick Search', position: { x: 200, y: 280 }, color: 'bg-gradient-to-r from-cyan-500 to-blue-500', rotate: -20, scale: 0.75, blur: 'blur-[1px]' },
    { text: 'Reload All', position: { x: 950, y: 300 }, color: 'bg-gradient-to-r from-emerald-500 to-teal-500', rotate: 14, scale: 0.85, blur: 'blur-[0.5px]' },
  ]

  return (
    <Container className="screenshot-1280x800">
      {/* Floating Command Badges - replacing empty background */}
      <div className="absolute inset-0 opacity-25">
        {floatingBadges.map(badge => (
          <div
            key={badge.text}
            className={`absolute ${badge.color} ${badge.blur} rounded-full px-4 py-2 text-white text-sm font-medium shadow-lg`}
            style={{
              left: `${badge.position.x}px`,
              top: `${badge.position.y}px`,
              transform: `rotate(${badge.rotate}deg) scale(${badge.scale})`,
            }}
          >
            {badge.text}
          </div>
        ))}
      </div>

      {/* Premium layout container */}
      <div className="relative z-10 flex flex-col items-center px-16 pt-28">
        {/* Hero Text - merged and powerful */}
        <div className="text-center max-w-4xl mb-20">
          <h2 className="text-7xl font-black leading-[0.9] tracking-[-0.02em] text-white mb-8">
            Automate Everything
          </h2>

          {/* Prefix Indicator - active invitation */}
          <div className="inline-flex">
            <div className="bg-black/30 backdrop-blur-sm rounded-full px-8 py-4 border border-white/10">
              <div className="flex items-center gap-4 text-white/70">
                <span className="text-lg font-medium">Type</span>
                <kbd className="px-3 py-2 bg-white/15 rounded-md text-white text-lg font-mono border border-white/10">&gt;</kbd>
                <span className="text-lg font-medium">to discover all available actions</span>
              </div>
            </div>
          </div>
        </div>

        <MockInterface
          glowColor="purple"
          scale={1.2}
          wrapperClassName="w-[750px]"
          className="scale-[0.9]"
        >
          <MockOmniTab
            query="> close dup"
            results={mockResults}
            darkMode={true}
          />
        </MockInterface>
      </div>
    </Container>
  )
}

export default CommandsDemo
