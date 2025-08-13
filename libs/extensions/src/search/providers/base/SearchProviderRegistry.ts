/**
 * Registry for managing search providers
 */

import type { ISearchProvider } from './SearchProvider'

/**
 * Registry to manage all search providers
 */
export class SearchProviderRegistry {
  private providers = new Map<string, ISearchProvider>()

  /**
   * Register a search provider
   */
  registerProvider(provider: ISearchProvider): void {
    if (this.providers.has(provider.id)) {
      console.warn(`Search provider with id '${provider.id}' is already registered`)
      return
    }
    this.providers.set(provider.id, provider)
  }

  /**
   * Unregister a search provider
   */
  unregisterProvider(providerId: string): boolean {
    return this.providers.delete(providerId)
  }

  /**
   * Get a specific provider by ID
   */
  getProvider(providerId: string): ISearchProvider | undefined {
    return this.providers.get(providerId)
  }

  /**
   * Get all registered providers
   */
  getAllProviders(): ISearchProvider[] {
    return Array.from(this.providers.values())
  }

  /**
   * Get only enabled providers, sorted by priority
   */
  getEnabledProviders(): ISearchProvider[] {
    return Array.from(this.providers.values())
      .filter(provider => provider.isEnabled())
      .sort((a, b) => a.config.priority - b.config.priority)
  }

  /**
   * Check if a provider is registered
   */
  hasProvider(providerId: string): boolean {
    return this.providers.has(providerId)
  }

  /**
   * Get the number of registered providers
   */
  getProviderCount(): number {
    return this.providers.size
  }

  /**
   * Clear all registered providers
   */
  clear(): void {
    this.providers.clear()
  }
}

// Global registry instance
export const searchProviderRegistry = new SearchProviderRegistry()
