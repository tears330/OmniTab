/**
 * Simplified ExtensionRegistry focused on core extension management
 */

import type { Observable } from 'rxjs'
import type {
  ActionPayload,
  Command,
  SearchPayload,
  SearchResult,
} from '../types/extension'

import type { BaseExtension } from './BaseExtension'
import { Subject } from 'rxjs'
import { createLogger } from '../utils/logger'
import {
  buildCommandId,
} from '../utils/searchUtils'
import { getBackgroundBroker } from './messageBroker'
import { SearchResultProcessor } from './search/SearchResultProcessor'
import { StreamingSearchService } from './search/StreamingSearchService'
import { settingsService } from './settingsService'

// Re-export BaseExtension for backward compatibility
export { BaseExtension } from './BaseExtension'

// Simplified Extension Registry
export class ExtensionRegistry {
  private static instance: ExtensionRegistry
  private extensions = new Map<string, BaseExtension>()
  private streamingService = new StreamingSearchService()
  private searchResultsSubject = new Subject<{ query: string, results: SearchResult[], activeCommand?: Command }>()
  private logger = createLogger('ExtensionRegistry')

  private constructor() {}

  static getInstance(): ExtensionRegistry {
    if (!ExtensionRegistry.instance) {
      ExtensionRegistry.instance = new ExtensionRegistry()
    }
    return ExtensionRegistry.instance
  }

  // === CORE EXTENSION MANAGEMENT ===

  async registerExtension(extension: BaseExtension): Promise<void> {
    if (this.extensions.has(extension.id)) {
      throw new Error(`Extension ${extension.id} is already registered`)
    }

    await extension.initialize()

    // Register with message broker
    const broker = getBackgroundBroker()
    broker.registerExtension(extension.id, {
      handleSearch: (commandId: string, payload: SearchPayload) =>
        extension.handleSearch(commandId, payload),
      handleAction: (commandId: string, payload: ActionPayload) =>
        extension.handleAction(commandId, payload),
    })

    this.extensions.set(extension.id, extension)
  }

  async unregisterExtension(extensionId: string): Promise<void> {
    const extension = this.extensions.get(extensionId)
    if (!extension)
      return

    await extension.destroy()

    const broker = getBackgroundBroker()
    broker.unregisterExtension(extensionId)

    this.extensions.delete(extensionId)
  }

  getExtension(extensionId: string): BaseExtension | undefined {
    return this.extensions.get(extensionId)
  }

  getAllExtensions(): BaseExtension[] {
    return Array.from(this.extensions.values())
  }

  // === COMMAND MANAGEMENT ===

  getAllCommands(): Command[] {
    const commands: Command[] = []

    for (const extension of this.extensions.values()) {
      commands.push(
        ...extension.commands.map(cmd => ({
          ...cmd,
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

    for (const command of allCommands) {
      const isEnabled = await settingsService.isCommandEnabled(command.id)
      if (isEnabled) {
        enabledCommands.push(command)
      }
    }

    return enabledCommands
  }

  async refreshEnabledCommands(): Promise<void> {
    await settingsService.refreshCache()

    // Update streaming service with new commands for alias parsing
    const availableCommands = await this.getEnabledCommands()
    this.streamingService.updateAvailableCommands(availableCommands)

    this.logger.info(`Refreshed enabled commands: ${availableCommands.length} commands available`)
  }

  /**
   * Get extensions with search commands for streaming
   */
  private getExtensionsWithSearchCommands(): Array<{ extension: BaseExtension, commandId: string }> {
    const result: Array<{ extension: BaseExtension, commandId: string }> = []

    for (const extension of this.getAllExtensions()) {
      for (const command of extension.commands) {
        if (command.type === 'search') {
          result.push({ extension, commandId: command.id })
        }
      }
    }

    return result
  }

  /**
   * Initialize streaming search (call this after extensions are registered)
   */
  async initializeStreamingSearch(): Promise<void> {
    const searchExtensions = this.getExtensionsWithSearchCommands()
    const availableCommands = await this.getEnabledCommands()

    this.streamingService.initializeExtensions(searchExtensions)
    this.streamingService.updateAvailableCommands(availableCommands)

    // Subscribe to streaming service results and forward them
    this.streamingService.getSearchResults().subscribe({
      next: ({ query, results, activeCommand }) => {
        const processedResults = SearchResultProcessor.processAndSort(results)
        this.logger.info(`Found ${processedResults.length} results for query: "${query}"${activeCommand ? ` with active command: ${activeCommand.name}` : ''}`)
        this.searchResultsSubject.next({ query, results: processedResults, activeCommand })
      },
      error: (error) => {
        this.logger.error('Streaming search error:', error)
      },
    })

    this.logger.info(`Streaming search initialized with ${searchExtensions.length} search extensions and ${availableCommands.length} commands`)
  }

  /**
   * Get search results stream
   */
  getSearchResults(): Observable<{ query: string, results: SearchResult[], activeCommand?: Command }> {
    return this.searchResultsSubject.asObservable()
  }

  /**
   * Update search query for streaming search (debounced with race condition protection)
   */
  updateSearchQuery(query: string): void {
    this.streamingService.updateSearchQuery(query)
  }

  /**
   * Stop current search
   */
  stopSearch(): void {
    this.streamingService.stopSearch()
  }

  /**
   * Perform direct search across all enabled extensions (for testing and synchronous operations)
   */
  async performDirectSearch(query: string): Promise<SearchResult[]> {
    const results: SearchResult[] = []
    const searchExtensions = this.getExtensionsWithSearchCommands()

    // Search across all search extensions
    for (const { extension, commandId } of searchExtensions) {
      try {
        const response = await extension.handleSearch(commandId, { query })
        if (response.success) {
          // Handle promise-based response
          if ('data' in response && response.data) {
            results.push(...response.data)
          }
          // Note: Stream responses are handled elsewhere via the streaming service
        }
      }
      catch (error) {
        this.logger.error(`Search error in extension ${extension.id}:`, error)
      }
    }

    return SearchResultProcessor.processAndSort(results)
  }

  // === CLEANUP ===

  async destroy(): Promise<void> {
    // Clean up streaming service
    this.streamingService.destroy()

    // Unregister all extensions
    const extensionIds = Array.from(this.extensions.keys())
    for (const id of extensionIds) {
      await this.unregisterExtension(id)
    }
  }
}
