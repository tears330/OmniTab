/**
 * Main search service that orchestrates search providers
 */

import type { SearchPreferences } from '../../../../../apps/chrome-extension/src/types/settings'
import type { SearchOptions, SearchSuggestion } from '../providers/base/types'
import { searchProviderRegistry } from '../providers/base/SearchProviderRegistry'
import { GoogleSearchProvider } from '../providers/google/GoogleSearchProvider'

/**
 * Service to manage search across multiple providers
 */
export class SearchService {
  private isInitialized = false

  /**
   * Initialize the search service with providers
   */
  async initialize(preferences: SearchPreferences): Promise<void> {
    if (this.isInitialized) {
      return
    }

    // Clear existing providers
    searchProviderRegistry.clear()

    // Initialize Google provider
    if (preferences.engines.google.enabled) {
      const googleProvider = new GoogleSearchProvider(preferences.engines.google)
      searchProviderRegistry.registerProvider(googleProvider)
    }

    this.isInitialized = true
  }

  /**
   * Get search suggestions from all enabled providers
   */
  async getSearchSuggestions(
    query: string,
    preferences: SearchPreferences,
    options: SearchOptions = {},
  ): Promise<SearchSuggestion[]> {
    if (!this.isInitialized) {
      await this.initialize(preferences)
    }

    if (!preferences.globalSettings.enableSuggestions) {
      return []
    }

    const validatedQuery = query?.trim()
    if (!validatedQuery) {
      return []
    }

    try {
      const enabledProviders = searchProviderRegistry.getEnabledProviders()
      if (enabledProviders.length === 0) {
        return []
      }

      // Merge global settings with options
      const searchOptions: SearchOptions = {
        timeout: preferences.globalSettings.suggestionTimeout,
        ...options,
      }

      // Get suggestions from all providers in parallel
      const providerPromises = enabledProviders.map(async (provider) => {
        try {
          return await provider.getSuggestions(validatedQuery, searchOptions)
        }
        catch (error) {
          console.warn(`Provider ${provider.id} failed:`, error)
          return []
        }
      })

      const allSuggestions = await Promise.all(providerPromises)
      const flatSuggestions = allSuggestions.flat()

      // Sort by confidence and provider priority, then limit
      const sortedSuggestions = flatSuggestions.sort((a, b) => {
        // First by provider priority (lower number = higher priority)
        const providerA = searchProviderRegistry.getProvider(a.providerId)
        const providerB = searchProviderRegistry.getProvider(b.providerId)

        if (providerA && providerB) {
          const priorityDiff = providerA.config.priority - providerB.config.priority
          if (priorityDiff !== 0)
            return priorityDiff
        }

        // Then by confidence (higher confidence first)
        const confA = a.confidence || 0
        const confB = b.confidence || 0
        return confB - confA
      })

      // Apply global limit
      return sortedSuggestions.slice(0, preferences.globalSettings.totalMaxSuggestions)
    }
    catch (error) {
      console.error('Search service error:', error)
      return []
    }
  }

  /**
   * Get direct search URL from the highest priority provider
   */
  getDirectSearchUrl(query: string, _preferences: SearchPreferences): string {
    const validatedQuery = query?.trim()
    if (!validatedQuery) {
      return ''
    }

    const enabledProviders = searchProviderRegistry.getEnabledProviders()
    if (enabledProviders.length === 0) {
      // Fallback to Google if no providers are enabled
      return `https://www.google.com/search?q=${encodeURIComponent(validatedQuery)}`
    }

    // Use the highest priority provider
    const primaryProvider = enabledProviders[0]
    return primaryProvider.getSearchUrl(validatedQuery)
  }

  /**
   * Update provider configurations
   */
  updateProviderConfigs(preferences: SearchPreferences): void {
    // Update Google provider if it exists
    const googleProvider = searchProviderRegistry.getProvider('google') as GoogleSearchProvider
    if (googleProvider && preferences.engines.google.enabled) {
      googleProvider.updateGoogleConfig(preferences.engines.google)
    }
    else if (!preferences.engines.google.enabled && googleProvider) {
      // Disable the provider
      googleProvider.updateConfig({ enabled: false })
    }
    else if (preferences.engines.google.enabled && !googleProvider) {
      // Re-register Google provider if it was disabled
      const newGoogleProvider = new GoogleSearchProvider(preferences.engines.google)
      searchProviderRegistry.registerProvider(newGoogleProvider)
    }
  }

  /**
   * Get all registered providers
   */
  getRegisteredProviders() {
    return searchProviderRegistry.getAllProviders()
  }

  /**
   * Check if service is initialized
   */
  getInitializationStatus(): boolean {
    return this.isInitialized
  }
}

// Global search service instance
export const searchService = new SearchService()
