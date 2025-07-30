/**
 * TopSites Extension Actions
 * Individual action functions for top sites operations
 */

import type { ExtensionResponse } from '../../../../apps/chrome-extension/src/types/extension'

/**
 * Open a top site URL in a new tab
 */
export async function openTopSite(url: string): Promise<ExtensionResponse> {
  try {
    await chrome.tabs.create({ url, active: true })

    return {
      success: true,
      data: { action: 'opened', url },
    }
  }
  catch (_error) {
    return {
      success: false,
      error: _error instanceof Error ? _error.message : 'Failed to open top site',
    }
  }
}

/**
 * Handle search command for top sites
 */
export async function handleTopSitesSearch(): Promise<ExtensionResponse> {
  // This is mainly for action-based searches, actual search is handled in handleSearch
  return {
    success: true,
    data: { action: 'search_ready' },
  }
}
