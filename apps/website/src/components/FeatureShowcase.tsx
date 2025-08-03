import React, { useEffect, useState } from 'react'
import { animationConfig, commands, commandTexts, features, searchTexts } from '../config/features'
import LazyImage from './LazyImage'
import Logo from './Logo'

const FeatureShowcase: React.FC = () => {
  const [typingText, setTypingText] = useState('')
  const [commandText, setCommandText] = useState('')
  const [visibleCommands, setVisibleCommands] = useState<number>(0)

  // Typing animation for third showcase
  useEffect(() => {
    let textIndex = 0
    let charIndex = 0
    let isDeleting = false
    let pauseAfterComplete = false

    const typeInterval = setInterval(() => {
      const currentFullText = searchTexts[textIndex]

      if (pauseAfterComplete) {
        pauseAfterComplete = false
        isDeleting = true
        return
      }

      if (!isDeleting && charIndex <= currentFullText.length) {
        setTypingText(currentFullText.slice(0, charIndex))
        charIndex++
      }
      else if (isDeleting && charIndex >= 0) {
        setTypingText(currentFullText.slice(0, charIndex))
        charIndex--
      }

      if (!isDeleting && charIndex > currentFullText.length) {
        pauseAfterComplete = true
      }
      else if (isDeleting && charIndex === 0) {
        isDeleting = false
        textIndex = (textIndex + 1) % searchTexts.length
      }
    }, animationConfig.typingSpeed)

    return () => clearInterval(typeInterval)
  }, [])

  // Command typing animation for second showcase
  useEffect(() => {
    let textIndex = 0
    let charIndex = 0
    let isDeleting = false
    let pauseAfterComplete = false

    const commandInterval = setInterval(() => {
      const currentFullText = commandTexts[textIndex]

      if (pauseAfterComplete) {
        pauseAfterComplete = false
        isDeleting = true
        return
      }

      if (!isDeleting && charIndex <= currentFullText.length) {
        setCommandText(currentFullText.slice(0, charIndex))
        charIndex++
      }
      else if (isDeleting && charIndex >= 0) {
        setCommandText(currentFullText.slice(0, charIndex))
        charIndex--
      }

      if (!isDeleting && charIndex > currentFullText.length) {
        pauseAfterComplete = true
      }
      else if (isDeleting && charIndex === 0) {
        isDeleting = false
        textIndex = (textIndex + 1) % commandTexts.length
      }
    }, animationConfig.commandTypingSpeed)

    return () => clearInterval(commandInterval)
  }, [])

  // Commands reveal animation
  useEffect(() => {
    const revealInterval = setInterval(() => {
      setVisibleCommands(prev => (prev + 1) % (commands.length + 1))
    }, animationConfig.commandRevealSpeed)

    return () => clearInterval(revealInterval)
  }, [])

  return (
    <section className="py-16 sm:py-24 lg:py-32 relative">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        {features.map((feature, featureIndex) => (
          <div
            key={`feature-${featureIndex}`}
            className={`flex flex-col lg:flex-row items-center gap-8 sm:gap-12 lg:gap-16 ${
              featureIndex < features.length - 1 ? 'mb-20 sm:mb-32 lg:mb-40' : ''
            } ${
              featureIndex % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}
          >
            {/* Mobile-optimized text content */}
            <div className="flex-1 max-w-xl text-center lg:text-left">
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4 sm:mb-6 leading-tight sm:leading-none">
                  {feature.title}
                </h2>

                <p className="text-base sm:text-lg text-white/60 font-light leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>

            {/* Mobile-optimized image container */}
            <div className="flex-1 relative group w-full">
              {/* Mobile-friendly gradient background */}
              <div className="absolute -inset-2 sm:-inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 blur-xl sm:blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

              {/* Browser mockup for first feature only */}
              {featureIndex === 0
                ? (
                    <div className="relative bg-gray-900/50 rounded-xl shadow-2xl overflow-hidden border border-gray-800/50 transform group-hover:scale-[1.02] transition-transform duration-500">
                      {/* Browser header */}
                      <div className="bg-gray-900/80 border-b border-gray-800/50">
                        {/* Tab bar */}
                        <div className="flex items-center px-2 pt-2">
                          {/* Traffic lights */}
                          <div className="flex gap-2 px-3">
                            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                          </div>
                          {/* Tab 1 - Active */}
                          <div className="flex-none bg-gray-800 rounded-t-lg px-4 py-2 mr-1 flex items-center gap-2 min-w-[200px] border-t border-l border-r border-gray-700">
                            <div className="w-4 h-4 bg-gradient-to-br from-blue-400 to-blue-600 rounded-sm flex-none"></div>
                            <span className="text-sm text-gray-200 truncate">Dashboard - OmniTab</span>
                            <div className="w-4 h-4 rounded hover:bg-gray-700 flex items-center justify-center ml-auto">
                              <span className="text-gray-400 text-xs">×</span>
                            </div>
                          </div>
                          {/* Tab 2 */}
                          <div className="flex-none bg-gray-850 rounded-t-lg px-4 py-2 mr-1 flex items-center gap-2 min-w-[180px] opacity-70">
                            <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-green-600 rounded-sm flex-none"></div>
                            <span className="text-sm text-gray-400 truncate">GitHub - omnitab/omni...</span>
                            <div className="w-4 h-4 rounded hover:bg-gray-700 flex items-center justify-center ml-auto">
                              <span className="text-gray-500 text-xs">×</span>
                            </div>
                          </div>
                          {/* Tab 3 */}
                          <div className="flex-none bg-gray-850 rounded-t-lg px-4 py-2 mr-1 flex items-center gap-2 min-w-[160px] opacity-70">
                            <div className="w-4 h-4 bg-gradient-to-br from-purple-400 to-purple-600 rounded-sm flex-none"></div>
                            <span className="text-sm text-gray-400 truncate">Stack Overflow</span>
                            <div className="w-4 h-4 rounded hover:bg-gray-700 flex items-center justify-center ml-auto">
                              <span className="text-gray-500 text-xs">×</span>
                            </div>
                          </div>
                          {/* New tab button */}
                          <div className="flex-none w-8 h-8 rounded hover:bg-gray-800 flex items-center justify-center opacity-60">
                            <span className="text-gray-400">+</span>
                          </div>
                        </div>
                        {/* Navigation bar */}
                        <div className="bg-gray-800 px-4 py-2 flex items-center gap-2">
                          {/* Navigation buttons */}
                          <div className="flex gap-1">
                            <button type="button" className="w-7 h-7 rounded hover:bg-gray-700 flex items-center justify-center text-gray-400">
                              <span className="text-lg">←</span>
                            </button>
                            <button type="button" className="w-7 h-7 rounded hover:bg-gray-700 flex items-center justify-center text-gray-400">
                              <span className="text-lg">→</span>
                            </button>
                            <button type="button" className="w-7 h-7 rounded hover:bg-gray-700 flex items-center justify-center text-gray-400">
                              <span className="text-lg">↻</span>
                            </button>
                          </div>
                          {/* URL bar */}
                          <div className="flex-1 mx-2">
                            <div className="bg-gray-900 rounded-md px-4 py-1.5 text-sm text-gray-300 font-mono flex items-center gap-2">
                              <span className="text-green-500 text-xs">🔒</span>
                              <span>omnitab.app</span>
                            </div>
                          </div>
                          {/* Extensions area */}
                          <div className="flex gap-2">
                            <div className="w-7 h-7 rounded hover:bg-gray-700 flex items-center justify-center">
                              <Logo size={20} />
                            </div>
                            <div className="w-7 h-7 rounded hover:bg-gray-700 flex items-center justify-center text-gray-400">
                              <span>⋮</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Browser content with command panel overlay */}
                      <div className="relative bg-gray-950 overflow-hidden">
                        {/* Simulated background content with blur effect */}
                        <div className="absolute inset-0 bg-gray-900">
                          {/* Mock browser content that will be blurred */}
                          <div className="p-8">
                            {/* Navigation bar */}
                            <div className="flex items-center gap-6 mb-8">
                              <div className="h-8 w-32 bg-gradient-to-r from-indigo-500 to-purple-500 rounded"></div>
                              <div className="h-4 w-20 bg-gray-700 rounded"></div>
                              <div className="h-4 w-24 bg-gray-700 rounded"></div>
                              <div className="h-4 w-16 bg-gray-700 rounded"></div>
                              <div className="ml-auto h-8 w-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"></div>
                            </div>

                            {/* Hero section */}
                            <div className="mb-8">
                              <div className="h-8 w-96 bg-white rounded mb-3"></div>
                              <div className="h-4 w-80 bg-gray-600 rounded mb-2"></div>
                              <div className="h-4 w-72 bg-gray-600 rounded mb-6"></div>
                              <div className="flex gap-4">
                                <div className="h-10 w-32 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-lg"></div>
                                <div className="h-10 w-32 bg-gray-700 rounded-lg"></div>
                              </div>
                            </div>

                            {/* Content grid */}
                            <div className="grid grid-cols-3 gap-6">
                              <div className="space-y-3">
                                <div className="h-32 bg-gradient-to-br from-purple-500/80 to-pink-500/80 rounded-lg"></div>
                                <div className="h-3 w-full bg-gray-700 rounded"></div>
                                <div className="h-3 w-4/5 bg-gray-700 rounded"></div>
                              </div>
                              <div className="space-y-3">
                                <div className="h-32 bg-gradient-to-br from-blue-500/80 to-indigo-600/80 rounded-lg"></div>
                                <div className="h-3 w-full bg-gray-700 rounded"></div>
                                <div className="h-3 w-3/4 bg-gray-700 rounded"></div>
                              </div>
                              <div className="space-y-3">
                                <div className="h-32 bg-gradient-to-br from-indigo-500/80 to-purple-600/80 rounded-lg"></div>
                                <div className="h-3 w-full bg-gray-700 rounded"></div>
                                <div className="h-3 w-5/6 bg-gray-700 rounded"></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Backdrop blur overlay matching OmniTab's effect */}
                        <div className="relative bg-black/30 backdrop-blur-md py-16 px-12">
                          {/* Command panel centered */}
                          <div className="mx-auto" style={{ maxWidth: '600px' }}>
                            <LazyImage
                              src={feature.image}
                              alt={feature.imageAlt}
                              className="w-full h-auto rounded-2xl shadow-2xl"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                : featureIndex === 1
                  ? (
                /* Command showcase */
                      <div className="relative bg-gray-900/50 rounded-2xl shadow-2xl p-12 border border-gray-800/50 transform group-hover:scale-[1.02] transition-transform duration-500">
                        <div className="space-y-6">
                          <div className="text-white/40 text-sm uppercase tracking-wider">Power Commands</div>

                          {/* Mock search input with command typing */}
                          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                            <div className="flex items-center gap-3">
                              <div className="text-gray-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <span className="text-white font-mono">{commandText}</span>
                                <span className="text-white animate-pulse">|</span>
                              </div>
                            </div>
                          </div>

                          {/* Command list with fixed height */}
                          <div className="h-80 overflow-hidden">
                            <div className="space-y-2">
                              {commands.map((command, cmdIndex) => (
                                <div
                                  key={command.name}
                                  className={`flex items-center gap-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700/30 transition-all duration-500 ${
                                    cmdIndex < visibleCommands
                                      ? 'opacity-100 translate-y-0'
                                      : 'opacity-0 translate-y-4'
                                  }`}
                                  style={{
                                    transitionDelay: cmdIndex < visibleCommands ? `${cmdIndex * animationConfig.commandStaggerDelay}ms` : '0ms',
                                  }}
                                >
                                  <div className="w-8 h-8 bg-pink-500/20 rounded-lg flex items-center justify-center text-sm">
                                    {command.icon}
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-white font-medium text-sm">{command.name}</div>
                                    <div className="text-white/50 text-xs">{command.description}</div>
                                  </div>
                                  <div className="text-white/40 text-xs">Command</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  : featureIndex === 2
                    ? (
                  /* Search prefixes showcase */
                        <div className="relative bg-gray-900/50 rounded-2xl shadow-2xl p-12 border border-gray-800/50 transform group-hover:scale-[1.02] transition-transform duration-500">
                          <div className="space-y-6">
                            <div className="text-white/40 text-sm uppercase tracking-wider">Search Prefixes</div>

                            {/* Mock search input with animated typing */}
                            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                              <div className="flex items-center gap-3">
                                <div className="text-gray-400">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                  </svg>
                                </div>
                                <div className="flex-1">
                                  <span className="text-white font-mono">{typingText}</span>
                                  <span className="text-white animate-pulse">|</span>
                                </div>
                              </div>
                            </div>

                            {/* Prefix examples */}
                            <div className="grid grid-cols-3 gap-4">
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-indigo-400 font-mono text-sm mb-1">t </div>
                                <div className="text-white/60 text-sm">Search tabs</div>
                              </div>
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-purple-400 font-mono text-sm mb-1">top </div>
                                <div className="text-white/60 text-sm">Most visited sites</div>
                              </div>
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-pink-400 font-mono text-sm mb-1">h </div>
                                <div className="text-white/60 text-sm">Search history</div>
                              </div>
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-blue-400 font-mono text-sm mb-1">b </div>
                                <div className="text-white/60 text-sm">Search bookmarks</div>
                              </div>
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-green-400 font-mono text-sm mb-1">&gt;</div>
                                <div className="text-white/60 text-sm">Run commands</div>
                              </div>
                              <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
                                <div className="text-yellow-400 font-mono text-sm mb-1">?</div>
                                <div className="text-white/60 text-sm">Show help</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    : (
                  /* Regular image for other features */
                        <LazyImage
                          src={feature.image}
                          alt={feature.imageAlt}
                          className="relative w-full h-auto rounded-2xl shadow-xl transform group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default FeatureShowcase
