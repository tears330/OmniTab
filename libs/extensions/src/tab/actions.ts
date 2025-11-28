import type {
  CopyToClipboardAction,
  ExtensionResponse,
  FrontendActionResponse,
} from '../../../../apps/chrome-extension/src/types/extension'

import { TAB_MESSAGES } from './constants'

/**
 * Escapes special characters in text for use in markdown link titles
 */
function escapeMarkdownLinkText(text: string): string {
  if (!text || typeof text !== 'string') {
    return 'Untitled'
  }

  return (
    text
      // Escape backslashes first (must be first)
      .replace(/\\/g, '\\\\')
      // Escape square brackets that would break markdown link syntax
      .replace(/\[/g, '\\[')
      .replace(/\]/g, '\\]')
      // Replace newlines and tabs with spaces
      .replace(/[\n\r\t]/g, ' ')
      // Collapse multiple spaces
      .replace(/\s+/g, ' ')
      // Trim whitespace
      .trim()
  )
}

/**
 * Escapes URLs for use in markdown links
 */
function escapeMarkdownUrl(url: string): string {
  if (!url || typeof url !== 'string') {
    return ''
  }

  // Check if URL contains parentheses that could break markdown
  const hasUnmatchedParens
    = (url.match(/\(/g) || []).length !== (url.match(/\)/g) || []).length
  const hasParens = url.includes('(') || url.includes(')')

  // If URL has parentheses (matched or unmatched), wrap in angle brackets
  if (hasParens || hasUnmatchedParens) {
    // Also encode spaces in URLs
    const encodedUrl = url.replace(/ /g, '%20')
    return `<${encodedUrl}>`
  }

  // For simple URLs, just encode spaces
  return url.replace(/ /g, '%20')
}

/**
 * Creates a safe markdown link from title and URL
 */
function createSafeMarkdownLink(title: string, url: string): string {
  const safeTitle = escapeMarkdownLinkText(title)
  const safeUrl = escapeMarkdownUrl(url)

  return `[${safeTitle}](${safeUrl})`
}

/**
 * Get the current active tab in the current window
 */
export async function getCurrentActiveTab(): Promise<chrome.tabs.Tab | null> {
  const [activeTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  })
  return activeTab || null
}

/**
 * Switch to a specific tab
 */
export async function switchToTab(tabId: number): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      chrome.tabs.update(tabId, { active: true })
      chrome.windows.update(tab.windowId!, { focused: true })

      resolve({ success: true })
    })
  })
}

/**
 * Close a specific tab
 */
export async function closeTab(tabId: number): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.remove(tabId, () => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      resolve({ success: true })
    })
  })
}

/**
 * Mute or unmute a specific tab
 */
export async function muteTab(
  tabId: number,
  muted: boolean,
): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.update(tabId, { muted }, () => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      resolve({ success: true })
    })
  })
}

/**
 * Pin or unpin a specific tab
 */
export async function pinTab(
  tabId: number,
  pinned: boolean,
): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.update(tabId, { pinned }, () => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      resolve({ success: true })
    })
  })
}

/**
 * Close all tabs except the specified one
 */
export async function closeOtherTabs(
  tabId: number,
): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      const tabsToClose = tabs
        .filter(tab => tab.id !== tabId && tab.id !== undefined)
        .map(tab => tab.id as number)

      if (tabsToClose.length === 0) {
        resolve({ success: true })
        return
      }

      chrome.tabs.remove(tabsToClose, () => {
        if (chrome.runtime.lastError) {
          resolve({
            success: false,
            error: chrome.runtime.lastError.message,
          })
          return
        }

        resolve({ success: true })
      })
    })
  })
}

/**
 * Close all duplicate tabs
 */
export async function closeAllDuplicates(): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.query({}, (tabs) => {
      const urlToTabs = new Map<string, chrome.tabs.Tab[]>()

      // Group tabs by URL
      tabs.forEach((tab) => {
        if (tab.url) {
          const existing = urlToTabs.get(tab.url) || []
          existing.push(tab)
          urlToTabs.set(tab.url, existing)
        }
      })

      // Find duplicate tabs to close
      const tabsToClose: number[] = []
      urlToTabs.forEach((tabGroup) => {
        if (tabGroup.length > 1) {
          // Keep the first one (or the active one if any)
          const activeTab = tabGroup.find(t => t.active)
          const tabToKeep = activeTab || tabGroup[0]

          tabGroup.forEach((tab) => {
            if (tab.id !== tabToKeep.id && tab.id !== undefined) {
              tabsToClose.push(tab.id)
            }
          })
        }
      })

      if (tabsToClose.length === 0) {
        resolve({
          success: true,
          data: { message: TAB_MESSAGES.NO_DUPLICATES_FOUND },
        })
        return
      }

      // Close duplicate tabs
      chrome.tabs.remove(tabsToClose, () => {
        if (chrome.runtime.lastError) {
          resolve({
            success: false,
            error: chrome.runtime.lastError.message,
          })
          return
        }

        resolve({
          success: true,
          data: {
            message: TAB_MESSAGES.DUPLICATES_CLOSED(tabsToClose.length),
          },
        })
      })
    })
  })
}

