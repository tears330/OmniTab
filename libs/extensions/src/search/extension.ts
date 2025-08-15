import type {
  ActionPayload,
  Command,
  ExtensionResponse,
  SearchPayload,
  SearchResult,
} from '../../../../apps/chrome-extension/src/types/extension'
import type { SearchResponseStream } from '../../../../apps/chrome-extension/src/types/streaming'

import { Observable } from 'rxjs'

import { BaseExtension } from '../../../../apps/chrome-extension/src/services/BaseExtension'
import { getExtensionIconUrl } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import { openSearch } from './actions'
import {
  SEARCH_ALIASES,
  SEARCH_EXTENSION_DESCRIPTION,
  SEARCH_EXTENSION_ID,
  SEARCH_EXTENSION_NAME,
  SEARCH_MESSAGES,
  SEARCH_PLACEHOLDERS,
  SearchActionId,
  SearchCommandId,
  SearchCommandType,
} from './constants'
import { generateImmediateSearchResult, generateSearchSuggestions } from './search'

class SearchExtension extends BaseExtension {
  id = SEARCH_EXTENSION_ID

  name = SEARCH_EXTENSION_NAME

  description = SEARCH_EXTENSION_DESCRIPTION

  icon = getExtensionIconUrl('public/search_icon.png')

  commands: Command[] = [
    {
      id: SearchCommandId.SEARCH,
      name: 'Web Search',
      description: 'Search the web with various search engines',
      alias: [...SEARCH_ALIASES.SEARCH],
      type: SearchCommandType.SEARCH,
      placeholder: SEARCH_PLACEHOLDERS.SEARCH,
    },
  ]

  handleSearch(
    commandId: string,
    payload: SearchPayload,
  ): SearchResponseStream {
    if (commandId !== SearchCommandId.SEARCH) {
      return {
        success: false,
        error: SEARCH_MESSAGES.UNKNOWN_COMMAND(commandId),
        stream: new Observable<SearchResult[]>((subscriber) => {
          subscriber.next([])
          subscriber.complete()
        }),
      }
    }

    // Use default search preferences for now
    // TODO: In a real implementation, this should come from the settings service
    const searchPreferences = {
      engines: {
        google: {
          enabled: true,
          priority: 1,
          maxSuggestions: 5,
          safeSearch: false,
          cacheConfig: {
            enabled: true,
            ttl: 86400000, // 24 hours
            maxSize: 1000,
          },
        },
      },
      globalSettings: {
        enableSuggestions: true,
        totalMaxSuggestions: 8,
        suggestionTimeout: 3000,
      },
    }

    const stream = new Observable<SearchResult[]>((subscriber) => {
      try {
        // Phase 1: Emit immediate search result
        const immediateResults = generateImmediateSearchResult(payload.query, searchPreferences)
        subscriber.next(immediateResults)

        // Phase 2: Fetch and emit enhanced results with suggestions (async)
        generateSearchSuggestions(payload.query, searchPreferences)
          .then((enhancedResults) => {
            subscriber.next(enhancedResults)
            subscriber.complete()
          })
          .catch((error) => {
            // If suggestions fail, complete with immediate results only
            console.warn('Search suggestions failed:', error)
            subscriber.complete()
          })
      }
      catch (error) {
        subscriber.error(error)
      }
    })

    return {
      success: true,
      stream,
    }
  }

  async handleAction(
    commandId: string,
    payload: ActionPayload,
  ): Promise<ExtensionResponse> {
    try {
      if (
        payload.actionId === SearchActionId.OPEN
        && payload.metadata?.['url']
      ) {
        return openSearch(payload.metadata['url'] as string)
      }

      return {
        success: false,
        error: SEARCH_MESSAGES.UNKNOWN_ACTION(
          commandId,
          payload.actionId || '',
        ),
      }
    }
    catch (_error) {
      return {
        success: false,
        error:
          _error instanceof Error
            ? _error.message
            : SEARCH_MESSAGES.ACTION_FAILED,
      }
    }
  }
}

export default SearchExtension
