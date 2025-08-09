/**
 * Search extension constants and enums
 */

export const SEARCH_EXTENSION_ID = 'search' as const

export const SEARCH_EXTENSION_NAME = 'Web Search' as const

export const SEARCH_EXTENSION_DESCRIPTION
  = 'Search the web with various search engines' as const

export enum SearchCommandId {
  SEARCH = 'search-web',
}

export enum SearchCommandType {
  SEARCH = 'search',
}

export enum SearchActionId {
  OPEN = 'open',
}

export enum SearchActionLabel {
  OPEN_SEARCH = 'Open Search',
}

export enum SearchActionShortcut {
  ENTER = 'Enter',
}

export const SEARCH_MESSAGES = {
  SEARCH_FAILED: 'Failed to generate search suggestions',
  ACTION_FAILED: 'Action failed',
  UNKNOWN_COMMAND: (commandId: string) => `Unknown command: ${commandId}`,
  UNKNOWN_ACTION: (commandId: string, actionId: string) =>
    `Unknown action: ${commandId} - ${actionId}`,
  SEARCH_OPENED: 'Search opened in new tab',
} as const

export const SEARCH_ALIASES = {
  SEARCH: ['s', 'search'],
} as const

export const SEARCH_PLACEHOLDERS = {
  SEARCH: 'Search the web...',
} as const

// Popular search engines with their search URL patterns
export const SEARCH_ENGINES = [
  {
    id: 'google',
    name: 'Google',
    url: 'https://www.google.com/search?q=',
    icon: 'https://www.google.com/favicon.ico',
  },
  {
    id: 'bing',
    name: 'Bing',
    url: 'https://www.bing.com/search?q=',
    icon: 'https://www.bing.com/favicon.ico',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    url: 'https://duckduckgo.com/?q=',
    icon: 'https://duckduckgo.com/favicon.ico',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com/results?search_query=',
    icon: 'https://www.youtube.com/favicon.ico',
  },
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com/search?q=',
    icon: 'https://github.com/favicon.ico',
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com/search?q=',
    icon: 'https://stackoverflow.com/favicon.ico',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    url: 'https://en.wikipedia.org/w/index.php?search=',
    icon: 'https://en.wikipedia.org/favicon.ico',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    url: 'https://www.amazon.com/s?k=',
    icon: 'https://www.amazon.com/favicon.ico',
  },
] as const