/**
 * Group tabs by domain
 */
export async function groupTabsByDomain(): Promise<ExtensionResponse> {
  // Check if tab groups API is available
  if (!chrome.tabGroups) {
    return {
      success: false,
      error: TAB_MESSAGES.TAB_GROUPS_NOT_SUPPORTED,
    }
  }

  return new Promise((resolve) => {
    chrome.tabs.query({ currentWindow: true }, async (tabs) => {
      const domainToTabs = new Map<string, chrome.tabs.Tab[]>()

      // Group tabs by domain
      tabs.forEach((tab) => {
        if (tab.url) {
          try {
            const url = new URL(tab.url)
            const domain = url.hostname
            const existing = domainToTabs.get(domain) || []
            existing.push(tab)
            domainToTabs.set(domain, existing)
          }
          catch {
            // Invalid URL, skip
          }
        }
      })

      // Create tab groups for domains with multiple tabs
      let groupsCreated = 0

      for (const [domain, domainTabs] of domainToTabs) {
        if (domainTabs.length > 1) {
          const tabIds = domainTabs
            .map(t => t.id)
            .filter((id): id is number => id !== undefined)

          if (tabIds.length > 0) {
            try {
              const groupId = await chrome.tabs.group({ tabIds })

              await chrome.tabGroups.update(groupId, {
                title: domain,
                collapsed: false,
              })
              groupsCreated += 1
            }
            catch (_error) {
              // Continue with other groups even if one fails
            }
          }
        }
      }

      resolve({
        success: true,
        data: {
          message: TAB_MESSAGES.GROUPS_CREATED(groupsCreated),
        },
      })
    })
  })
}

// tab/actions.ts - Add these new functions

/**
 * Close the tab group that contains the specified tab
 */
export async function closeTabGroup(tabId: number): Promise<ExtensionResponse> {
  // Check if tab groups API is available
  if (!chrome.tabGroups) {
    return {
      success: false,
      error: TAB_MESSAGES.TAB_GROUPS_NOT_SUPPORTED,
    }
  }

  return new Promise((resolve) => {
    chrome.tabs.get(tabId, async (tab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      // Check if tab is in a group
      if (tab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
        resolve({
          success: false,
          error: TAB_MESSAGES.NO_GROUP_FOUND,
        })
        return
      }

      // Get all tabs in the same group
      chrome.tabs.query({ groupId: tab.groupId }, (groupTabs) => {
        const tabIds = groupTabs
          .map(t => t.id)
          .filter((id): id is number => id !== undefined)

        if (tabIds.length === 0) {
          resolve({ success: true })
          return
        }

        // Close all tabs in the group
        chrome.tabs.remove(tabIds, () => {
          if (chrome.runtime.lastError) {
            resolve({
              success: false,
              error: chrome.runtime.lastError.message,
            })
            return
          }

          resolve({
            success: true,
            data: { message: TAB_MESSAGES.GROUP_CLOSED },
          })
        })
      })
    })
  })
}

/**
 * Close all tab groups except the one containing the specified tab
 */
export async function closeOtherTabGroups(
  tabId: number,
): Promise<ExtensionResponse> {
  // Check if tab groups API is available
  if (!chrome.tabGroups) {
    return {
      success: false,
      error: TAB_MESSAGES.TAB_GROUPS_NOT_SUPPORTED,
    }
  }

  return new Promise((resolve) => {
    chrome.tabs.get(tabId, async (currentTab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      // Get all tabs in the current window
      chrome.tabs.query({ currentWindow: true }, async (tabs) => {
        // Get all unique group IDs (excluding ungrouped tabs and current tab's group)
        const groupIds = new Set<number>()
        tabs.forEach((tab) => {
          if (
            tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE
            && tab.groupId !== currentTab.groupId
          ) {
            groupIds.add(tab.groupId)
          }
        })

        if (groupIds.size === 0) {
          resolve({
            success: false,
            error: TAB_MESSAGES.NO_OTHER_GROUPS_FOUND,
          })
          return
        }

        // Get all tabs from other groups
        const tabsToClose: number[] = []
        tabs.forEach((tab) => {
          if (
            tab.id !== undefined
            && tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE
            && tab.groupId !== currentTab.groupId
          ) {
            tabsToClose.push(tab.id)
          }
        })

        if (tabsToClose.length === 0) {
          resolve({
            success: false,
            error: TAB_MESSAGES.NO_OTHER_GROUPS_FOUND,
          })
          return
        }

        // Close all tabs in other groups
        chrome.tabs.remove(tabsToClose, () => {
          if (chrome.runtime.lastError) {
            resolve({
              success: false,
              error: chrome.runtime.lastError.message,
            })
            return
          }

          resolve({
            success: true,
            data: {
              message: TAB_MESSAGES.OTHER_GROUPS_CLOSED(groupIds.size),
            },
          })
        })
      })
    })
  })
}

