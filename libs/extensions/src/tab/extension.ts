import type {
  ActionPayload,
  Command,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
} from '../../../../apps/chrome-extension/src/types/extension'

import { BaseExtension } from '../../../../apps/chrome-extension/src/services/BaseExtension'
import { getExtensionIconUrl } from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  addTabToBookmarks,
  closeAllDuplicates,
  closeOtherTabGroups,
  closeOtherTabs,
  closeTab,
  closeTabGroup,
  copyCurrentTabAsMarkdown,
  copyCurrentTabUrl,
  copyTabAsMarkdown,
  copyTabUrl,
  getCurrentActiveTab,
  groupTabsByDomain,
  muteTab,
  pinTab,
  switchToTab,
  ungroupAllTabs,
} from './actions'
import {
  TAB_ALIASES,
  TAB_EXTENSION_DESCRIPTION,
  TAB_EXTENSION_ID,
  TAB_EXTENSION_NAME,
  TAB_MESSAGES,
  TAB_PLACEHOLDERS,
  TabActionId,
  TabCommandId,
  TabCommandType,
} from './constants'
import { searchTabs, tabToSearchResult } from './search'

class TabExtension extends BaseExtension {
  id = TAB_EXTENSION_ID

  name = TAB_EXTENSION_NAME

  description = TAB_EXTENSION_DESCRIPTION

  icon = getExtensionIconUrl('public/tab_icon.png')

  commands: Command[] = [
    {
      id: TabCommandId.SEARCH,
      name: 'Search Tabs',
      description: 'Search through open browser tabs',
      alias: [...TAB_ALIASES.SEARCH],
      type: TabCommandType.SEARCH,
      placeholder: TAB_PLACEHOLDERS.SEARCH,
    },
    {
      id: TabCommandId.CLOSE_ALL_DUPLICATES,
      name: 'Close Duplicate Tabs',
      description: 'Close all duplicate tabs keeping only one instance',
      alias: [...TAB_ALIASES.CLOSE_ALL_DUPLICATES],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.GROUP_BY_DOMAIN,
      name: 'Group Tabs by Domain',
      description: 'Group tabs by their domain',
      alias: [...TAB_ALIASES.GROUP_BY_DOMAIN],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.UNGROUP_ALL,
      name: 'Ungroup All Tabs',
      description: 'Remove all tabs from their groups',
      alias: [...TAB_ALIASES.UNGROUP_ALL],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.CLOSE_GROUP,
      name: 'Close Tab Group',
      description: 'Close the current tab group',
      alias: [...TAB_ALIASES.CLOSE_GROUP],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.CLOSE_OTHER_GROUPS,
      name: 'Close Other Tab Groups',
      description: 'Close all tab groups except the current one',
      alias: [...TAB_ALIASES.CLOSE_OTHER_GROUPS],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.CLOSE_OTHER_TABS,
      name: 'Close Other Tabs',
      description: 'Close all tabs except the current one',
      alias: [...TAB_ALIASES.CLOSE_OTHER_TABS],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.COPY_MARKDOWN,
      name: 'Copy Markdown Link',
      description: 'Copies tab\'s title and URL in Markdown format.',
      alias: [...TAB_ALIASES.COPY_MARKDOWN],
      type: TabCommandType.ACTION,
    },
    {
      id: TabCommandId.COPY_URL,
      name: 'Copy Tab URL',
      description: 'Copies current tab\'s URL to clipboard.',
      alias: [...TAB_ALIASES.COPY_URL],
      type: TabCommandType.ACTION,
    },
  ]

  async handleSearch(
    commandId: string,
    payload: SearchPayload,
  ): Promise<SearchResponse> {
    if (commandId !== TabCommandId.SEARCH) {
      return {
        success: false,
        error: TAB_MESSAGES.UNKNOWN_COMMAND(commandId),
      }
    }

    try {
      const tabs = await searchTabs(payload.query)
      const results = tabs.map(tabToSearchResult)

      return {
        success: true,
        data: results,
      }
    }
    catch (_error) {
      return {
        success: false,
        error:
          _error instanceof Error ? _error.message : TAB_MESSAGES.SEARCH_FAILED,
      }
    }
  }

