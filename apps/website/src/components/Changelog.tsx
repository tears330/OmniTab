import { useEffect, useState } from 'react'

interface ChangelogEntry {
  version: string
  date: string
  content: string
}

export function Changelog() {
  const [entries, setEntries] = useState<ChangelogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/changelog.json')
      .then(res => res.json())
      .then((data) => {
        setEntries(data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Failed to load changelog:', error)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="loading loading-spinner loading-lg text-indigo-400"></div>
          <p className="text-gray-400 animate-pulse">Loading changelog...</p>
        </div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-400 text-lg">
          No changelog entries available yet.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-16">
      {entries.map((entry, index) => {
        const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })

        return (
          <article
            key={entry.version}
            className="changelog-entry animate-fadeInUp"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <header className="mb-8 pb-4 border-b border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 sm:gap-6">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                  <h2 className="text-4xl font-bold text-white">
                    <a
                      href={`/changelog/${entry.version}`}
                      className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent hover:from-purple-400 hover:to-pink-400 transition-all duration-300"
                    >
                      v
                      {entry.version}
                    </a>
                  </h2>
                  <time className="text-sm text-gray-400 uppercase tracking-wider">
                    {formattedDate}
                  </time>
                </div>
                <a
                  href={`/changelog/${entry.version}`}
                  className="text-indigo-400 hover:text-purple-400 transition-colors text-sm font-medium self-start sm:self-auto"
                >
                  View Details →
                </a>
              </div>
            </header>

            <div
              className="changelog-content text-gray-200 space-y-4"
              // eslint-disable-next-line react-dom/no-dangerously-set-innerhtml
              dangerouslySetInnerHTML={{
                __html: formatMarkdown(entry.content),
              }}
            />
          </article>
        )
      })}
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
        '<h3 class="text-xl font-semibold mt-8 mb-4 text-white flex items-center gap-3"><span class="w-1 h-6 bg-gradient-to-b from-indigo-400 to-purple-400 rounded-full"></span>$1</h3>',
      )
      .replace(
        /^## (.+)$/gm,
        '<h2 class="text-2xl font-bold mt-10 mb-6 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">$1</h2>',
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
      .replace(/^- (.+)$/gm, '<li class="ml-6 mb-3 text-gray-300">$1</li>')
      // Wrap consecutive list items in ul with custom styling
      .replace(
        /(<li.*<\/li>\n?)+/g,
        match => `<ul class="list-disc marker:text-indigo-400 space-y-2 my-4">${match}</ul>`,
      )
      // Code blocks with dark theme
      .replace(
        /`([^`]+)`/g,
        '<code class="px-2 py-1 bg-white/10 backdrop-blur-sm border border-white/10 rounded text-sm text-indigo-300 font-mono">$1</code>',
      )
      // Line breaks
      .replace(/\n\n/g, '</p><p class="mb-6 text-gray-300 leading-relaxed">')
      // Wrap in paragraph tags
      .replace(/^(.+)$/gm, (match) => {
        if (
          match.includes('<h')
          || match.includes('<ul')
          || match.includes('<li')
        ) {
          return match
        }
        return `<p class="mb-6 text-gray-300 leading-relaxed">${match}</p>`
      })
  )
}
