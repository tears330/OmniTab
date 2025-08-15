import type {
  ActionPayload,
  ExtensionMessage,
  ExtensionResponse,
  SearchPayload,
} from '../../types/extension'
import type {
  SearchResponsePromise,
  SearchResponseStream,
} from '../../types/streaming'

/**
 * Message wrapper for the message broker system
 */
export interface BrokerMessage {
  id: string
  timestamp: number
  source: 'content' | 'background' | 'popup'
  message: ExtensionMessage
}

/**
 * Response wrapper for the message broker system
 */
export interface BrokerResponse {
  id: string
  response: ExtensionResponse
}

/**
 * Extension handlers interface for background broker
 */
export interface ExtensionHandlers {
  handleSearch: (
    commandId: string,
    payload: SearchPayload
  ) => Promise<SearchResponsePromise> | SearchResponseStream
  handleAction: (
    commandId: string,
    payload: ActionPayload
  ) => Promise<ExtensionResponse>
}

/**
 * Pending request tracking interface
 */
export interface PendingRequest {
  resolve: (value: ExtensionResponse) => void
  reject: (error: Error) => void
  timeout: ReturnType<typeof setTimeout>
}

/**
 * Message broker source types
 */
export type BrokerSource = 'content' | 'popup'

/**
 * Message broker configuration
 */
export interface BrokerConfig {
  timeout?: number
  source?: BrokerSource
}