  async handleAction(
    commandId: string,
    payload: ActionPayload,
  ): Promise<ExtensionResponse> {
    try {
      switch (commandId) {
        case TabCommandId.CLOSE_ALL_DUPLICATES:
          return closeAllDuplicates()

        case TabCommandId.GROUP_BY_DOMAIN:
          return groupTabsByDomain()

        case TabCommandId.UNGROUP_ALL:
          return ungroupAllTabs()

        case TabCommandId.CLOSE_GROUP:
          // If no specific tab is provided, get the current active tab
          if (!payload.resultId) {
            const activeTab = await getCurrentActiveTab()
            if (activeTab?.id) {
              return closeTabGroup(activeTab.id)
            }
            return {
              success: false,
              error: 'No active tab found',
            }
          }
          return {
            success: false,
            error: 'Tab ID is required for this action',
          }

        case TabCommandId.CLOSE_OTHER_GROUPS:
          // If no specific tab is provided, get the current active tab
          if (!payload.resultId) {
            const activeTab = await getCurrentActiveTab()
            if (activeTab?.id) {
              return closeOtherTabGroups(activeTab.id)
            }
            return {
              success: false,
              error: 'No active tab found',
            }
          }
          return {
            success: false,
            error: 'Tab ID is required for this action',
          }

        case TabCommandId.CLOSE_OTHER_TABS:
          // If no specific tab is provided, get the current active tab
          if (!payload.resultId) {
            const activeTab = await getCurrentActiveTab()
            if (activeTab?.id) {
              return closeOtherTabs(activeTab.id)
            }
            return {
              success: false,
              error: 'No active tab found',
            }
          }
          return {
            success: false,
            error: 'Tab ID is required for this action',
          }

        case TabCommandId.COPY_MARKDOWN:
          // Copy current active tab as markdown
          return copyCurrentTabAsMarkdown()

        case TabCommandId.COPY_URL:
          // Copy current active tab URL
          return copyCurrentTabUrl()

        default:
          // Handle tab-specific actions (switch, close)
          if (payload.resultId) {
            // Extract tab ID from result ID (format: "tab-123")
            const tabId = Number.parseInt(
              payload.resultId.replace('tab-', ''),
              10,
            )

            switch (payload.actionId) {
              case TabActionId.SWITCH:
                return switchToTab(tabId)

              case TabActionId.CLOSE:
                return closeTab(tabId)

              case TabActionId.MUTE:
                return muteTab(tabId, !payload.metadata?.['muted'])

              case TabActionId.PIN:
                return pinTab(tabId, !payload.metadata?.['pinned'])

              case TabActionId.CLOSE_OTHERS:
                return closeOtherTabs(tabId)

              case TabActionId.CLOSE_GROUP:
                return closeTabGroup(tabId)

              case TabActionId.CLOSE_OTHER_GROUPS:
                return closeOtherTabGroups(tabId)

              case TabActionId.BOOKMARK:
                return addTabToBookmarks(tabId)

              case TabActionId.COPY_MARKDOWN:
                return copyTabAsMarkdown(tabId)

              case TabActionId.COPY_URL:
                return copyTabUrl(tabId)

              default:
                return {
                  success: false,
                  error: TAB_MESSAGES.UNKNOWN_ACTION(
                    commandId,
                    payload.actionId || '',
                  ),
                }
            }
          }

          return {
            success: false,
            error: TAB_MESSAGES.UNKNOWN_ACTION(
              commandId,
              payload.actionId || '',
            ),
          }
      }
    }
    catch (_error) {
      return {
        success: false,
        error:
          _error instanceof Error ? _error.message : TAB_MESSAGES.ACTION_FAILED,
      }
    }
  }
}

export default TabExtension
