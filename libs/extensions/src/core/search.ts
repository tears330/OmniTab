import type { IFuseOptions } from 'fuse.js'
import type {
  Command,
  SearchResult,
} from '../../../../apps/chrome-extension/src/types/extension'
import Fuse from 'fuse.js'

import { buildCommandId } from '../../../../apps/chrome-extension/src/utils/searchUtils'
import {
  ActionLabel,
  ActionShortcut,
  CORE_EXTENSION_ID,
  CoreCommandId,
  SearchResultType,
} from './constants'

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
  if (!query.trim()) {
    return commands.map(commandToSearchResult)
  }

  // Configure Fuse.js for command search
  const fuseOptions: IFuseOptions<Command> = {
    keys: [
      { name: 'name', weight: 3 }, // Name is most important
      { name: 'description', weight: 1 }, // Description is secondary
      { name: 'alias', weight: 2 }, // Aliases are important for quick access
    ],
    isCaseSensitive: false,
    threshold: 0.5, // More lenient matching for commands
    distance: 100,
    minMatchCharLength: 1,
    includeScore: true,
    shouldSort: true,
  }

  // Create Fuse instance and search
  const fuse = new Fuse(commands, fuseOptions)
  const fuseResults = fuse.search(query)

  // Extract commands from Fuse results and convert to search results
  return fuseResults.map(result => commandToSearchResult(result.item))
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
