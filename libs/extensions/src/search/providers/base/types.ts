/**
 * Common types for search providers
 */

/**
 * Search suggestion from a provider
 */
export interface SearchSuggestion {
  /** Unique identifier for this suggestion */
  id: string
  /** Display text for the suggestion */
  text: string
  /** Query to search for */
  query: string
  /** Search URL for this suggestion */
  url: string
  /** Provider that generated this suggestion */
  providerId: string
  /** Provider name for display */
  providerName: string
  /** Icon URL for the provider */
  providerIcon: string
  /** Confidence score (0-1) for this suggestion */
  confidence?: number
}

/**
 * Search options passed to providers
 */
export interface SearchOptions {
  /** Language preference */
  language?: string
  /** Region preference */
  region?: string
  /** Maximum number of suggestions to return */
  maxSuggestions?: number
  /** Request timeout in milliseconds */
  timeout?: number
  /** Additional provider-specific options */
  [key: string]: any
}

/**
 * Cache configuration for providers
 */
export interface CacheConfig {
  /** Whether caching is enabled */
  enabled: boolean
  /** Time to live in milliseconds (default: 24 hours) */
  ttl?: number
  /** Maximum number of cache entries (default: 1000) */
  maxSize?: number
}

/**
 * Provider configuration
 */
export interface ProviderConfig {
  /** Whether this provider is enabled */
  enabled: boolean
  /** Priority in results (1 = highest) */
  priority: number
  /** Maximum suggestions from this provider */
  maxSuggestions: number
  /** Cache configuration */
  cacheConfig?: CacheConfig
}
