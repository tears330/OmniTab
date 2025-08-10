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
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="py-8 text-center text-gray-500">
        No changelog entries available yet.
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {entries.map((entry) => {
        const formattedDate = new Date(entry.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })

        return (
          <article key={entry.version} className="changelog-entry">
            <header className="mb-6 flex items-baseline gap-4">
              <h2 className="text-primary text-3xl font-bold">
                v
                {entry.version}
              </h2>
              <time className="text-sm text-gray-500">{formattedDate}</time>
            </header>

            <div
              className="prose prose-lg changelog-content max-w-none"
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
  // Basic markdown to HTML conversion
  return (
    markdown
      // Headers
      .replace(
        /^### (.+)$/gm,
        '<h3 class="text-xl font-semibold mt-6 mb-3">$1</h3>',
      )
      .replace(
        /^## (.+)$/gm,
        '<h2 class="text-2xl font-bold mt-8 mb-4">$1</h2>',
      )
      // Bold text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // Italic text
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Links
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener">$1</a>',
      )
      // List items
      .replace(/^- (.+)$/gm, '<li class="ml-4 mb-2">$1</li>')
      // Wrap consecutive list items in ul
      .replace(
        /(<li.*<\/li>\n?)+/g,
        match => `<ul class="list-disc list-inside space-y-1">${match}</ul>`,
      )
      // Code blocks
      .replace(
        /`([^`]+)`/g,
        '<code class="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-sm">$1</code>',
      )
      // Line breaks
      .replace(/\n\n/g, '</p><p class="mb-4">')
      // Wrap in paragraph tags
      .replace(/^(.+)$/gm, (match) => {
        if (
          match.includes('<h')
          || match.includes('<ul')
          || match.includes('<li')
        ) {
          return match
        }
        return `<p class="mb-4">${match}</p>`
      })
  )
}
