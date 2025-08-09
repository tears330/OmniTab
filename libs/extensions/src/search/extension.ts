import type {
  ActionPayload,
  Command,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
} from '../../../../apps/chrome-extension/src/types/extension'

import { BaseExtension } from '../../../../apps/chrome-extension/src/services/extensionRegistry'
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
import { generateSearchSuggestions } from './search'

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

  async handleSearch(
    commandId: string,
    payload: SearchPayload,
  ): Promise<SearchResponse> {
    if (commandId !== SearchCommandId.SEARCH) {
      return {
        success: false,
        error: SEARCH_MESSAGES.UNKNOWN_COMMAND(commandId),
      }
    }

    try {
      const suggestions = generateSearchSuggestions(payload.query)

      return {
        success: true,
        data: suggestions,
      }
    }
    catch (_error) {
      return {
        success: false,
        error:
          _error instanceof Error
            ? _error.message
            : SEARCH_MESSAGES.SEARCH_FAILED,
      }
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
