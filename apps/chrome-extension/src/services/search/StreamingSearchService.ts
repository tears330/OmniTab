/**
 * Dedicated service for handling RxJS streaming search with time windows and debouncing
 */

import type { Command, SearchResult } from '../../types/extension'
import type { ExtensionSearchResult, SearchConfig } from '../../types/streaming'
import type { BaseExtension } from '../BaseExtension'

import {
  BehaviorSubject,
  debounceTime,
  EMPTY,
  from,
  map,
  merge,
  Observable,
  scan,
  share,
  skipUntil,
  switchMap,
  take,
  timer,
} from 'rxjs'
import { DEFAULT_SEARCH_CONFIG, isStreamResponse } from '../../types/streaming'
import { createPerformanceLogger } from '../../utils/logger'
import { parseCommandId, parseCommandWithNonSpace } from '../../utils/searchUtils'

export class StreamingSearchService {
  private searchSubject = new BehaviorSubject<string>('')
  private currentExtensions: Array<{ extension: BaseExtension, commandId: string }> = []
  private availableCommands: Command[] = []
  private resultsStream$: Observable<{ query: string, results: SearchResult[], activeCommand?: Command }>
  private perfLogger = createPerformanceLogger('StreamingSearchService')

  constructor(
    private config: SearchConfig = DEFAULT_SEARCH_CONFIG,
  ) {
    this.resultsStream$ = this.setupDebouncedSearchPipeline()
  }

  /**
   * Setup debounced search pipeline with race condition protection
   */
  private setupDebouncedSearchPipeline(): Observable<{ query: string, results: SearchResult[], activeCommand?: Command }> {
    return this.searchSubject.pipe(
      // Main debounce - handles user typing pauses
      debounceTime(this.config.debounceMs),
      map((query) => {
        this.perfLogger.trace('Query debounced', { query, debounceMs: this.config.debounceMs })
        return query
      }),
      // Switch to new search, cancelling previous automatically (race condition protection)
      switchMap((query) => {
        const searchTimer = this.perfLogger.time(`Search execution for "${query}"`)
        return this.executeSearch(query, this.currentExtensions).pipe(
          map(({ results, activeCommand }) => {
            const duration = searchTimer.end()
            this.perfLogger.trace('Search completed', {
              query,
              resultsCount: results.length,
              activeCommand: activeCommand?.name,
              duration,
            })
            return { query, results, activeCommand }
          }),
        )
      }),

      // Share the stream so multiple subscribers don't create multiple searches
      share(),
    )
  }

  /**
   * Parse query and determine which extensions to search
   */
  private parseQueryAndGetExtensions(
    query: string,
    allExtensions: Array<{ extension: BaseExtension, commandId: string }>,
    availableCommands: Command[],
  ): { searchTerm: string, extensions: Array<{ extension: BaseExtension, commandId: string }>, activeCommand?: Command } {
    const { alias, searchTerm } = parseCommandWithNonSpace(query, availableCommands)

    if (alias) {
      // Find specific command matching the alias
      const command = availableCommands.find(cmd =>
        cmd.alias && cmd.alias.some(a => a.toLowerCase() === alias.toLowerCase()),
      )

      if (command) {
        const { extensionId, commandId } = parseCommandId(command.id)
        const matchingExtensions = allExtensions.filter(ext =>
          ext.extension.id === extensionId && ext.commandId === commandId,
        )

        if (matchingExtensions.length > 0) {
          this.perfLogger.trace('Command alias matched', {
            query,
            alias,
            command: `${extensionId}:${commandId}`,
            searchTerm,
          })
          return { searchTerm, extensions: matchingExtensions, activeCommand: command }
        }
      }
    }

    // Fallback: search all extensions
    this.perfLogger.trace('No alias match - searching all extensions', {
      query,
      totalExtensions: allExtensions.length,
    })
    return { searchTerm: query, extensions: allExtensions, activeCommand: undefined }
  }

  /**
   * Update available commands for alias parsing
   */
  updateAvailableCommands(commands: Command[]): void {
    this.availableCommands = commands
  }

