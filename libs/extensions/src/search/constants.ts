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

// Default search engine (Google) - others will be available via providers
export const DEFAULT_SEARCH_ENGINE = {
  id: 'google',
  name: 'Google',
  url: 'https://www.google.com/search?q=',
  icon: 'https://www.google.com/favicon.ico',
} as const
