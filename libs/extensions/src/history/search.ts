import type { IFuseOptions } from 'fuse.js'
import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'
import Fuse from 'fuse.js'

import { getFaviconUrl } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  HISTORY_LIMITS,
  HistoryActionId,
  HistoryActionLabel,
  HistoryActionShortcut,
  HistoryResultType,
} from './constants'

/**
 * Search browser history using Fuse.js for improved fuzzy matching
 */
export async function searchHistory(
  query: string,
): Promise<chrome.history.HistoryItem[]> {
  return new Promise((resolve) => {
    // Get a larger dataset from Chrome API for local fuzzy search
    const maxResults = query
      ? HISTORY_LIMITS.MAX_RESULTS_WITH_QUERY * 2 // Get more results for better fuzzy matching
      : HISTORY_LIMITS.MAX_RESULTS_WITHOUT_QUERY

    const searchOptions: chrome.history.HistoryQuery = {
      text: '', // Get all history, then filter with Fuse.js
      maxResults,
    }

    // If no search term, limit to recent history
    if (!query) {
      searchOptions.startTime
        = Date.now() - HISTORY_LIMITS.RECENT_HISTORY_DAYS * 24 * 60 * 60 * 1000
    }

    chrome.history.search(searchOptions, (historyItems) => {
      if (!historyItems || !Array.isArray(historyItems)) {
        resolve([])
        return
      }

      // If no query, return recent history sorted by visit time
      if (!query) {
        const sorted = historyItems.sort(
          (a, b) => (b.lastVisitTime || 0) - (a.lastVisitTime || 0),
        )
        resolve(sorted.slice(0, HISTORY_LIMITS.MAX_RESULTS_WITHOUT_QUERY))
        return
      }

      // Configure Fuse.js for history search
      const fuseOptions: IFuseOptions<chrome.history.HistoryItem> = {
        keys: [
          { name: 'title', weight: 2 }, // Title is most important
          { name: 'url', weight: 1 }, // URL is secondary
        ],
        isCaseSensitive: false,
        threshold: 0.5, // More lenient matching for history
        distance: 100,
        minMatchCharLength: 1,
        includeScore: true,
        shouldSort: true,
      }

      // Create Fuse instance and search
      const fuse = new Fuse(historyItems, fuseOptions)
      const fuseResults = fuse.search(query)

      // Extract history items from Fuse results, sort by relevance and visit frequency
      const searchResults = fuseResults
        .map(result => result.item)
        .sort((a, b) => {
          // First sort by visit count (more visits = higher priority)
          const visitCountDiff = (b.visitCount || 0) - (a.visitCount || 0)
          if (visitCountDiff !== 0)
            return visitCountDiff

          // Then sort by last visit time (more recent = higher priority)
          return (b.lastVisitTime || 0) - (a.lastVisitTime || 0)
        })

      resolve(searchResults.slice(0, HISTORY_LIMITS.MAX_RESULTS_WITH_QUERY))
    })
  })
}

/**
 * Convert a history item to a search result
 */
export function historyItemToSearchResult(
  item: chrome.history.HistoryItem,
): SearchResult {
  return {
    id: `history-${item.id}`,
    title: item.title || 'Untitled',
    description: item.url ?? '',
    icon: getFaviconUrl(item.url ?? ''),
    type: HistoryResultType.HISTORY,
    actions: [
      {
        id: HistoryActionId.OPEN,
        label: HistoryActionLabel.OPEN_IN_NEW_TAB,
        shortcut: HistoryActionShortcut.ENTER,
        primary: true,
      },
      {
        id: HistoryActionId.REMOVE,
        label: HistoryActionLabel.REMOVE_FROM_HISTORY,
        shortcut: HistoryActionShortcut.REMOVE,
      },
    ],
    metadata: {
      url: item.url,
      visitCount: item.visitCount,
      lastVisitTime: item.lastVisitTime,
    },
  }
}
