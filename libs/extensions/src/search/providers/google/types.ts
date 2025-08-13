/**
 * Google-specific types
 */

import type { ProviderConfig } from '../base/types'

/**
 * Google search provider configuration
 */
export interface GoogleProviderConfig extends ProviderConfig {
  /** Enable safe search filtering */
  safeSearch: boolean
}

/**
 * Google Autocomplete API response format
 */
export type GoogleAutocompleteResponse = [
  string, // The original query
  string[], // Array of suggestions
  string[]?, // Array of types (optional)
  any?, // Additional metadata (optional)
]

/**
 * Options specific to Google provider
 */
export interface GoogleSearchOptions {
  /** Safe search setting */
  safeSearch?: boolean
}
