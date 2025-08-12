import React from 'react'

// Define extension types locally to avoid import issues
interface ResultAction {
  id: string
  label: string
  shortcut?: string
  primary?: boolean
}

interface SearchResult {
  id: string
  title: string
  description?: string
  icon?: string
  actions: ResultAction[]
  type: string
  metadata?: Record<string, unknown>
}

interface MockOmniTabProps {
  query?: string
  results?: SearchResult[]
  showWelcome?: boolean
  darkMode?: boolean
}

// Convert simple result format to SearchResult format
function convertToSearchResult(simpleResult: {
  icon: string
  title: string
  subtitle: string
  type: 'tab' | 'history' | 'bookmark' | 'command'
  highlighted?: boolean
}, index: number): SearchResult {
  return {
    id: `${simpleResult.type}-${index}`,
    title: simpleResult.title,
    description: simpleResult.subtitle,
    icon: simpleResult.icon,
    type: simpleResult.type,
    actions: [
      {
        id: 'primary',
        label: simpleResult.type === 'tab' ? 'Switch to tab' : 'Open',
        primary: true,
        shortcut: 'Enter',
      },
      ...(simpleResult.type !== 'command'
        ? [{
            id: 'secondary',
            label: 'More actions',
            shortcut: '⌘K',
          }]
        : []),
    ],
  }
}

// Backup props interface for legacy usage
interface LegacyMockOmniTabProps {
  query?: string
  results?: Array<{
    icon: string
    title: string
    subtitle: string
    type: 'tab' | 'history' | 'bookmark' | 'command'
    highlighted?: boolean
  }>
  showWelcome?: boolean
  darkMode?: boolean
}

// SearchInput matching real component exactly with fake cursor
const MockSearchInput: React.FC<{
  value: string
  placeholder?: string
}> = ({ value, placeholder = 'Search tabs, history, and bookmarks...' }) => {
  return (
    <div className="mx-3 flex items-center rounded-lg px-3 py-3.5">
      <div className="w-full relative flex items-center">
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          className="w-full border-0 bg-transparent text-lg text-gray-900 placeholder-gray-400 focus:outline-none dark:text-gray-100 dark:placeholder-gray-500"
          autoComplete="off"
          spellCheck={false}
          readOnly
        />
        {/* Fake blinking cursor */}
        <div className="absolute left-0 flex items-center pointer-events-none">
          <span className="text-lg text-gray-900 dark:text-gray-100">{value}</span>
          <div className="w-0.5 h-5 bg-indigo-500 ml-0.5 animate-pulse"></div>
        </div>
      </div>
    </div>
  )
}

// Enhanced ResultItem based on real component
const MockResultItem: React.FC<{
  result: SearchResult
  isSelected: boolean
}> = ({ result, isSelected }) => {
  const getTypeLabel = (type: string): string => {
    switch (type) {
      case 'tab': return 'Tab'
      case 'history': return 'History'
      case 'bookmark': return 'Bookmark'
      case 'command': return 'Command'
      default: return type.charAt(0).toUpperCase() + type.slice(1)
    }
  }

  const isEmoji = (str: string): boolean => {
    const emojiRegex = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)$/u
    return emojiRegex.test(str)
  }

  return (
    <div
      className={`group mx-3 mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition-colors duration-150 ${
        isSelected
          ? 'bg-gray-200/50 dark:bg-white/10'
          : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
      }`}
    >
      {/* Icon */}
      <div className="flex-shrink-0">
        <div className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-md">
          {!result.icon && (
            <div className="h-full w-full rounded bg-gray-300 dark:bg-gray-600" />
          )}
          {result.icon && isEmoji(result.icon) && (
            <span className="text-lg font-bold leading-none">
              {result.icon}
            </span>
          )}
          {result.icon && !isEmoji(result.icon) && (
            <img
              src={result.icon}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {result.title}
          </span>
          {result.description && (
            <span className="min-w-0 flex-shrink truncate text-xs text-gray-500 dark:text-gray-400">
              {result.description}
            </span>
          )}
        </div>
      </div>

      {/* Type */}
      <div className="flex-shrink-0">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {getTypeLabel(result.type)}
        </span>
      </div>
    </div>
  )
}

// Enhanced ResultsList based on real component
const MockResultsList: React.FC<{
  results: SearchResult[]
  selectedIndex: number
}> = ({ results, selectedIndex }) => {
  return (
    <div className="scrollbar-thin scrollbar-track-gray-900 scrollbar-thumb-gray-700 max-h-[400px] min-h-[300px] overflow-y-auto overflow-x-hidden pb-2">
      {results.map((result, index) => (
        <MockResultItem
          key={result.id}
          result={result}
          isSelected={index === selectedIndex}
        />
      ))}
    </div>
  )
}

// Enhanced KeyboardShortcut based on real component
const MockKeyboardShortcut: React.FC<{
  keys: string | string[]
  label: string
}> = ({ keys, label }) => {
  const keyArray = Array.isArray(keys) ? keys : [keys]

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {keyArray.map(key => (
          <kbd
            key={key}
            className="px-1.5 py-0.5 text-xs font-medium rounded bg-gray-200 border border-gray-300 text-gray-700 shadow-sm dark:bg-white/10 dark:border-white/20 dark:text-gray-300"
          >
            {key}
          </kbd>
        ))}
      </div>
      <span className="text-xs font-medium">{label}</span>
    </div>
  )
}