/**
 * Add a tab to bookmarks
 */
export async function addTabToBookmarks(
  tabId: number,
): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      if (!tab.url || !tab.title) {
        resolve({
          success: false,
          error: TAB_MESSAGES.BOOKMARK_FAILED,
        })
        return
      }

      chrome.bookmarks.create(
        {
          title: tab.title,
          url: tab.url,
        },
        () => {
          if (chrome.runtime.lastError) {
            resolve({
              success: false,
              error: chrome.runtime.lastError.message,
            })
            return
          }

          resolve({
            success: true,
            data: { message: TAB_MESSAGES.BOOKMARK_ADDED },
          })
        },
      )
    })
  })
}

/**
 * Copy tab as markdown to clipboard
 */
export async function copyTabAsMarkdown(
  tabId: number,
): Promise<FrontendActionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.get(tabId, async (tab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      if (!tab.url) {
        resolve({
          success: false,
          error: TAB_MESSAGES.MARKDOWN_COPY_FAILED,
        })
        return
      }

      // Create safe markdown format: [Title](URL)
      const markdownText = createSafeMarkdownLink(
        tab.title || 'Untitled',
        tab.url || '',
      )

      // Return the action for the frontend to handle
      const copyAction: CopyToClipboardAction = {
        action: 'COPY_TO_CLIPBOARD',
        text: markdownText,
      }

      resolve({
        success: true,
        data: copyAction,
      })
    })
  })
}

/**
 * Copy current active tab as markdown to clipboard
 */
export async function copyCurrentTabAsMarkdown(): Promise<FrontendActionResponse> {
  const activeTab = await getCurrentActiveTab()
  if (!activeTab?.id) {
    return {
      success: false,
      error: 'No active tab found',
    }
  }

  return copyTabAsMarkdown(activeTab.id)
}

/**
 * Copy tab URL to clipboard
 */
export async function copyTabUrl(
  tabId: number,
): Promise<FrontendActionResponse> {
  return new Promise((resolve) => {
    chrome.tabs.get(tabId, async (tab) => {
      if (chrome.runtime.lastError) {
        resolve({
          success: false,
          error: chrome.runtime.lastError.message,
        })
        return
      }

      if (!tab.url) {
        resolve({
          success: false,
          error: TAB_MESSAGES.URL_COPY_FAILED,
        })
        return
      }

      // Return the action for the frontend to handle
      const copyAction: CopyToClipboardAction = {
        action: 'COPY_TO_CLIPBOARD',
        text: tab.url,
      }

      resolve({
        success: true,
        data: copyAction,
      })
    })
  })
}

/**
 * Copy current active tab URL to clipboard
 */
export async function copyCurrentTabUrl(): Promise<FrontendActionResponse> {
  const activeTab = await getCurrentActiveTab()
  if (!activeTab?.id) {
    return {
      success: false,
      error: 'No active tab found',
    }
  }

  return copyTabUrl(activeTab.id)
}

/**
 * Ungroup all tab groups in the current window
 */
export async function ungroupAllTabs(): Promise<ExtensionResponse> {
  // Check if tab groups API is available
  if (!chrome.tabGroups) {
    return {
      success: false,
      error: TAB_MESSAGES.TAB_GROUPS_NOT_SUPPORTED,
    }
  }

  return new Promise((resolve) => {
    chrome.tabs.query({ currentWindow: true }, async (tabs) => {
      // Find all tabs that are in groups
      const groupedTabs = tabs.filter(
        tab => tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE,
      )

      if (groupedTabs.length === 0) {
        resolve({
          success: true,
          data: { message: TAB_MESSAGES.NO_GROUPS_TO_UNGROUP },
        })
        return
      }

      // Get unique group IDs to count how many groups we're ungrouping
      const uniqueGroupIds = new Set(groupedTabs.map(tab => tab.groupId))
      const groupCount = uniqueGroupIds.size

      // Ungroup all tabs
      const tabIds = groupedTabs
        .map(tab => tab.id)
        .filter((id): id is number => id !== undefined)

      if (tabIds.length === 0) {
        resolve({
          success: true,
          data: { message: TAB_MESSAGES.NO_GROUPS_TO_UNGROUP },
        })
        return
      }

      try {
        await chrome.tabs.ungroup(tabIds)
        resolve({
          success: true,
          data: {
            message: TAB_MESSAGES.GROUPS_UNGROUPED(groupCount),
          },
        })
      }
      catch (error) {
        resolve({
          success: false,
          error:
            error instanceof Error ? error.message : 'Failed to ungroup tabs',
        })
      }
    })
  })
}
