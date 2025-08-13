import type { BrokerConfig } from './types'
import { BackgroundMessageBroker } from './BackgroundMessageBroker'
import { ContentMessageBroker } from './ContentMessageBroker'

/**
 * Singleton instances for message brokers
 */
class BrokerFactory {
  private static contentBroker: ContentMessageBroker | null = null
  private static popupBroker: ContentMessageBroker | null = null
  private static backgroundBroker: BackgroundMessageBroker | null = null

  /**
   * Get or create content script message broker
   */
  static getContentBroker(config?: BrokerConfig): ContentMessageBroker {
    if (!BrokerFactory.contentBroker) {
      BrokerFactory.contentBroker = new ContentMessageBroker({
        ...config,
        source: 'content',
      })
    }
    return BrokerFactory.contentBroker
  }

  /**
   * Get or create popup message broker
   */
  static getPopupBroker(config?: BrokerConfig): ContentMessageBroker {
    if (!BrokerFactory.popupBroker) {
      BrokerFactory.popupBroker = new ContentMessageBroker({
        ...config,
        source: 'popup',
      })
    }
    return BrokerFactory.popupBroker
  }

  /**
   * Get or create background message broker
   */
  static getBackgroundBroker(): BackgroundMessageBroker {
    if (!BrokerFactory.backgroundBroker) {
      BrokerFactory.backgroundBroker = new BackgroundMessageBroker()
    }
    return BrokerFactory.backgroundBroker
  }

  /**
   * Destroy content broker instance
   */
  static destroyContentBroker(): void {
    if (BrokerFactory.contentBroker) {
      BrokerFactory.contentBroker.destroy()
      BrokerFactory.contentBroker = null
    }
  }

  /**
   * Destroy popup broker instance
   */
  static destroyPopupBroker(): void {
    if (BrokerFactory.popupBroker) {
      BrokerFactory.popupBroker.destroy()
      BrokerFactory.popupBroker = null
    }
  }

  /**
   * Destroy background broker instance
   */
  static destroyBackgroundBroker(): void {
    BrokerFactory.backgroundBroker = null
  }

  /**
   * Destroy all broker instances
   */
  static destroyAll(): void {
    BrokerFactory.destroyContentBroker()
    BrokerFactory.destroyPopupBroker()
    BrokerFactory.destroyBackgroundBroker()
  }

  /**
   * Reset factory state (useful for testing)
   */
  static reset(): void {
    BrokerFactory.destroyAll()
  }
}

// Export factory methods as standalone functions for backward compatibility
export const getContentBroker = BrokerFactory.getContentBroker.bind(BrokerFactory)
export const getPopupBroker = BrokerFactory.getPopupBroker.bind(BrokerFactory)
export const getBackgroundBroker = BrokerFactory.getBackgroundBroker.bind(BrokerFactory)

// Export the factory class for advanced usage
export { BrokerFactory }
