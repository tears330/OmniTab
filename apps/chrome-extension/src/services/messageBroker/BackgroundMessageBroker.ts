import type {
  ActionPayload,
  ExtensionResponse,
  SearchPayload,
} from '../../types/extension'

import type {
  BrokerMessage,
  BrokerResponse,
  ExtensionHandlers,
} from './types'

/**
 * Message broker for the background script (service worker)
 * Handles incoming messages from content scripts and popups
 * Routes messages to appropriate extensions and sends responses back
 */
export class BackgroundMessageBroker {
  private readonly extensions = new Map<string, ExtensionHandlers>()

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
      const extension = this.extensions.get(extensionId)
      if (!extension) {
        throw new Error(`Extension ${extensionId} not found`)
      }

      let response: ExtensionResponse

      if (type === 'search') {
        response = await extension.handleSearch(
          commandId,
          payload as SearchPayload,
        )
      }
      else if (type === 'execute') {
        response = await extension.handleAction(
          commandId,
          payload as ActionPayload,
        )
      }
      else {
        throw new Error(`Unknown message type: ${type}`)
      }

      await this.sendResponse(id, response, source, tabId)
    }
    catch (error) {
      const errorResponse: ExtensionResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }

      await this.sendResponse(id, errorResponse, source, tabId)
    }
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
