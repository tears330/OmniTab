/**
 * Bookmark extension main entry point
 */

export {
  bookmarkCurrentPage,
  editBookmark,
  openBookmark,
  openBookmarkManager,
  removeBookmark,
} from './actions'
export {
  BOOKMARK_EXTENSION_DESCRIPTION,
  BOOKMARK_EXTENSION_ID,
  BOOKMARK_EXTENSION_NAME,
  BOOKMARK_MESSAGES,
  BookmarkCommandId,
  BookmarkCommandType,
  BookmarkResultType,
} from './constants'
// Export the main extension class
export { default as BookmarkExtension } from './extension'

// Export all public functions and types
export { bookmarkToSearchResult, searchBookmarks } from './search'
