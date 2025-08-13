import type {
  ActionPayload,
  ExtensionMessage,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
} from '../../types/extension'

import type {
  BrokerConfig,
  BrokerMessage,
  BrokerResponse,
  BrokerSource,
  PendingRequest,
} from './types'

/**
 * Message broker for content scripts and popup contexts
 * Handles communication from frontend contexts to the background script
 */
export class ContentMessageBroker {
  private readonly pendingRequests = new Map<string, PendingRequest>()
  private readonly timeout: number
  private readonly source: BrokerSource

  constructor(config: BrokerConfig = {}) {
    this.timeout = config.timeout ?? 5000
    this.source = config.source ?? 'content'

    // Listen for responses from background
    chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
      if (message.type === 'broker-response') {
        this.handleResponse(message as BrokerResponse)
      }
      // Return false to indicate we're not sending a response
      return false
    })
  }

  /**
   * Send a search request to an extension
   */
  async sendSearchRequest(
    extensionId: string,
    commandId: string,
    query: string,
    withPrefix = false,
  ): Promise<SearchResponse> {
    const payload: SearchPayload = { query, withPrefix }
    return this.sendMessage({
      extensionId,
      commandId,
      type: 'search',
      payload,
    }) as Promise<SearchResponse>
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
   * Clean up and destroy the broker
   */
  destroy(): void {
    // Clear all pending requests
    this.pendingRequests.forEach(({ reject, timeout }) => {
      clearTimeout(timeout)
      reject(new Error('Message broker destroyed'))
    })
    this.pendingRequests.clear()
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
