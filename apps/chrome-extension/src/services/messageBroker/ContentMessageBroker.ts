import type { Observable } from 'rxjs'

import type {
  ActionPayload,
  Command,
  ExtensionMessage,
  ExtensionResponse,
  SearchResult,
} from '../../types/extension'

import type {
  BrokerConfig,
  BrokerMessage,
  BrokerResponse,
  BrokerSource,
  PendingRequest,
} from './types'
import { Subject } from 'rxjs'
import { createLogger } from '../../utils/logger'

/**
 * Message broker for content scripts and popup contexts
 * Handles communication from frontend contexts to the background script
 */
export class ContentMessageBroker {
  private readonly pendingRequests = new Map<string, PendingRequest>()
  private readonly timeout: number
  private readonly source: BrokerSource
  private readonly searchResultsSubject = new Subject<{ results: SearchResult[], activeCommand?: Command }>()
  private logger: ReturnType<typeof createLogger>

  constructor(config: BrokerConfig = {}) {
    this.timeout = config.timeout ?? 5000
    this.source = config.source ?? 'content'
    this.logger = createLogger(`ContentMessageBroker-${this.source}`)

    // Register this frontend with background
    this.registerWithBackground()

    // Listen for responses and search results from background
    chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
      if (message.type === 'broker-response') {
        this.handleResponse(message as BrokerResponse)
      }
      else if (message.type === 'search-results') {
        this.handleSearchResults(message)
      }
      // Return false to indicate we're not sending a response
      return false
    })
  }

  /**
   * Send an action request to an extension
   */
  async sendActionRequest(
    extensionId: string,
    commandId: string,
    actionId: string,
    resultId?: string,
    metadata?: Record<string, unknown>,
  ): Promise<ExtensionResponse> {
    const payload: ActionPayload = { actionId, resultId, metadata }
    return this.sendMessage({
      extensionId,
      commandId,
      type: 'execute',
      payload,
    })
  }

  /**
   * Register this frontend with the background script
   */
  private registerWithBackground(): void {
    this.sendMessage({
      extensionId: 'core',
      commandId: 'streaming-search',
      type: 'register-frontend',
      payload: {},
    }).catch(() => {
      // Ignore registration errors - not critical
    })
  }

  /**
   * Handle search results from background
   */
  private handleSearchResults(message: { query: string, results: SearchResult[], activeCommand?: Command }): void {
    this.logger.info(`Received ${message.results.length} search results for query: "${message.query}"${message.activeCommand ? ` with active command: ${message.activeCommand.name}` : ''}`)
    this.searchResultsSubject.next({ results: message.results, activeCommand: message.activeCommand })
  }

  /**
   * Get search results stream
   */
  getSearchResults(): Observable<{ results: SearchResult[], activeCommand?: Command }> {
    return this.searchResultsSubject.asObservable()
  }

  /**
   * Update search query for debounced processing
   */
  updateSearchQuery(query: string): void {
    this.sendMessage({
      extensionId: 'core',
      commandId: 'streaming-search',
      type: 'update-query',
      payload: { query },
    }).catch(() => {
      // Ignore errors for query updates
    })
  }

  /**
   * Stop current streaming search
   */
  stopSearch(): void {
    this.sendMessage({
      extensionId: 'core',
      commandId: 'streaming-search',
      type: 'stop-search',
      payload: {},
    }).catch(() => {
      // Ignore errors for stop search
    })
  }

  /**
   * Clean up and destroy the broker
   */
  destroy(): void {
    // Clear all pending requests
    this.pendingRequests.forEach(({ reject, timeout }) => {
      clearTimeout(timeout)
      reject(new Error('Message broker destroyed'))
    })
    this.pendingRequests.clear()

    // Complete search results subject
    this.searchResultsSubject.complete()
  }

  /**
   * Send a message to the background script
   */
  private async sendMessage(message: ExtensionMessage): Promise<ExtensionResponse> {
    const messageId = this.generateId()
    const brokerMessage: BrokerMessage = {
      id: messageId,
      timestamp: Date.now(),
      source: this.source,
      message,
    }

    return new Promise((resolve, reject) => {
      // Set up timeout
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(messageId)
        reject(new Error(`Request timeout after ${this.timeout}ms`))
      }, this.timeout)

      // Store the request
      this.pendingRequests.set(messageId, { resolve, reject, timeout })

      // Send the message
      chrome.runtime.sendMessage(brokerMessage).catch((error) => {
        this.pendingRequests.delete(messageId)
        clearTimeout(timeout)
        reject(new Error(`Failed to send message: ${error.message}`))
      })
    })
  }

  /**
   * Handle response from background script
   */
  private handleResponse(response: BrokerResponse): void {
    const pending = this.pendingRequests.get(response.id)
    if (pending) {
      clearTimeout(pending.timeout)
      this.pendingRequests.delete(response.id)
      pending.resolve(response.response)
    }
  }

  /**
   * Generate unique message ID
   */
  private generateId(): string {
    return `${this.source}-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
  }
}
