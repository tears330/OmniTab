import type {
  ActionPayload,
  Command,
  ExtensionResponse,
  SearchPayload,
  SearchResult,
} from '../../types/extension'

import type {
  BrokerMessage,
  BrokerResponse,
  ExtensionHandlers,
} from './types'

import { createLogger } from '../../utils/logger'
import { ExtensionRegistry } from '../extensionRegistry'

/**
 * Message broker for the background script (service worker)
 * Handles incoming messages from content scripts and popups
 * Routes messages to appropriate extensions and sends responses back
 */
export class BackgroundMessageBroker {
  private readonly extensions = new Map<string, ExtensionHandlers>()
  private activeFrontends = new Map<string, { source: 'content' | 'popup', tabId?: number }>()
  private searchResultsSubscription?: any
  private logger = createLogger('BackgroundMessageBroker')

  constructor() {
    // Listen for messages from content scripts and popups
    chrome.runtime.onMessage.addListener((message, sender, _sendResponse) => {
      const brokerMessage = this.parseBrokerMessage(message)

      if (brokerMessage) {
        const messageSource = this.getMessageSource(brokerMessage)
        if (messageSource) {
          this.handleMessage(brokerMessage, sender.tab?.id, messageSource)
        }
      }

      // Return false to indicate we're not sending a response synchronously
      return false
    })

    // Listen for tab removal to clean up disconnected frontends
    chrome.tabs.onRemoved.addListener((tabId) => {
      this.cleanupTabFrontends(tabId)
    })

    // Set up search results streaming from registry to all frontends
    this.setupSearchResultsStreaming()
  }

  /**
   * Register an extension with its handlers
   */
  registerExtension(extensionId: string, handlers: ExtensionHandlers): void {
    this.extensions.set(extensionId, handlers)
  }

  /**
   * Unregister an extension
   */
  unregisterExtension(extensionId: string): void {
    this.extensions.delete(extensionId)
  }

  /**
   * Get all registered extension IDs
   */
  getRegisteredExtensions(): string[] {
    return Array.from(this.extensions.keys())
  }

  /**
   * Check if an extension is registered
   */
  isExtensionRegistered(extensionId: string): boolean {
    return this.extensions.has(extensionId)
  }

  /**
   * Get count of active frontends
   */
  getActiveFrontendsCount(): number {
    return this.activeFrontends.size
  }

  /**
   * Get active frontends info for debugging
   */
  getActiveFrontendsInfo(): Array<{ source: string, tabId?: number }> {
    return Array.from(this.activeFrontends.values()).map(({ source, tabId }) => ({ source, tabId }))
  }

  /**
   * Parse incoming message to extract BrokerMessage
   */
  private parseBrokerMessage(message: any): BrokerMessage | null {
    // Check if this is a direct BrokerMessage
    if (
      message.id
      && message.timestamp
      && message.source
      && message.message
    ) {
      return message as BrokerMessage
    }

    // Check if this is the wrapper format used by tests
    if (
      (message.source === 'content' || message.source === 'popup')
      && message.message
    ) {
      return message as BrokerMessage
    }

    return null
  }

  /**
   * Determine the source of the message
   */
  private getMessageSource(brokerMessage: BrokerMessage): 'content' | 'popup' | null {
    if (brokerMessage.source === 'content' || brokerMessage.source === 'popup') {
      return brokerMessage.source
    }
    return null
  }

