/**
 * Google search provider implementation
 */

import type { SearchOptions, SearchSuggestion } from '../base/types'
import type { GoogleProviderConfig, GoogleSearchOptions } from './types'
import { BaseSearchProvider } from '../base/SearchProvider'
import { GoogleApiClient } from './GoogleApiClient'

/**
 * Google search provider
 */
export class GoogleSearchProvider extends BaseSearchProvider {
  readonly id = 'google'
  readonly name = 'Google'
  readonly icon = 'https://www.google.com/favicon.ico'

  private apiClient: GoogleApiClient
  private providerConfig: GoogleProviderConfig

  constructor(config: GoogleProviderConfig) {
    super(config)
    this.providerConfig = config
    this.apiClient = new GoogleApiClient()
  }

  /**
   * Fetch search suggestions from Google's autocomplete API
   */
  protected async fetchSuggestions(query: string, options: SearchOptions = {}): Promise<SearchSuggestion[]> {
    const validatedQuery = this.validateQuery(query)
    if (!validatedQuery || !this.isEnabled()) {
      return []
    }

    try {
      const googleOptions: GoogleSearchOptions = {
        safeSearch: this.providerConfig.safeSearch,
      }

      const suggestions = await this.apiClient.getSuggestions(validatedQuery, googleOptions)

      const searchSuggestions = suggestions.map((suggestionText) => {
        const searchUrl = this.getSearchUrl(suggestionText, options)
        return this.createSuggestion(
          suggestionText,
          suggestionText,
          searchUrl,
          0.8, // High confidence for Google suggestions
        )
      })

      return this.limitSuggestions(searchSuggestions)
    }
    catch (error) {
      console.warn('Google search provider error:', error)
      // Fallback: return direct search suggestion
      return [this.createDirectSearchSuggestion(validatedQuery, options)]
    }
  }

  /**
   * Get Google search URL for a query
   */
  getSearchUrl(query: string, _options: SearchOptions = {}): string {
    const validatedQuery = this.validateQuery(query)
    if (!validatedQuery) {
      return 'https://www.google.com'
    }

    const params = new URLSearchParams({
      q: validatedQuery,
    })

    // Add safe search if enabled
    if (this.providerConfig.safeSearch) {
      params.set('safe', 'active')
    }

    return `https://www.google.com/search?${params.toString()}`
  }

  /**
   * Update Google-specific configuration
   */
  updateGoogleConfig(config: Partial<GoogleProviderConfig>): void {
    this.providerConfig = { ...this.providerConfig, ...config }
    this.updateConfig(config)
  }

  /**
   * Get current Google-specific configuration
   */
  getGoogleConfig(): GoogleProviderConfig {
    return { ...this.providerConfig }
  }

  /**
   * Create a direct search suggestion as fallback
   */
  private createDirectSearchSuggestion(query: string, options: SearchOptions = {}): SearchSuggestion {
    const searchUrl = this.getSearchUrl(query, options)
    return this.createSuggestion(
      `Search Google for "${query}"`,
      query,
      searchUrl,
      0.9, // High confidence for direct search
    )
  }
}
