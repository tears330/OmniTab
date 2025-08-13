/**
 * @deprecated This file is kept for backward compatibility.
 * Please import from './messageBroker/' instead.
 *
 * The message broker system has been reorganized into separate files:
 * - ./messageBroker/ContentMessageBroker.ts
 * - ./messageBroker/BackgroundMessageBroker.ts
 * - ./messageBroker/brokerFactory.ts
 * - ./messageBroker/types.ts
 */

// Re-export everything from the new organized structure
export * from './messageBroker/'

// Maintain backward compatibility for existing imports
export {
  getBackgroundBroker,
  getContentBroker,
  getPopupBroker,
} from './messageBroker/brokerFactory'