// Enhanced StatusBar based on real component
const MockStatusBar: React.FC<{
  resultCount: number
  selectedIndex: number
  selectedResult?: SearchResult
}> = ({ resultCount, selectedIndex, selectedResult }) => {
  const getShortcuts = () => {
    const shortcuts: Array<{ keys: string[], label: string }> = []

    if (selectedResult) {
      if (selectedResult.type === 'command') {
        shortcuts.push({ keys: ['Enter'], label: 'select' })
      }
      else {
        shortcuts.push({
          keys: ['Enter'],
          label: selectedResult.type === 'tab' ? 'switch to tab' : 'select',
        })
        shortcuts.push({ keys: ['⌘', 'K'], label: 'actions' })
      }
    }
    else {
      shortcuts.push({ keys: ['Enter'], label: 'select' })
    }

    return shortcuts
  }

  return (
    <div className="px-3 py-2.5 text-xs text-gray-500 border-t border-gray-200/50 dark:border-gray-700/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {resultCount > 0 && selectedIndex >= 0 && (
            <span className="font-medium">{`${selectedIndex + 1} of ${resultCount}`}</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {getShortcuts().map(({ keys, label }, shortcutIndex) => (
            <React.Fragment key={`shortcut-${label}-${keys.join('-')}`}>
              {shortcutIndex > 0 && (
                <span className="text-xs text-gray-400 dark:text-gray-600">
                  |
                </span>
              )}
              <MockKeyboardShortcut
                keys={keys}
                label={label}
              />
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}

// Enhanced WelcomeContent based on real component
const MockWelcomeContent: React.FC<{
  query: string
}> = ({ query: _ }) => {
  return (
    <div className="opacity-100 transition-all duration-700 ease-out">
      <div className="relative px-8 py-12">
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-light tracking-tight text-gray-900 dark:text-white">
            Welcome to
            {' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-semibold text-transparent dark:from-blue-400 dark:to-purple-400">
              OmniTab
            </span>
          </h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Your intelligent command center for Chrome
          </p>
        </div>

        <div className="mx-auto mb-12 grid max-w-2xl grid-cols-3 gap-4">
          <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
            <div className="mb-2 text-2xl">🔍</div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Smart Search
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              Instant results
            </p>
          </div>

          <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
            <div className="mb-2 text-2xl">⚡</div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Lightning Fast
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              Keyboard first
            </p>
          </div>

          <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
            <div className="mb-2 text-2xl">🎯</div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Precise Control
            </h3>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              Power commands
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Component that accepts both legacy and new formats
const MockOmniTab: React.FC<MockOmniTabProps | LegacyMockOmniTabProps> = (props) => {
  const { query = '', showWelcome = false, darkMode = true } = props
  let results: SearchResult[] = []

  // Handle legacy format conversion
  if ('results' in props && props.results) {
    if (props.results.length > 0 && 'actions' in props.results[0]) {
      // Already SearchResult format
      results = props.results as SearchResult[]
    }
    else {
      // Convert legacy format to SearchResult
      results = (props.results as any[]).map((result, index) =>
        convertToSearchResult(result, index),
      )
    }
  }

  // Ensure first item is always selected (0) for consistent display
  const selectedIndex = results.length > 0 ? 0 : -1

  // Mark first item as highlighted for proper display
  if (results.length > 0 && 'highlighted' in results[0]) {
    results.forEach((result, index) => {
      (result as any).highlighted = index === 0
    })
  }

  return (
    <div
      className={`relative overflow-visible backdrop-blur-xl shadow-2xl ring-1 rounded-xl ${
        darkMode
          ? 'bg-gray-900/95 ring-white/10'
          : 'bg-white/95 ring-gray-300/50'
      }`}
      data-theme={darkMode ? 'dark' : 'light'}
    >
      <MockSearchInput
        value={query}
        placeholder={
          showWelcome
            ? 'Search tabs, history, and bookmarks...'
            : 'Search anything...'
        }
      />

      {/* Welcome State */}
      {showWelcome && <MockWelcomeContent query={query} />}

      {/* Search Results */}
      {results.length > 0 && !showWelcome && (
        <MockResultsList
          results={results}
          selectedIndex={selectedIndex}
        />
      )}

      {/* Status Bar */}
      {results.length > 0 && !showWelcome && (
        <MockStatusBar
          resultCount={results.length}
          selectedIndex={selectedIndex}
          selectedResult={results[selectedIndex]}
        />
      )}
    </div>
  )
}

export default MockOmniTab
