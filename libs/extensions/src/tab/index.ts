/**
 * Tab extension main entry point
 */

export {
  closeAllDuplicates,
  closeTab,
  groupTabsByDomain,
  switchToTab,
} from './actions'
export {
  TAB_EXTENSION_DESCRIPTION,
  TAB_EXTENSION_ID,
  TAB_EXTENSION_NAME,
  TAB_MESSAGES,
  TabCommandId,
  TabCommandType,
  TabResultType,
} from './constants'
// Export the main extension class
export { default as TabExtension } from './extension'

// Export all public functions and types
export { searchTabs, tabToSearchResult } from './search'
