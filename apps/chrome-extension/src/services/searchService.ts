import type { Command, SearchResult } from '../types/extension'
import type {
  SearchBroker,
  SearchOptions,
  SearchResults,
} from '../types/search'
import {
  BookmarkResultType,
  commandToSearchResult,
  HistoryResultType,
  SearchResultType,
  TabResultType,
  TopSitesResultType,
} from '@omnitab/extensions'
import { groupBy, uniqBy } from 'es-toolkit'

import {
  createErrorResult,
  createSuccessResult,
  parseCommandId,
  parseCommandWithNonSpace,
  safeSearchRequest,
} from '../utils/searchUtils'

// Re-export types for backward compatibility
export type { SearchBroker, SearchOptions, SearchResults }

/**
 * Deduplicates Tab, History, and Bookmark results by description (URL)
 * Keeps the highest priority result for each unique description
 */
function deduplicateByDescription(results: SearchResult[]): SearchResult[] {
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
 * Performs a search across all available extensions with Fuse.js optimization
 */
export async function searchAllExtensions(
  query: string,
  commands: Command[],
  broker: SearchBroker,
): Promise<SearchResult[]> {
  // Filter search commands and group by extension
  const searchCommands = commands.filter(cmd => cmd.type === 'search')
  const commandsByExtension = groupBy(
    searchCommands,
    cmd => parseCommandId(cmd.id).extensionId,
  )

  // Create search promises for each extension's search commands
  const searchPromises = Object.entries(commandsByExtension).flatMap(
    ([extensionId, extensionCommands]) =>
      extensionCommands.map(async (command) => {
        const { commandId } = parseCommandId(command.id)
        return safeSearchRequest(broker, extensionId, commandId, query)
      }),
  )

  const results = await Promise.all(searchPromises)
  const flatResults = results.flat()

  // Type priority mapping for sorting (lower number = higher priority)
  const getSortPriority = (type: string): number => {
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

  // First, remove duplicates by ID
  const uniqueById = uniqBy(flatResults, result => result.id)

  // Apply deduplication for Tab, History, and Bookmark by description
  const deduplicated = deduplicateByDescription(uniqueById)

  // Sort results by type priority (extensions handle their own fuzzy search)
  return deduplicated.sort(
    (a, b) => getSortPriority(a.type) - getSortPriority(b.type),
  )
}

/**
 * Searches within a specific extension
 */
export async function searchExtension(
  extensionId: string,
  commandId: string,
  searchTerm: string,
  broker: SearchBroker,
): Promise<SearchResult[]> {
  const response = await broker.sendSearchRequest(
    extensionId,
    commandId,
    searchTerm,
    true, // Use prefix search for better matching
  )
  if (response.success && response.data) {
    return response.data
  }
  throw new Error(response.error || 'Search failed')
}

/**
 * Main search function that handles all search logic
 */
export async function performSearch(
  options: SearchOptions,
): Promise<SearchResults> {
  const { query, availableCommands, broker } = options

  // Parse command from query with support for non-space aliases
  const { alias, searchTerm } = parseCommandWithNonSpace(
    query,
    availableCommands,
  )

  try {
    // Check if alias matches a specific command
    if (alias) {
      const command = availableCommands.find(cmd =>
        cmd.alias?.includes(alias.toLowerCase()),
      )

      if (command) {
        const { extensionId, commandId } = parseCommandId(command.id)

        // Only search if it's a search command
        if (command.type === 'search') {
          const results = await searchExtension(
            extensionId,
            commandId,
            searchTerm,
            broker,
          )
          return createSuccessResult(results, extensionId, commandId)
        }

        // For action commands, return the command as a result
        const actionResult = commandToSearchResult(command)
        return createSuccessResult([actionResult], extensionId, commandId)
      }
    }

    // No specific command found, search all extensions
    // If an alias was parsed but not found in commands, use the original query
    const searchQuery = alias && !availableCommands.find(cmd =>
      cmd.alias?.includes(alias.toLowerCase()),
    )
      ? query
      : (searchTerm || query)

    const results = await searchAllExtensions(
      searchQuery,
      availableCommands,
      broker,
    )
    return createSuccessResult(results)
  }
  catch (_error) {
    const errorMessage
      = _error instanceof Error ? _error.message : 'Search failed'
    return createErrorResult(errorMessage)
  }
}