  /**
   * Handle incoming message and route to appropriate extension
   */
  private async handleMessage(
    brokerMessage: BrokerMessage,
    tabId?: number,
    source?: 'content' | 'popup',
  ): Promise<void> {
    const { id, message } = brokerMessage
    const { extensionId, commandId, type, payload } = message

    try {
      let response: ExtensionResponse

      // Handle streaming messages directly (not routed to extensions)
      if (type === 'register-frontend') {
        this.registerFrontend(source!, tabId)
        response = { success: true }
      }
      else if (type === 'update-query') {
        this.handleUpdateQuery(payload as SearchPayload)
        response = { success: true }
      }
      else if (type === 'stop-search') {
        this.handleStopSearch()
        response = { success: true }
      }
      else {
        // Route to specific extension
        const extension = this.extensions.get(extensionId)
        if (!extension) {
          throw new Error(`Extension ${extensionId} not found`)
        }

        if (type === 'execute') {
          response = await extension.handleAction(
            commandId,
            payload as ActionPayload,
          )
        }
        else if (type === 'search') {
          const searchResponse = await extension.handleSearch(
            commandId,
            payload as SearchPayload,
          )
          // Convert search response to standard extension response
          if (searchResponse.success) {
            response = {
              success: true,
              data: 'data' in searchResponse ? searchResponse.data : undefined,
            }
          }
          else {
            response = {
              success: false,
              error: searchResponse.error,
            }
          }
        }
        else {
          throw new Error(`Unknown message type: ${type}`)
        }
      }

      await this.sendResponse(id, response, source, tabId)
    }
    catch (error) {
      this.logger.error(`Message handling error for ${message.extensionId}:${message.commandId}:${message.type}:`, error)
      const errorResponse: ExtensionResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }

      await this.sendResponse(id, errorResponse, source, tabId)
    }
  }

  /**
   * Register active frontend
   */
  private registerFrontend(source: 'content' | 'popup', tabId?: number): void {
    const frontendId = this.getFrontendId(source, tabId)
    this.activeFrontends.set(frontendId, { source, tabId })
    this.logger.info(`Frontend registered: ${source}${tabId ? ` (tab ${tabId})` : ''} [${this.activeFrontends.size} total frontends]`)
  }

  /**
   * Generate unique frontend ID
   */
  private getFrontendId(source: 'content' | 'popup', tabId?: number): string {
    return `${source}${tabId ? `-${tabId}` : ''}`
  }

  /**
   * Clean up frontends for a specific tab
   */
  private cleanupTabFrontends(tabId: number): void {
    const frontendId = this.getFrontendId('content', tabId)
    if (this.activeFrontends.has(frontendId)) {
      this.activeFrontends.delete(frontendId)
      this.logger.info(`Frontend cleaned up for closed tab ${tabId} [${this.activeFrontends.size} remaining]`)
    }
  }

  /**
   * Setup streaming search results from registry to active frontend
   */
  private setupSearchResultsStreaming(): void {
    // Clean up existing subscription
    if (this.searchResultsSubscription) {
      this.searchResultsSubscription.unsubscribe()
    }

    const registry = ExtensionRegistry.getInstance()

    // Subscribe to registry search results and forward to active frontend
    this.searchResultsSubscription = registry.getSearchResults().subscribe({
      next: ({ query, results, activeCommand }) => {
        this.sendSearchResults(query, results, activeCommand)
      },
      error: (error) => {
        this.logger.error('Search results streaming error:', error)
      },
    })

    this.logger.info('Search results streaming setup complete')
  }

  /**
   * Send search results to all active frontends
   */
  private async sendSearchResults(query: string, results: SearchResult[], activeCommand?: Command): Promise<void> {
    if (this.activeFrontends.size === 0) {
      return // No active frontends to send to
    }

    const message = {
      type: 'search-results',
      query,
      results,
      activeCommand,
    }

    const sendPromises = Array.from(this.activeFrontends.values()).map(async (frontend) => {
      try {
        if (frontend.source === 'popup') {
          await chrome.runtime.sendMessage(message)
        }
        else if (frontend.tabId !== undefined) {
          await chrome.tabs.sendMessage(frontend.tabId, message)
        }
      }
      catch (_error) {
        // Frontend might be disconnected, remove it from active list
        const frontendId = this.getFrontendId(frontend.source, frontend.tabId)
        this.activeFrontends.delete(frontendId)
        this.logger.info(`Frontend disconnected and removed: ${frontend.source}${frontend.tabId ? ` (tab ${frontend.tabId})` : ''} [${this.activeFrontends.size} remaining]`)
      }
    })

    await Promise.allSettled(sendPromises)
  }

  /**
   * Handle query update for debounced processing
   */
  private handleUpdateQuery(payload: SearchPayload): void {
    const registry = ExtensionRegistry.getInstance()
    registry.updateSearchQuery(payload.query)
  }

  /**
   * Handle stop search request
   */
  private handleStopSearch(): void {
    const registry = ExtensionRegistry.getInstance()
    registry.stopSearch()
  }

  /**
   * Send response back to the requesting context
   */
  private async sendResponse(
    messageId: string,
    response: ExtensionResponse,
    source?: 'content' | 'popup',
    tabId?: number,
  ): Promise<void> {
    const brokerResponse: BrokerResponse = {
      id: messageId,
      response,
    }

    const responseMessage = {
      type: 'broker-response',
      ...brokerResponse,
    }

    try {
      if (source === 'popup') {
        // For popup, send message directly to runtime
        await chrome.runtime.sendMessage(responseMessage)
      }
      else if (tabId !== undefined) {
        // For content script, send message to tab
        await chrome.tabs.sendMessage(tabId, responseMessage)
      }
      else {
        console.warn('Cannot send response: missing target information')
      }
    }
    catch (error) {
      console.error('Failed to send response:', error)
    }
  }
}
