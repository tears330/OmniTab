/**
 * Search extension search functions using provider pattern
 */

import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'
import type { SearchPreferences } from '../../../../apps/chrome-extension/src/types/settings'

import type { SearchSuggestion } from './providers/base/types'
import { CoreCommandId, SearchResultType } from '../core/constants'
import {
  DEFAULT_SEARCH_ENGINE,
  SearchActionId,
  SearchActionLabel,
  SearchActionShortcut,
} from './constants'
import { searchService } from './services/searchService'

/**
 * Convert provider suggestion to SearchResult format
 */
function createSearchResultFromSuggestion(suggestion: SearchSuggestion): SearchResult {
  return {
    id: suggestion.id,
    title: suggestion.text,
    description: '- Google Search',
    icon: suggestion.providerIcon,
    type: SearchResultType.COMMAND,
    metadata: {
      commandId: CoreCommandId.OPEN_URL,
      url: suggestion.url,
      engineId: suggestion.providerId,
      engineName: suggestion.providerName,
      query: suggestion.query,
    },
    actions: [
      {
        id: SearchActionId.OPEN,
        label: SearchActionLabel.OPEN_SEARCH,
        primary: true,
        shortcut: SearchActionShortcut.ENTER,
      },
    ],
  }
}

/**
 * Generate a deterministic hash for the search result ID
 */
function generateSearchResultId(query: string, url: string): string {
  // Simple hash function for deterministic ID generation
  let hash = 0
  const input = `${query}|${url}`

  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }

  // Convert to positive hex string for deterministic ID
  const hexHash = Math.abs(hash).toString(16)

  return `search-direct-${hexHash}`
}

/**
 * Create a direct search result
 */
function createDirectSearchResult(query: string, url: string, title?: string): SearchResult {
  return {
    id: generateSearchResultId(query, url),
    title: title || query,
    description: '- Google Search',
    icon: DEFAULT_SEARCH_ENGINE.icon,
    type: SearchResultType.COMMAND,
    metadata: {
      commandId: CoreCommandId.OPEN_URL,
      url,
      engineId: DEFAULT_SEARCH_ENGINE.id,
      engineName: DEFAULT_SEARCH_ENGINE.name,
      query,
    },
    actions: [
      {
        id: SearchActionId.OPEN,
        label: SearchActionLabel.OPEN_SEARCH,
        primary: true,
        shortcut: SearchActionShortcut.ENTER,
      },
    ],
  }
}

/**
 * Generate search suggestions using the provider pattern
 */
export async function generateSearchSuggestions(
  query: string,
  preferences: SearchPreferences,
): Promise<SearchResult[]> {
  const trimmedQuery = query?.trim() || ''

  // When query is empty, show default search option
  if (!trimmedQuery) {
    return [
      createDirectSearchResult('', DEFAULT_SEARCH_ENGINE.url, `Search on ${DEFAULT_SEARCH_ENGINE.name}`),
    ]
  }

  try {
    // Get suggestions from search providers
    const suggestions = await searchService.getSearchSuggestions(trimmedQuery, preferences)

    // Convert provider suggestions to SearchResult format
    const searchResults = suggestions.map(createSearchResultFromSuggestion)

    // Always include a direct search option as the first item
    const directSearchUrl = searchService.getDirectSearchUrl(trimmedQuery, preferences)
    const directSearchResult = createDirectSearchResult(trimmedQuery, directSearchUrl)

    // Return direct search option first + suggestions
    return [directSearchResult, ...searchResults]
  }
  catch (error) {
    console.warn('Error generating search suggestions:', error)

    // Fallback: return direct search option only
    const fallbackUrl = `${DEFAULT_SEARCH_ENGINE.url}${encodeURIComponent(trimmedQuery)}`
    return [
      createDirectSearchResult(trimmedQuery, fallbackUrl, `Search for "${trimmedQuery}"`),
    ]
  }
}

/**
 * Generate immediate search result (for progressive enhancement)
 */
export function generateImmediateSearchResult(
  query: string,
  preferences: SearchPreferences,
): SearchResult[] {
  const trimmedQuery = query?.trim() || ''

  // When query is empty, show default search option
  if (!trimmedQuery) {
    return [
      createDirectSearchResult('', DEFAULT_SEARCH_ENGINE.url, `Search on ${DEFAULT_SEARCH_ENGINE.name}`),
    ]
  }

  // Return immediate direct search option
  const directSearchUrl = searchService.getDirectSearchUrl(trimmedQuery, preferences)
  const directSearchResult = createDirectSearchResult(trimmedQuery, directSearchUrl)

  return [directSearchResult]
}
