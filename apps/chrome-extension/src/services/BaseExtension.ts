/**
 * Base extension class that all extensions must extend
 */

import type {
  ActionPayload,
  Command,
  Extension,
  ExtensionResponse,
  SearchPayload,
} from '../types/extension'
import type {
  SearchResponsePromise,
  SearchResponseStream,
} from '../types/streaming'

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
  ): Promise<SearchResponsePromise> | SearchResponseStream

  abstract handleAction(
    commandId: string,
    payload: ActionPayload
  ): Promise<ExtensionResponse>
}
