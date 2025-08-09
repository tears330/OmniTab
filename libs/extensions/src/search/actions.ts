/**
 * Search extension action functions
 */

import type { ExtensionResponse } from '../../../../apps/chrome-extension/src/types/extension'

import { SEARCH_MESSAGES } from './constants'

/**
 * Opens a search in a new tab
 */
export async function openSearch(
  searchUrl: string,
): Promise<ExtensionResponse> {
  try {
    await chrome.tabs.create({ url: searchUrl })

    return {
      success: true,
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
