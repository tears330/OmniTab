/**
 * Core extension main entry point
 */

export {
  getCommands,
  handleSearchCommands,
  reloadExtensions,
  showHelp,
} from './actions'
export {
  CORE_EXTENSION_DESCRIPTION,
  CORE_EXTENSION_ID,
  CORE_EXTENSION_NAME,
  CORE_MESSAGES,
  CoreCommandId,
  CoreCommandType,
  SearchResultType,
} from './constants'
// Export the main extension class
export { default as CoreExtension } from './extension'

// Export all public functions and types
export { commandToSearchResult, searchCommands } from './search'
