import type { JSX } from 'react'
import { useState } from 'react'

import PageHeader from '../components/PageHeader'

import Content from '../content/Content'
import useSettings from '../hooks/useSettings'
import useTheme from '../hooks/useTheme'
import AboutCard from './components/AboutCard'
import ExtensionsCard from './components/ExtensionsCard'
import InfoCard from './components/InfoCard'
import ShortcutCard from './components/ShortcutCard'
import Sidebar from './components/Sidebar'
import ThemeCard from './components/ThemeCard'
import ViewModeCard from './components/ViewModeCard'

export default function Options(): JSX.Element {
  const { theme, changeTheme } = useTheme()
  const { viewMode, changeViewMode } = useSettings()
  const [activeCategory, setActiveCategory] = useState('general')

  const openKeyboardShortcuts = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://extensions/shortcuts' })
    }
  }

  const renderContent = () => {
    switch (activeCategory) {
      case 'general':
        return (
          <div className="space-y-6">
            <ShortcutCard onOpenSettings={openKeyboardShortcuts} />
            <ThemeCard theme={theme} onChangeTheme={changeTheme} />
            <ViewModeCard
              viewMode={viewMode}
              onChangeViewMode={changeViewMode}
            />
            <InfoCard />
          </div>
        )
      case 'extensions':
        return <ExtensionsCard />
      case 'about':
        return <AboutCard />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      <PageHeader
        title="OmniTab Settings"
        subtitle="Configure your tab management experience"
      />

      {/* Main Content */}
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="flex gap-8">
          {/* Left Sidebar */}
          <Sidebar
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />

          {/* Right Content */}
          <div className="min-w-0 flex-1">{renderContent()}</div>
        </div>
      </div>
      <Content />
    </div>
  )
}
