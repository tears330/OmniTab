/**
 * History extension main entry point
 */

export {
  clearLastHourHistory,
  clearTodayHistory,
  openHistoryItem,
  removeHistoryItem,
} from './actions'
export {
  HISTORY_EXTENSION_DESCRIPTION,
  HISTORY_EXTENSION_ID,
  HISTORY_EXTENSION_NAME,
  HISTORY_MESSAGES,
  HistoryCommandId,
  HistoryCommandType,
  HistoryResultType,
} from './constants'
// Export the main extension class
export { default as HistoryExtension } from './extension'

// Export all public functions and types
export { historyItemToSearchResult, searchHistory } from './search'
