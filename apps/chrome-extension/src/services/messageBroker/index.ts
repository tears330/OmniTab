/**
 * Message Broker System
 *
 * This module provides a comprehensive message broker system for Chrome extension
 * communication between content scripts, popup, and background script contexts.
 *
 * Architecture:
 * - ContentMessageBroker: Handles frontend -> background communication
 * - BackgroundMessageBroker: Handles background script message routing
 * - BrokerFactory: Manages singleton instances and lifecycle
 *
 * Usage:
 * ```typescript
 * // In content script or popup
 * import { getContentBroker, getPopupBroker } from './messageBroker'
 * const broker = getContentBroker()
 * const response = await broker.sendActionRequest(extensionId, commandId, actionId)
 *
 * // In background script
 * import { getBackgroundBroker } from './messageBroker'
 * const broker = getBackgroundBroker()
 * broker.registerExtension(extensionId, handlers)
 * ```
 */

// Export main classes
export { BackgroundMessageBroker } from './BackgroundMessageBroker'

// Export factory and singleton functions
export {
  BrokerFactory,
  getBackgroundBroker,
  getContentBroker,
  getPopupBroker,
} from './brokerFactory'

export { ContentMessageBroker } from './ContentMessageBroker'

// Export types
export type {
  BrokerConfig,
  BrokerMessage,
  BrokerResponse,
  BrokerSource,
  ExtensionHandlers,
  PendingRequest,
} from './types'
