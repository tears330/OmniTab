import type {
  Command,
  SearchResult,
} from '../../../../apps/chrome-extension/src/types/extension'

import {
  buildCommandId,
  performDynamicFuzzySearch,
} from '../../../../apps/chrome-extension/src/utils/searchUtils'
import {
  getFaviconUrl,
  isUrlLike,
  normalizeUrl,
} from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  ActionLabel,
  ActionShortcut,
  CORE_EXTENSION_ID,
  CoreCommandId,
  SearchResultType,
} from './constants'

/**
 * Creates a search result for opening a URL
 */
export function createUrlSearchResult(url: string): SearchResult {
  const normalizedUrl = normalizeUrl(url)
  return {
    id: `url-${Date.now()}`,
    title: 'Open in New Tab',
    description: normalizedUrl,
    icon: getFaviconUrl(normalizedUrl),
    type: SearchResultType.COMMAND,
    actions: [
      {
        id: ActionLabel.SELECT.toLowerCase(),
        label: ActionLabel.SELECT,
        shortcut: ActionShortcut.ENTER,
        primary: true,
      },
    ],
    metadata: {
      commandId: CoreCommandId.OPEN_URL,
      url: normalizedUrl,
    },
  }
}

/**
 * Converts a command to a search result
 */
export function commandToSearchResult(cmd: Command): SearchResult {
  return {
    id: cmd.id,
    title: cmd.name,
    description: cmd.description || '',
    icon: cmd.icon,
    type: SearchResultType.COMMAND,
    actions: [
      {
        id: ActionLabel.SELECT.toLowerCase(),
        label: ActionLabel.SELECT,
        shortcut: ActionShortcut.ENTER,
        primary: true,
      },
    ],
    metadata: { command: cmd },
  }
}

/**
 * Searches for commands that match the query using Fuse.js
 */
export function searchCommands(
  query: string,
  commands: Command[],
): SearchResult[] {
  const results: SearchResult[] = []

  if (!query.trim()) {
    results.push(...commands.map(commandToSearchResult))
    return results
  }

  // Use dynamic fuzzy search for commands first
  const fuseResults = performDynamicFuzzySearch(query, commands, [
    { name: 'name', weight: 3 }, // Name is most important
    { name: 'description', weight: 1 }, // Description is secondary
    { name: 'alias', weight: 2 }, // Aliases are important for quick access
  ])

  // Extract commands from Fuse results and convert to search results
  results.push(
    ...fuseResults.map(result => commandToSearchResult(result.item)),
  )

  // Check if query looks like a URL and add URL result after commands
  if (query.trim() && isUrlLike(query.trim())) {
    results.push(createUrlSearchResult(query.trim()))
  }

  return results
}

/**
 * Searches for help commands (search type commands only)
 */
export function searchHelpCommands(
  query: string,
  commands: Command[],
): SearchResult[] {
  // Only show results when query is empty
  if (query.trim() !== '') {
    return []
  }

  // Build the full help command ID
  const helpCommandId = buildCommandId(CORE_EXTENSION_ID, CoreCommandId.HELP)

  // Filter to only search commands, exclude self
  const searchTypeCommands = commands.filter(
    cmd => cmd.type === 'search' && cmd.id !== helpCommandId,
  )

  // Create results with alias as title
  return searchTypeCommands.map((cmd) => {
    const [primaryAlias] = cmd.alias || []
    return {
      id: cmd.id,
      title: primaryAlias || cmd.name,
      description: cmd.description || '',
      icon: cmd.icon,
      type: SearchResultType.COMMAND,
      actions: [
        {
          id: ActionLabel.SELECT.toLowerCase(),
          label: ActionLabel.SELECT,
          shortcut: ActionShortcut.ENTER,
          primary: true,
        },
      ],
      metadata: { command: cmd },
    }
  })
}

/**
 * Handles core extension search based on command ID
 */
export function handleCoreSearch(
  commandId: string,
  query: string,
  commands: Command[],
): SearchResult[] {
  switch (commandId) {
    case CoreCommandId.SEARCH_COMMANDS:
      return searchCommands(query, commands)

    case CoreCommandId.HELP:
      return searchHelpCommands(query, commands)

    default:
      return []
  }
}