  /**
   * Core search execution logic (extracted common logic)
   */
  private executeSearch(
    query: string,
    searchExtensions: Array<{ extension: BaseExtension, commandId: string }>,
  ): Observable<{ results: SearchResult[], activeCommand?: Command }> {
    this.perfLogger.trace('Time-windowed search started', {
      query,
      availableExtensions: searchExtensions.length,
    })

    // Parse query and determine which extensions to actually search
    const parseTimer = this.perfLogger.time('Query parsing')
    const { searchTerm, extensions, activeCommand } = this.parseQueryAndGetExtensions(
      query,
      searchExtensions,
      this.availableCommands,
    )
    parseTimer.end()

    this.perfLogger.trace('Query parsed', {
      query,
      searchTerm,
      extensionsToSearch: extensions.length,
      activeCommand: activeCommand?.name,
    })

    const observableTimer = this.perfLogger.time('Observable creation')
    const searchObservables = extensions.map(({ extension, commandId }) =>
      this.createExtensionSearchObservable(extension, commandId, searchTerm),
    )
    observableTimer.end()

    this.perfLogger.trace('Observables created', {
      searchTerm,
      observableCount: searchObservables.length,
    })

    if (searchObservables.length === 0) {
      this.perfLogger.trace('No extensions to search', { searchTerm })
      return new Observable((subscriber) => {
        subscriber.next({ results: [], activeCommand })
        subscriber.complete()
      })
    }

    // Merge all search results - collect latest results from each extension
    this.perfLogger.trace('Starting result merge', { searchTerm, observableCount: searchObservables.length })

    const allResults$ = merge(...searchObservables).pipe(
      // Keep only the latest results from each extension (no accumulation)
      scan((acc: Map<string, ExtensionSearchResult>, newResult) => {
        acc.set(newResult.extensionId, newResult)
        return new Map(acc) // Create new Map to trigger change detection
      }, new Map<string, ExtensionSearchResult>()),
      map((extensionResults) => {
        // Flatten latest results from all extensions
        const flattenedResults = Array.from(extensionResults.values()).flatMap(result => result.results)
        const extensionSummary = Array.from(extensionResults.entries())
          .map(([id, result]) => `${id}:${result.results.length}`)
          .join(', ')

        this.perfLogger.trace('Results flattened', {
          searchTerm,
          totalResults: flattenedResults.length,
          extensionBreakdown: extensionSummary,
        })
        return flattenedResults
      }),
      // Split stream into fast window and normal updates using share and connect
      share(),
    )

    this.perfLogger.trace('Setting up time windows', {
      searchTerm,
      fastThreshold: this.config.fastThreshold,
    })

    const processedResults$ = merge(
      // Fast window: only emit the last value within the window
      allResults$.pipe(
        debounceTime(this.config.fastThreshold),
        take(1),
        map((results) => {
          this.perfLogger.trace('Fast window results', { searchTerm, resultsCount: results.length })
          return results
        }),
      ),
      // Normal updates: emit values after fast window
      allResults$.pipe(
        skipUntil(timer(this.config.fastThreshold)),
        map((results) => {
          this.perfLogger.trace('Normal update results', { searchTerm, resultsCount: results.length })
          return results
        }),
      ),
    ).pipe(
      map((results) => {
        return { results, activeCommand }
      }),
    )
    return processedResults$
  }

  /**
   * Create extension search observable - handles both Promise and Stream responses
   */
  private createExtensionSearchObservable(
    extension: BaseExtension,
    commandId: string,
    query: string,
  ): Observable<ExtensionSearchResult> {
    const extId = `${extension.id}:${commandId}`
    const extensionTimer = this.perfLogger.time(`Extension search ${extId}`)

    this.perfLogger.trace('Extension search started', { query, extension: extId })

    try {
      const searchResponse = extension.handleSearch(commandId, { query, withPrefix: false })

      // Check if this is a Promise
      if ('then' in searchResponse) {
        return from(searchResponse).pipe(
          map((promiseResponse) => {
            const duration = extensionTimer.end()
            const resultCount = promiseResponse.success ? (promiseResponse.data || []).length : 0

            this.perfLogger.trace('Extension promise resolved', {
              query,
              extension: extId,
              resultCount,
              duration,
            })

            return {
              results: promiseResponse.success ? promiseResponse.data || [] : [],
              extensionId: extension.id,
              duration,
              receivedAt: Date.now(),
            }
          }),
        )
      }

      // Extension returns SearchResponseStream
      if (isStreamResponse(searchResponse)) {
        if (!searchResponse.success) {
          this.perfLogger.trace('Extension stream failed', { query, extension: extId })
          return EMPTY
        }

        return searchResponse.stream.pipe(
          map((results) => {
            const duration = extensionTimer.end()

            this.perfLogger.trace('Extension stream results', {
              query,
              extension: extId,
              resultCount: results.length,
              duration,
            })

            return {
              results,
              extensionId: extension.id,
              duration,
              receivedAt: Date.now(),
            }
          }),
        )
      }

      this.perfLogger.trace('Unknown extension response type', { extension: extId })
      throw new Error(`Unknown search response type from extension ${extension.id}`)
    }
    catch (error) {
      const duration = extensionTimer.end()

      this.perfLogger.trace('Extension search error', {
        query,
        extension: extId,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      })

      return new Observable((subscriber) => {
        subscriber.next({
          results: [],
          extensionId: extension.id,
          duration,
          receivedAt: Date.now(),
        })
        subscriber.complete()
      })
    }
  }

  /**
   * Initialize extensions for streaming search
   */
  initializeExtensions(searchExtensions: Array<{ extension: BaseExtension, commandId: string }>): void {
    this.perfLogger.trace('Extensions initialized', { extensionCount: searchExtensions.length })
    this.currentExtensions = searchExtensions
  }

  /**
   * Get search results stream
   */
  getSearchResults(): Observable<{ query: string, results: SearchResult[], activeCommand?: Command }> {
    return this.resultsStream$
  }

  /**
   * Update search query (debounced with race condition protection)
   */
  updateSearchQuery(query: string): void {
    this.perfLogger.trace('Search query updated', { query })
    this.searchSubject.next(query)
  }

  /**
   * Stop current search
   */
  stopSearch(): void {
    this.perfLogger.trace('Search stopped')
    this.searchSubject.next('')
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.searchSubject.complete()
    this.perfLogger.trace('StreamingSearchService destroyed')
  }
}
