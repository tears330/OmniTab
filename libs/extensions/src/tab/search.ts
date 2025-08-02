import type { IFuseOptions } from 'fuse.js'
import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'
import Fuse from 'fuse.js'

import { getFaviconUrl } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  TabActionId,
  TabActionLabel,
  TabActionShortcut,
  TabResultType,
} from './constants'

/**
 * Search for tabs matching the query using Fuse.js
 */
export async function searchTabs(query: string): Promise<chrome.tabs.Tab[]> {
  return new Promise((resolve) => {
    chrome.tabs.query({}, (tabs) => {
      // Handle null/undefined tabs array
      if (!tabs || !Array.isArray(tabs)) {
        resolve([])
        return
      }

      // If no query, return all tabs with active tab first
      if (!query) {
        const activeTabIndex = tabs.findIndex(tab => tab.active)
        if (activeTabIndex > 0) {
          const activeTab = tabs[activeTabIndex]
          const otherTabs = tabs.filter((_, index) => index !== activeTabIndex)
          resolve([activeTab, ...otherTabs])
        }
        else {
          resolve(tabs)
        }
        return
      }

      // Configure Fuse.js for tab search
      const fuseOptions: IFuseOptions<chrome.tabs.Tab> = {
        keys: [
          { name: 'title', weight: 2 }, // Title is most important
          { name: 'url', weight: 1 }, // URL is secondary
        ],
        isCaseSensitive: false,
        threshold: 0.5, // More lenient matching for tabs
        distance: 100,
        minMatchCharLength: 1,
        includeScore: true,
        shouldSort: true,
      }

      // Create Fuse instance and search
      const fuse = new Fuse(tabs, fuseOptions)
      const fuseResults = fuse.search(query)

      // Extract tabs from Fuse results and apply active tab priority
      const searchResults = fuseResults.map(result => result.item)

      // Find the active tab and move it to the front if it's in results
      const activeTabIndex = searchResults.findIndex(tab => tab.active)
      if (activeTabIndex > 0) {
        const activeTab = searchResults[activeTabIndex]
        const otherTabs = searchResults.filter(
          (_, index) => index !== activeTabIndex,
        )
        resolve([activeTab, ...otherTabs])
      }
      else {
        resolve(searchResults)
      }
    })
  })
}

/**
 * Convert a Chrome tab to a search result
 */
export function tabToSearchResult(tab: chrome.tabs.Tab): SearchResult {
  return {
    id: `tab-${tab.id}`,
    title: tab.title ?? 'Untitled',
    description: tab.url ?? '',
    icon: getFaviconUrl(tab.url ?? ''),
    type: TabResultType.TAB,
    actions: [
      {
        id: TabActionId.SWITCH,
        label: TabActionLabel.SWITCH_TO_TAB,
        shortcut: TabActionShortcut.ENTER,
        primary: true,
      },
      {
        id: TabActionId.CLOSE,
        label: TabActionLabel.CLOSE_TAB,
        shortcut: TabActionShortcut.CLOSE,
      },
      {
        id: TabActionId.MUTE,
        label: tab.mutedInfo?.muted
          ? TabActionLabel.UNMUTE_TAB
          : TabActionLabel.MUTE_TAB,
        shortcut: TabActionShortcut.MUTE,
      },
      {
        id: TabActionId.PIN,
        label: tab.pinned ? TabActionLabel.UNPIN_TAB : TabActionLabel.PIN_TAB,
        shortcut: TabActionShortcut.PIN,
      },
      {
        id: TabActionId.CLOSE_OTHERS,
        label: TabActionLabel.CLOSE_OTHER_TABS,
        shortcut: TabActionShortcut.CLOSE_OTHERS,
      },
      {
        id: TabActionId.CLOSE_GROUP,
        label: TabActionLabel.CLOSE_GROUP,
        shortcut: TabActionShortcut.CLOSE_GROUP,
      },
      {
        id: TabActionId.CLOSE_OTHER_GROUPS,
        label: TabActionLabel.CLOSE_OTHER_GROUPS,
        shortcut: TabActionShortcut.CLOSE_OTHER_GROUPS,
      },
      {
        id: TabActionId.BOOKMARK,
        label: TabActionLabel.BOOKMARK_TAB,
        shortcut: TabActionShortcut.BOOKMARK,
      },
      {
        id: TabActionId.COPY_MARKDOWN,
        label: TabActionLabel.COPY_MARKDOWN,
        shortcut: TabActionShortcut.COPY_MARKDOWN,
      },
    ],
    metadata: {
      windowId: tab.windowId,
      active: tab.active,
      pinned: tab.pinned,
      audible: tab.audible,
      incognito: tab.incognito,
      url: tab.url,
      muted: Boolean(tab.mutedInfo?.muted),
    },
  }
}
