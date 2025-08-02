import type { IFuseOptions } from 'fuse.js'
import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'
import Fuse from 'fuse.js'

import { getFaviconUrl } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  BOOKMARK_LIMITS,
  BookmarkActionId,
  BookmarkActionLabel,
  BookmarkActionShortcut,
  BookmarkResultType,
} from './constants'

/**
 * Search browser bookmarks using Fuse.js for improved fuzzy matching
 */
export async function searchBookmarks(
  query: string,
): Promise<chrome.bookmarks.BookmarkTreeNode[]> {
  return new Promise((resolve) => {
    chrome.bookmarks.getTree((bookmarkTreeNodes) => {
      const allBookmarks: chrome.bookmarks.BookmarkTreeNode[] = []

      const traverseBookmarks = (
        nodes: chrome.bookmarks.BookmarkTreeNode[],
      ) => {
        nodes.forEach((node) => {
          if (node.url) {
            // It's a bookmark (has URL)
            allBookmarks.push(node)
          }

          if (node.children) {
            traverseBookmarks(node.children)
          }
        })
      }

      traverseBookmarks(bookmarkTreeNodes)

      // If no query, return recent bookmarks sorted by date
      if (!query) {
        const sorted = allBookmarks.sort(
          (a, b) => (b.dateAdded || 0) - (a.dateAdded || 0),
        )
        resolve(sorted.slice(0, BOOKMARK_LIMITS.MAX_RECENT_BOOKMARKS))
        return
      }

      // Configure Fuse.js for bookmark search
      const fuseOptions: IFuseOptions<chrome.bookmarks.BookmarkTreeNode> = {
        keys: [
          { name: 'title', weight: 2 }, // Title is most important
          { name: 'url', weight: 1 }, // URL is secondary
        ],
        isCaseSensitive: false,
        threshold: 0.5, // More lenient matching for partial words
        distance: 100,
        minMatchCharLength: 1,
        includeScore: true,
        shouldSort: true,
      }

      // Create Fuse instance and search
      const fuse = new Fuse(allBookmarks, fuseOptions)
      const fuseResults = fuse.search(query)

      // Extract bookmarks from Fuse results and sort by recency and relevance
      const searchResults = fuseResults
        .map(result => result.item)
        .sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0))

      resolve(searchResults)
    })
  })
}

/**
 * Convert a bookmark to a search result
 */
export function bookmarkToSearchResult(
  bookmark: chrome.bookmarks.BookmarkTreeNode,
): SearchResult {
  return {
    id: `bookmark-${bookmark.id}`,
    title: bookmark.title || 'Untitled',
    description: bookmark.url ?? '',
    icon: getFaviconUrl(bookmark.url || '', BOOKMARK_LIMITS.FAVICON_SIZE),
    type: BookmarkResultType.BOOKMARK,
    actions: [
      {
        id: BookmarkActionId.OPEN,
        label: BookmarkActionLabel.OPEN_IN_NEW_TAB,
        shortcut: BookmarkActionShortcut.ENTER,
        primary: true,
      },
      {
        id: BookmarkActionId.EDIT,
        label: BookmarkActionLabel.EDIT_BOOKMARK,
        shortcut: BookmarkActionShortcut.EDIT,
      },
      {
        id: BookmarkActionId.REMOVE,
        label: BookmarkActionLabel.REMOVE_BOOKMARK,
        shortcut: BookmarkActionShortcut.REMOVE,
      },
    ],
    metadata: {
      id: bookmark.id,
      url: bookmark.url,
      dateAdded: bookmark.dateAdded,
      parentId: bookmark.parentId,
    },
  }
}
