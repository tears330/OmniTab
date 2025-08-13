import type {
  ActionPayload,
  Command,
  Extension,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
  SearchResult,
} from '../types/extension'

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
  buildCommandId,
  parseCommandId,
  parseCommandWithNonSpace,
} from '../utils/searchUtils'
import { getBackgroundBroker } from './messageBroker'
import { settingsService } from './settingsService'

// Abstract base class for extensions
export abstract class BaseExtension implements Extension {
  abstract id: string

  abstract name: string

  abstract description?: string

  abstract icon?: string

  abstract commands: Command[]

  async initialize(): Promise<void> {
    // Override in subclasses if needed
  }

  async destroy(): Promise<void> {
    // Override in subclasses if needed
  }

  abstract handleSearch(
    commandId: string,
    payload: SearchPayload
  ): Promise<SearchResponse>

  abstract handleAction(
    commandId: string,
    payload: ActionPayload
  ): Promise<ExtensionResponse>
}

// Extension registry singleton
export class ExtensionRegistry {
  private static instance: ExtensionRegistry

  private extensions = new Map<string, BaseExtension>()

  private constructor() {}

  static getInstance(): ExtensionRegistry {
    if (!ExtensionRegistry.instance) {
      ExtensionRegistry.instance = new ExtensionRegistry()
    }
    return ExtensionRegistry.instance
  }

  async registerExtension(extension: BaseExtension): Promise<void> {
    if (this.extensions.has(extension.id)) {
      throw new Error(`Extension ${extension.id} is already registered`)
    }

    // Initialize the extension
    await extension.initialize()

    // Register with message broker for FE-BE communication
    const broker = getBackgroundBroker()
    broker.registerExtension(extension.id, {
      handleSearch: (commandId: string, payload: SearchPayload) =>
        extension.handleSearch(commandId, payload),
      handleAction: (commandId: string, payload: ActionPayload) =>
        extension.handleAction(commandId, payload),
    })

    // Store the extension
    this.extensions.set(extension.id, extension)
  }

  async unregisterExtension(extensionId: string): Promise<void> {
    const extension = this.extensions.get(extensionId)
    if (!extension) {
      return
    }

    // Destroy the extension
    await extension.destroy()

    // Unregister from message broker
    const broker = getBackgroundBroker()
    broker.unregisterExtension(extensionId)

    // Remove from registry
    this.extensions.delete(extensionId)
  }

  getExtension(extensionId: string): BaseExtension | undefined {
    return this.extensions.get(extensionId)
  }

  getAllExtensions(): BaseExtension[] {
    return Array.from(this.extensions.values())
  }

  getAllCommands(): Command[] {
    const commands: Command[] = []

    for (const extension of this.extensions.values()) {
      commands.push(
        ...extension.commands.map(cmd => ({
          ...cmd,
          // Add extension context to commands
          id: buildCommandId(extension.id, cmd.id),
          icon: cmd.icon || extension.icon,
        })),
      )
    }
    return commands
  }

  async getEnabledCommands(): Promise<Command[]> {
    const allCommands = this.getAllCommands()
    const enabledCommands: Command[] = []

    // Filter out disabled commands based on settings

    for (const command of allCommands) {
      const isEnabled = await settingsService.isCommandEnabled(command.id)
      if (isEnabled) {
        enabledCommands.push(command)
      }
    }

    return enabledCommands
  }

  /**
   * Refresh enabled commands cache - forces re-evaluation of command settings
   * This should be called when command settings are updated
   */

  async refreshEnabledCommands(): Promise<void> {
    // Force refresh the settings cache to get the latest command settings
    await settingsService.refreshCache()
  }

  /**
   * Deduplicates Tab, History, and Bookmark results by description (URL)
   * Keeps the highest priority result for each unique description
   */
  private deduplicateByDescription(results: SearchResult[]): SearchResult[] {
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
   * Performs direct search across all extensions without using MessageBroker
   * This method is called from CoreExtension to orchestrate backend search
   */
  async performDirectSearch(query: string): Promise<SearchResult[]> {
    // Load enabled commands directly from registry
    const availableCommands = await this.getEnabledCommands()

    // Parse command from query with support for non-space aliases
    const { alias, searchTerm } = parseCommandWithNonSpace(query, availableCommands)

    try {
      // Check if alias matches a specific command
      if (alias) {
        const command = availableCommands.find(cmd =>
          cmd.alias?.includes(alias.toLowerCase()),
        )

        if (command) {
          const { extensionId, commandId } = parseCommandId(command.id)
          const extension = this.getExtension(extensionId)

          if (!extension) {
            throw new Error(`Extension ${extensionId} not found`)
          }

          // Only search if it's a search command
          if (command.type === 'search') {
            const response = await extension.handleSearch(commandId, {
              query: searchTerm,
              withPrefix: true,
            })

            if (response.success && response.data) {
              return response.data
            }
            throw new Error(response.error || 'Search failed')
          }

          // For action commands, return the command as a result
          const actionResult = commandToSearchResult(command)
          return [actionResult]
        }
      }

      // No specific command found, search all extensions
      // If an alias was parsed but not found in commands, use the original query
      const searchQuery = alias && !availableCommands.find(cmd =>
        cmd.alias?.includes(alias.toLowerCase()),
      )
        ? query
        : (searchTerm || query)

      return await this.searchAllExtensionsDirectly(searchQuery, availableCommands)
    }
    catch (error) {
      throw error instanceof Error ? error : new Error('Search failed')
    }
  }

  /**
   * Performs search across all available extensions using direct method calls
   */
  private async searchAllExtensionsDirectly(
    query: string,
    commands: Command[],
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
          const extension = this.getExtension(extensionId)

          if (!extension) {
            return []
          }

          try {
            const response = await extension.handleSearch(commandId, {
              query,
              withPrefix: false,
            })

            if (response.success && response.data) {
              return response.data
            }
            return []
          }
          catch {
            return []
          }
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
    const deduplicated = this.deduplicateByDescription(uniqueById)

    // Sort results by type priority (extensions handle their own fuzzy search)
    return deduplicated.sort(
      (a, b) => getSortPriority(a.type) - getSortPriority(b.type),
    )
  }

  findCommandByAlias(
    alias: string,
  ): { extension: BaseExtension, command: Command } | undefined {
    for (const extension of this.extensions.values()) {
      for (const command of extension.commands) {
        if (command.alias?.includes(alias.toLowerCase())) {
          return { extension, command }
        }
      }
    }
    return undefined
  }

  async destroy(): Promise<void> {
    // Unregister all extensions
    const extensionIds = Array.from(this.extensions.keys())

    for (const id of extensionIds) {
      await this.unregisterExtension(id)
    }
  }
}
