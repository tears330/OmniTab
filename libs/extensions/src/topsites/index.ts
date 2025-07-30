/**
 * TopSites Extension Module
 * Main entry point for the TopSites extension
 */

// Export action functions
export { handleTopSitesSearch, openTopSite } from './actions'

// Export constants for external use
export {
  TOPSITES_ALIASES,
  TOPSITES_EXTENSION_DESCRIPTION,
  TOPSITES_EXTENSION_ID,
  TOPSITES_EXTENSION_NAME,
  TopSitesCommandId,
  TopSitesCommandType,
  TopSitesResultType,
} from './constants'

// Export the main extension class
export { default as TopSitesExtension } from './extension'

// Export search utilities
export { filterTopSites, getTopSites, searchTopSites } from './search'
