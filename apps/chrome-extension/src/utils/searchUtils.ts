/**
 * Search utility functions for OmniTab
 */

import type { IFuseOptions } from 'fuse.js'
import type { SearchBroker, SearchResults } from '../types'
import type { SearchResult } from '../types/extension'
import Fuse from 'fuse.js'

/**
 * Utility function to parse command from query
 */
export function parseCommand(query: string): {
  alias?: string
  searchTerm: string
} {
  const spaceIndex = query.indexOf(' ')

  if (spaceIndex === -1) {
    return { searchTerm: query.trim() }
  }

  const firstPart = query.substring(0, spaceIndex)
  const restPart = query.substring(spaceIndex + 1)

  if (
    firstPart.length <= 10
    && /^[\w\-!@#$%^&*()+=[\]{};':"|,.<>?/\\~`]+$/.test(firstPart)
  ) {
    return { alias: firstPart, searchTerm: restPart.trim() }
  }

  return { searchTerm: query.trim() }
}

/**
 * Utility function to parse command from query with support for immediate aliases
 */
export function parseCommandWithNonSpace(
  query: string,
  commands: Array<{ alias?: string[], immediateAlias?: boolean }>,
): {
  alias?: string
  searchTerm: string
} {
  // First check for immediate aliases (those that don't require a space)
  const immediateMatch = commands
    .filter(command => command.alias && command.immediateAlias === true)
    .flatMap(command => command.alias!.map(alias => ({ command, alias })))
    .find(({ alias }) => query.toLowerCase().startsWith(alias.toLowerCase()))

  if (immediateMatch) {
    return {
      alias: immediateMatch.alias,
      searchTerm: query.substring(immediateMatch.alias.length).trim(),
    }
  }

  // Fall back to standard space-based parsing
  return parseCommand(query)
}

/**
 * Builds a full command ID from extension and command IDs
 */
export function buildCommandId(extensionId: string, commandId: string): string {
  return `${extensionId}.${commandId}`
}

/**
 * Parses a full command ID into extension and command parts
 */
export function parseCommandId(fullCommandId: string): {
  extensionId: string
  commandId: string
} {
  const [extensionId, commandId] = fullCommandId.split('.')
  return { extensionId, commandId }
}

/**
 * Creates a successful search result response
 */
export function createSuccessResult(
  results: SearchResult[],
  activeExtension?: string,
  activeCommand?: string,
): SearchResults {
  return {
    results,
    loading: false,
    activeExtension,
    activeCommand,
  }
}

/**
 * Creates an error search result response
 */
export function createErrorResult(error: string): SearchResults {
  return {
    results: [],
    loading: false,
    error,
  }
}

/**
 * Creates an empty search result response
 */
export function createEmptyResult(): SearchResults {
  return {
    results: [],
    loading: false,
  }
}

/**
 * Safely executes a search request and returns results or empty array
 */
export async function safeSearchRequest(
  broker: SearchBroker,
  extensionId: string,
  commandId: string,
  query: string,
  withPrefix?: boolean,
): Promise<SearchResult[]> {
  try {
    const response = await broker.sendSearchRequest(
      extensionId,
      commandId,
      query,
      withPrefix,
    )
    return response.success && response.data ? response.data : []
  }
  catch {
    // Ignore individual extension failures
    return []
  }
}

/**
 * Checks if a query looks like an acronym (all uppercase or mixed case with capitals)
 */
function isLikelyAcronym(query: string): boolean {
  const trimmed = query.trim()
  // Check if it's 2-5 characters and all uppercase, or has multiple capitals
  if (trimmed.length >= 2 && trimmed.length <= 5) {
    const capitals = trimmed.match(/[A-Z]/g)
    return capitals !== null && capitals.length >= 2
  }
  return false
}

/**
 * Checks if query matches the start of words in the target text
 */
function matchesWordStarts(query: string, text: string): boolean {
  const queryLower = query.toLowerCase()
  const textLower = text.toLowerCase()

  // Check if query matches the beginning of the text
  if (textLower.startsWith(queryLower)) {
    return true
  }

  // Check if query matches the start of any word
  const words = textLower.split(/[\s\-_./]+/)
  return words.some(word => word.startsWith(queryLower))
}

/**
 * Extracts acronym from a text (first letter of each word)
 */
function extractAcronym(text: string): string {
  const words = text.split(/[\s\-_./]+/)
  return words
    .filter(word => word.length > 0)
    .map(word => word[0])
    .join('')
    .toLowerCase()
}

/**
 * Creates dynamic Fuse.js options based on query characteristics
 */
export function createDynamicFuseOptions<T>(
  query: string,
  keys: Array<{ name: string, weight?: number } | string>,
  baseOptions?: Partial<IFuseOptions<T>>,
): IFuseOptions<T> {
  const queryTrimmed = query.trim()
  const queryLength = queryTrimmed.length
  const isAcronym = isLikelyAcronym(queryTrimmed)

  let threshold: number
  let distance: number
  let minMatchCharLength: number

  if (isAcronym) {
    // For acronyms, use very strict matching
    threshold = 0.15 // Very strict
    distance = 20 // Very small edit distance
    minMatchCharLength = Math.max(2, queryLength - 1) // Most characters must match
  }
  else if (queryLength <= 2) {
    // Very short queries: loose matching
    threshold = 0.8
    distance = 100
    minMatchCharLength = 1
  }
  else if (queryLength === 3) {
    // 3-letter queries: moderate-strict matching
    threshold = 0.4
    distance = 60
    minMatchCharLength = 2
  }
  else if (queryLength === 4) {
    // 4-letter queries: stricter matching (like "Jira")
    threshold = 0.3
    distance = 40
    minMatchCharLength = 3
  }
  else {
    // Longer queries: strict matching
    threshold = 0.25
    distance = Math.max(30, Math.min(100, queryLength * 8))
    minMatchCharLength = Math.max(3, Math.floor(queryLength * 0.7))
  }

  return {
    keys,
    threshold,
    distance,
    minMatchCharLength,
    isCaseSensitive: false,
    includeScore: true,
    shouldSort: true,
    useExtendedSearch: true, // Enable extended search for more control
    ...baseOptions,
  }
}

/**
 * Gets a nested property value from an object using dot notation
 */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

/**
 * Performs dynamic fuzzy search with intelligent matching
 */
export function performDynamicFuzzySearch<T>(
  query: string,
  items: T[],
  keys: Array<{ name: string, weight?: number } | string>,
  baseOptions?: Partial<IFuseOptions<T>>,
): Array<{ item: T, score?: number }> {
  const queryTrimmed = query.trim()

  if (!queryTrimmed) {
    return items.map(item => ({ item }))
  }

  const queryLower = queryTrimmed.toLowerCase()
  const isAcronym = isLikelyAcronym(queryTrimmed)

  // First, try to find exact matches or word-start matches
  const exactAndWordStartMatches: Array<{ item: T, score: number }> = []
  const fuzzySearchItems: T[] = []

  for (const item of items) {
    let hasExactMatch = false
    let hasWordStartMatch = false
    let hasAcronymMatch = false

    // Check each searchable field for exact or word-start matches
    for (const key of keys) {
      const keyName = typeof key === 'string' ? key : key.name
      const value = getNestedValue(item, keyName)

      if (typeof value === 'string') {
        const valueLower = value.toLowerCase()

        // Check for exact match
        if (valueLower === queryLower) {
          exactAndWordStartMatches.push({ item, score: 0 }) // Perfect score
          hasExactMatch = true
          break
        }

        // Check for word-start match
        if (!hasExactMatch && matchesWordStarts(queryTrimmed, value)) {
          // Give higher priority if query matches at the very beginning of the text
          if (value.toLowerCase().startsWith(queryLower)) {
            exactAndWordStartMatches.push({ item, score: 0.05 }) // Higher priority for text start
            hasExactMatch = true
            break
          }
          else {
            hasWordStartMatch = true
          }
        }

        // For acronyms, check if the value's acronym matches
        if (isAcronym && !hasExactMatch) {
          const valueAcronym = extractAcronym(value)
          if (valueAcronym === queryLower) {
            hasAcronymMatch = true
          }
        }
      }
    }

    // Add matches in priority order
    if (hasExactMatch) {
      // Already added above
    }
    else if (hasAcronymMatch) {
      exactAndWordStartMatches.push({ item, score: 0.1 }) // Good score for acronym match
    }
    else if (hasWordStartMatch) {
      exactAndWordStartMatches.push({ item, score: 0.2 }) // Good score for word-start match
    }
    else {
      fuzzySearchItems.push(item)
    }
  }

  // Perform fuzzy search on remaining items
  let fuzzyResults: Array<{ item: T, score?: number }> = []
  if (fuzzySearchItems.length > 0) {
    const options = createDynamicFuseOptions(queryTrimmed, keys, baseOptions)
    const fuse = new Fuse(fuzzySearchItems, options)
    fuzzyResults = fuse.search(queryTrimmed)

    // Additional filtering for better accuracy
    fuzzyResults = fuzzyResults.filter((result) => {
      const score = result.score ?? 1

      // For acronyms, only keep results with very good scores
      if (isAcronym) {
        return score < 0.25
      }

      // For 3-letter queries, be more lenient
      if (queryTrimmed.length === 3) {
        return score < 0.5
      }

      // For 4-letter words like "Jira", apply stricter filtering
      if (queryTrimmed.length === 4) {
        // Check if any searchable field contains the query as a substring
        let hasSubstring = false
        for (const key of keys) {
          const keyName = typeof key === 'string' ? key : key.name
          const value = getNestedValue(result.item, keyName)
          if (
            typeof value === 'string'
            && value.toLowerCase().includes(queryLower)
          ) {
            hasSubstring = true
            break
          }
        }
        // Only keep if score is very good OR query appears as substring
        return score < 0.25 || hasSubstring
      }

      // For other queries, use score-based filtering
      return score < 0.4
    })
  }

  // Combine results: exact matches first, then fuzzy matches
  const allResults = [...exactAndWordStartMatches, ...fuzzyResults]

  // Sort by score (lower is better in Fuse.js)
  return allResults.sort((a, b) => {
    const scoreA = a.score ?? 1
    const scoreB = b.score ?? 1
    return scoreA - scoreB
  })
}
