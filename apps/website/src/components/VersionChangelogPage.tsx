import React from 'react'

import AnimatedBackground from './AnimatedBackground'
import Footer from './Footer'
import Navigation from './Navigation'

interface ChangelogEntry {
  version: string
  date: string
  content: string
}

interface VersionChangelogPageProps {
  entry: ChangelogEntry
}

const VersionChangelogPage: React.FC<VersionChangelogPageProps> = ({ entry }) => {
  const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />

      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-28 pb-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center animate-fadeInUp">
            <div className="flex items-center justify-center gap-4 mb-6">
              <a
                href="/changelog"
                className="text-gray-400 hover:text-white transition-colors text-sm uppercase tracking-wider"
              >
                ← Back to Changelog
              </a>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Version
                {' '}
                {entry.version}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              Released on
              {' '}
              {formattedDate}
            </p>
          </div>
        </div>
      </section>

      {/* Version Content */}
      <section className="relative pb-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 shadow-2xl animate-fadeInUp animation-delay-200">
            <div
              className="version-content text-gray-200 space-y-6"
              dangerouslySetInnerHTML={{
                __html: formatMarkdown(entry.content),
              }}
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function formatMarkdown(markdown: string): string {
  // Enhanced markdown to HTML conversion with better styling
  return (
    markdown
      // Headers with gradient styling
      .replace(
        /^### (.+)$/gm,
        '<h3 class="text-2xl font-semibold mt-8 mb-6 text-white flex items-center gap-3"><span class="w-1 h-8 bg-gradient-to-b from-indigo-400 to-purple-400 rounded-full"></span>$1</h3>',
      )
      .replace(
        /^## (.+)$/gm,
        '<h2 class="text-3xl font-bold mt-10 mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">$1</h2>',
      )
      // Bold text
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      // Italic text
      .replace(/\*(.+?)\*/g, '<em class="text-gray-300">$1</em>')
      // Links with hover effects
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" class="text-indigo-400 hover:text-purple-400 transition-colors underline decoration-dotted underline-offset-2" target="_blank" rel="noopener">$1</a>',
      )
      // List items with better spacing
      .replace(/^- (.+)$/gm, '<li class="ml-6 mb-4 text-gray-300 text-lg">$1</li>')
      // Wrap consecutive list items in ul with custom styling
      .replace(
        /(<li.*<\/li>\n?)+/g,
        match => `<ul class="list-disc marker:text-indigo-400 space-y-3 my-6">${match}</ul>`,
      )
      // Code blocks with dark theme
      .replace(
        /`([^`]+)`/g,
        '<code class="px-3 py-1 bg-white/10 backdrop-blur-sm border border-white/10 rounded text-sm text-indigo-300 font-mono">$1</code>',
      )
      // Line breaks
      .replace(/\n\n/g, '</p><p class="mb-6 text-gray-300 leading-relaxed text-lg">')
      // Wrap in paragraph tags
      .replace(/^(.+)$/gm, (match) => {
        if (
          match.includes('<h')
          || match.includes('<ul')
          || match.includes('<li')
        ) {
          return match
        }
        return `<p class="mb-6 text-gray-300 leading-relaxed text-lg">${match}</p>`
      })
  )
}

export default VersionChangelogPage
