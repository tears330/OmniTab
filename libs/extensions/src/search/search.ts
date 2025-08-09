/**
 * Search extension search functions
 */

import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'

import { isUrlLike } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import { SearchResultType } from '../core/constants'
import {
  SEARCH_ENGINES,
  SearchActionId,
  SearchActionLabel,
  SearchActionShortcut,
} from './constants'

/**
 * Generate search suggestions for all available search engines
 */
export function generateSearchSuggestions(query: string): SearchResult[] {
  // When query is empty, show all search engines as available options
  if (!query || !query.trim()) {
    return SEARCH_ENGINES.map(engine => ({
      id: `search-${engine.id}-${Date.now()}`,
      title: `Search on ${engine.name}`,
      icon: engine.icon,
      type: SearchResultType.COMMAND,
      metadata: {
        engineId: engine.id,
        engineName: engine.name,
        query: '',
        url: engine.url,
      },
      actions: [
        {
          id: SearchActionId.OPEN,
          label: SearchActionLabel.OPEN_SEARCH,
          primary: true,
          shortcut: SearchActionShortcut.ENTER,
        },
      ],
    }))
  }

  // If the query looks like a URL, don't show search engine suggestions
  if (isUrlLike(query.trim())) {
    return []
  }

  return SEARCH_ENGINES.map(engine => ({
    id: `search-${engine.id}-${Date.now()}`,
    title: `${query} - ${engine.name} Search`,
    icon: engine.icon,
    type: SearchResultType.COMMAND,
    metadata: {
      engineId: engine.id,
      engineName: engine.name,
      query,
      url: `${engine.url}${encodeURIComponent(query)}`,
    },
    actions: [
      {
        id: SearchActionId.OPEN,
        label: SearchActionLabel.OPEN_SEARCH,
        primary: true,
        shortcut: SearchActionShortcut.ENTER,
      },
    ],
  }))
}
