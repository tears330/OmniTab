/**
 * Base search provider interface and abstract class
 */

import type { ProviderConfig, SearchOptions, SearchSuggestion } from './types'
import { LRUCache } from 'lru-cache'

/**
 * Interface that all search providers must implement
 */
export interface ISearchProvider {
  /** Unique identifier for this provider */
  readonly id: string
  /** Display name for this provider */
  readonly name: string
  /** Icon URL for this provider */
  readonly icon: string
  /** Provider configuration */
  readonly config: ProviderConfig

  /**
   * Get search suggestions for a query
   */
  getSuggestions: (query: string, options?: SearchOptions) => Promise<SearchSuggestion[]>

  /**
   * Get direct search URL for a query
   */
  getSearchUrl: (query: string, options?: SearchOptions) => string

  /**
   * Check if this provider is enabled
   */
  isEnabled: () => boolean

  /**
   * Update provider configuration
   */
  updateConfig: (config: Partial<ProviderConfig>) => void
}

/**
 * Abstract base class for search providers
 */
export abstract class BaseSearchProvider implements ISearchProvider {
  abstract readonly id: string
  abstract readonly name: string
  abstract readonly icon: string

  protected _config: ProviderConfig
  private cache?: LRUCache<string, SearchSuggestion[]>

  constructor(config: ProviderConfig) {
    this._config = { ...config }
    this.initializeCache()
  }

  /**
   * Initialize cache if enabled in configuration
   */
  private initializeCache(): void {
    if (this._config.cacheConfig?.enabled) {
      this.cache = new LRUCache({
        max: this._config.cacheConfig.maxSize || 1000,
        ttl: this._config.cacheConfig.ttl || 86400000, // 24 hours default
      })
    }
  }

  get config(): ProviderConfig {
    return { ...this._config }
  }

  isEnabled(): boolean {
    return this._config.enabled
  }

  updateConfig(config: Partial<ProviderConfig>): void {
    this._config = { ...this._config, ...config }
    // Reinitialize cache if cache config changed
    if (config.cacheConfig) {
      this.initializeCache()
    }
  }

  /**
   * Get search suggestions with automatic caching
   */
  async getSuggestions(query: string, options: SearchOptions = {}): Promise<SearchSuggestion[]> {
    if (!this.cache) {
      return this.fetchSuggestions(query, options)
    }

    const cacheKey = this.generateCacheKey(query, options)
    const cached = this.cache.get(cacheKey)

    if (cached) {
      return cached
    }

    const result = await this.fetchSuggestions(query, options)
    this.cache.set(cacheKey, result)
    return result
  }

  /**
   * Abstract method for providers to implement - actual suggestion fetching
   */
  protected abstract fetchSuggestions(query: string, options?: SearchOptions): Promise<SearchSuggestion[]>

  /**
   * Abstract method for getting search URL
   */
  abstract getSearchUrl(query: string, options?: SearchOptions): string

  /**
   * Generate cache key from query and options
   */
  private generateCacheKey(query: string, options: SearchOptions = {}): string {
    const normalizedQuery = query.toLowerCase().trim()
    const optionsHash = this.hashOptions(options)
    return `${this.id}:${normalizedQuery}:${optionsHash}`
  }

  /**
   * Create hash from relevant options that affect results
   */
  private hashOptions(options: SearchOptions = {}): string {
    // Extract only options that affect search results
    const relevantOptions: Record<string, any> = {}

    // Add any options that would change the API response
    if (options['language'])
      relevantOptions['language'] = options['language']
    if (options['region'])
      relevantOptions['region'] = options['region']
    if ((options as any)['safeSearch'] !== undefined)
      relevantOptions['safeSearch'] = (options as any)['safeSearch']

    // Create a stable hash
    const optionsString = JSON.stringify(relevantOptions, Object.keys(relevantOptions).sort())
    return btoa(optionsString).substring(0, 8)
  }

  /**
   * Create a suggestion object with provider metadata
   */
  protected createSuggestion(
    text: string,
    query: string,
    url: string,
    confidence?: number,
  ): SearchSuggestion {
    return {
      id: `${this.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text,
      query,
      url,
      providerId: this.id,
      providerName: this.name,
      providerIcon: this.icon,
      confidence,
    }
  }

  /**
   * Validate and sanitize query input
   */
  protected validateQuery(query: string): string {
    if (!query || typeof query !== 'string') {
      return ''
    }
    return query.trim()
  }

  /**
   * Apply limits to suggestions array
   */
  protected limitSuggestions(suggestions: SearchSuggestion[]): SearchSuggestion[] {
    const limit = this._config.maxSuggestions
    return suggestions.slice(0, limit)
  }
}
