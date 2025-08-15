/**
 * Utility class for processing and sorting search results
 */

import type { SearchResult } from '../../types/extension'
import {
  BookmarkResultType,
  HistoryResultType,
  SearchResultType,
  TabResultType,
  TopSitesResultType,
} from '@omnitab/extensions'
import { uniqBy } from 'es-toolkit'

export class SearchResultProcessor {
  /**
   * Type priority mapping for sorting (lower number = higher priority)
   */
  private static getTypePriority(type: string): number {
    switch (type.toLowerCase()) {
      case TabResultType.TAB:
        return 2
      case HistoryResultType.HISTORY:
        return 3
      case BookmarkResultType.BOOKMARK:
        return 4
      case TopSitesResultType.TOP_SITE:
        return 5
      case SearchResultType.COMMAND:
        return 6 // Commands have lower priority
      default:
        return 7 // Unknown types get lowest priority
    }
  }

  /**
   * Deduplicates Tab, History, and Bookmark results by description (URL)
   * Keeps the highest priority result for each unique description
   */
  static deduplicateByDescription(results: SearchResult[]): SearchResult[] {
    // Type priority mapping (lower number = higher priority)
    const getTypePriority = (type: string): number => {
      switch (type.toLowerCase()) {
        case TabResultType.TAB:
          return 1
        case HistoryResultType.HISTORY:
          return 2
        case BookmarkResultType.BOOKMARK:
          return 3
        default:
          return 4 // Other types get lower priority
      }
    }

    // Types that should be deduplicated by description
    const deduplicateTypes = new Set([
      TabResultType.TAB.toLowerCase(),
      HistoryResultType.HISTORY.toLowerCase(),
      BookmarkResultType.BOOKMARK.toLowerCase(),
    ])

    // Separate results into two groups
    const toDeduplicateResults: SearchResult[] = []
    const otherResults: SearchResult[] = []

    for (const result of results) {
      if (deduplicateTypes.has(result.type.toLowerCase())) {
        toDeduplicateResults.push(result)
      }
      else {
        otherResults.push(result)
      }
    }

    // Deduplicate by description, keeping highest priority
    const descriptionMap = new Map<string, SearchResult>()

    for (const result of toDeduplicateResults) {
      const description = result.description || ''
      if (!description)
        continue // Skip empty descriptions

      const existingResult = descriptionMap.get(description)

      if (existingResult) {
        // Compare priorities and keep the higher priority one
        const existingPriority = getTypePriority(existingResult.type)
        const currentPriority = getTypePriority(result.type)

        if (currentPriority < existingPriority) {
          // Current result has higher priority (lower number), replace
          descriptionMap.set(description, result)
        }
        // Otherwise, keep the existing one
      }
      else {
        // First occurrence of this description
        descriptionMap.set(description, result)
      }
    }

    // Combine deduplicated results with other results
    return [...otherResults, ...Array.from(descriptionMap.values())]
  }

  /**
   * Processes and sorts search results with deduplication
   */
  static processAndSort(results: SearchResult[]): SearchResult[] {
    // First, remove duplicates by ID
    const uniqueById = uniqBy(results, result => result.id)

    // Apply deduplication for Tab, History, and Bookmark by description
    const deduplicated = SearchResultProcessor.deduplicateByDescription(uniqueById)

    // Sort results by type priority (extensions handle their own fuzzy search)
    return deduplicated.sort(
      (a, b) => SearchResultProcessor.getTypePriority(a.type) - SearchResultProcessor.getTypePriority(b.type),
    )
  }
}
