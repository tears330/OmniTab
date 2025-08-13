/**
 * Google Autocomplete API client
 */

import type { GoogleAutocompleteResponse, GoogleSearchOptions } from './types'
import { httpClient } from '../../services/httpClient'

/**
 * Client for Google's autocomplete API
 */
export class GoogleApiClient {
  private static readonly BASE_URL = 'https://suggestqueries.google.com/complete/search'

  /**
   * Get autocomplete suggestions from Google
   */
  async getSuggestions(
    query: string,
    options: GoogleSearchOptions = {},
  ): Promise<string[]> {
    if (!query || !query.trim()) {
      return []
    }

    try {
      const params = new URLSearchParams({
        client: 'chrome',
        q: query.trim(),
      })

      // Add safe search if enabled
      if (options.safeSearch) {
        params.set('safe', 'active')
      }

      const url = `${GoogleApiClient.BASE_URL}?${params.toString()}`

      const response = await httpClient.get(url).json<GoogleAutocompleteResponse>()

      // Google returns format: [query, [suggestions], ...]
      if (Array.isArray(response) && response.length >= 2 && Array.isArray(response[1])) {
        return response[1].filter(suggestion => typeof suggestion === 'string')
      }

      return []
    }
    catch (error) {
      console.warn('Google autocomplete API error:', error)
      return []
    }
  }
}
