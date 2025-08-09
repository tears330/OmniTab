import type { DebouncedFunction } from 'es-toolkit'
import type {
  Command,
  FrontendAction,
  OmniTabState,
  SearchResult,
} from '../types/extension'
import type { Theme } from '../types/settings'
import { CORE_EXTENSION_ID, CoreCommandId } from '@omnitab/extensions'
import { clamp, debounce } from 'es-toolkit'
import { create } from 'zustand'

import { getContentBroker, getPopupBroker } from '../services/messageBroker'
import { performSearch as performSearchService } from '../services/searchService'
import { settingsBroker } from '../services/settingsBroker'
import copyToClipboard from '../utils/clipboardUtils'
import createStoreLogger from '../utils/storeLogger'
import { detectWindowContext, isPopupMode } from '../utils/windowUtils'

type ViewMode = 'normal' | 'learning' | 'popup'

interface OmniTabStore extends OmniTabState {
  // Theme
  theme: Theme

  // View Mode State
  viewMode: ViewMode

  // First Run State
  isFirstRun: boolean

  // Actions Menu State
  isActionsMenuOpen: boolean
  actionsMenuSelectedIndex: number

  // Atomic State Actions
  setIsOpen: (isOpen: boolean) => void
  setQuery: (query: string) => void
  setResults: (results: SearchResult[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | undefined) => void
  setSelectedIndex: (index: number) => void
  setTheme: (theme: Theme) => void
  setViewMode: (mode: ViewMode) => void
  setIsFirstRun: (isFirstRun: boolean) => void
  setActiveExtension: ((extensionId?: string, commandId?: string) => void)
    & ((payload?: { extensionId: string, commandId: string }) => void)
  setAvailableCommands: (commands: Command[]) => void
  setActionsMenuOpen: (isOpen: boolean) => void
  setActionsMenuSelectedIndex: (index: number) => void

  // Convenience Actions
  open: () => void
  close: () => void
  toggleActionsMenu: () => void
  openActionsMenu: () => void
  closeActionsMenu: () => void

  // Async Actions (Side Effects)
  performSearch: DebouncedFunction<(query: string) => Promise<void>>
  executeAction: (resultId: string, actionId: string) => Promise<void>
  loadCommands: () => Promise<void>
  completeFirstRun: () => Promise<void>
  handleFrontendAction: (response: {
    success: boolean
    data?: unknown
    error?: string
  }) => Promise<boolean>
}

const initialState: OmniTabState = {
  isOpen: false,
  query: '',
  selectedIndex: 0,
  results: [],
  loading: false,
  error: undefined,
  activeExtension: undefined,
  activeCommand: undefined,
  availableCommands: [],
}

// Configure devtools for Chrome extension environment
const isDevMode = process.env.NODE_ENV === 'development'

// Create store with atomic actions
export const useOmniTabStore = create<OmniTabStore>()((set, get) => ({
  ...initialState,
  theme: 'system',
  viewMode: (() => {
    const windowContext = detectWindowContext()
    if (windowContext === 'popup')
      return 'popup'
    if (windowContext === 'onboarding')
      return 'learning'
    return 'normal'
  })(),
  isOpen: isPopupMode(), // Popup mode starts open
  isFirstRun: false, // Will be loaded from storage
  isActionsMenuOpen: false,
  actionsMenuSelectedIndex: 0,

  // Atomic State Actions
  setIsOpen: (isOpen: boolean) => set({ isOpen }, false),

  setQuery: (query: string) => set({ query }, false),

  setResults: (results: SearchResult[]) =>
    set(
      {
        results,
        loading: false,
        error: undefined,
        selectedIndex: 0,
      },
      false,
    ),

  setLoading: (loading: boolean) => set({ loading }, false),

  setError: (error: string | undefined) =>
    set({ error, loading: false }, false),

  setSelectedIndex: (index: number) => {
    const state = get()
    const clampedIndex = clamp(index, 0, Math.max(0, state.results.length - 1))
    set({ selectedIndex: clampedIndex }, false)
  },

  setTheme: (theme: Theme) => set({ theme }, false),

  setViewMode: (mode: ViewMode) => set({ viewMode: mode }, false),

  setIsFirstRun: (isFirstRun: boolean) => set({ isFirstRun }, false),

  setActiveExtension: (
    extensionIdOrPayload?: string | { extensionId: string, commandId: string },
    commandId?: string,
  ) => {
    if (
      typeof extensionIdOrPayload === 'object'
      && extensionIdOrPayload !== null
    ) {
      // Legacy object format
      set(
        {
          activeExtension: extensionIdOrPayload.extensionId,
          activeCommand: extensionIdOrPayload.commandId,
        },
        false,
      )
    }
    else {
      // New format
      set(
        { activeExtension: extensionIdOrPayload, activeCommand: commandId },
        false,
      )
    }
  },

  setAvailableCommands: (commands: Command[]) =>
    set({ availableCommands: commands }, false),

  setActionsMenuOpen: (isOpen: boolean) =>
    set({ isActionsMenuOpen: isOpen }, false),

  setActionsMenuSelectedIndex: (index: number) => {
    const state = get()
    const selectedResult = state.results[state.selectedIndex]
    if (!selectedResult) {
      return // Don't change state if no result selected
    }

    const secondaryActions = selectedResult.actions.filter(a => !a.primary)
    const actionsCount = secondaryActions.length
    if (actionsCount === 0) {
      return // Don't change state if no secondary actions
    }

    // Wrap around navigation
    let newIndex = index
    if (index < 0) {
      newIndex = actionsCount - 1
    }
    else if (index >= actionsCount) {
      newIndex = 0
    }
    set({ actionsMenuSelectedIndex: newIndex }, false)
  },

  // Convenience Actions
  open: () => {
    get().setIsOpen(true)
    get().setSelectedIndex(0)
    // Don't set loading here - results should already be preloaded
  },

  close: () => {
    const state = get()

    // In popup mode, close the window itself
    if (state.viewMode === 'popup') {
      if (typeof window !== 'undefined' && typeof window.close === 'function') {
        window.close()
      }
      return
    }

    // Normal close behavior for content script mode
    get().setIsOpen(false)
    get().setQuery('')
    get().setSelectedIndex(0)
    get().setError(undefined)
    get().setActiveExtension(undefined, undefined)
    get().closeActionsMenu()

    // Preload results for next open in background
    setTimeout(() => {
      const { performSearch } = get()
      performSearch('')
    }, 100) // Small delay to avoid blocking close animation
  },

  toggleActionsMenu: () => {
    const state = get()
    if (state.isActionsMenuOpen) {
      get().closeActionsMenu()
    }
    else {
      get().openActionsMenu()
    }
  },

  openActionsMenu: () => {
    const state = get()
    const selectedResult = state.results[state.selectedIndex]
    if (
      selectedResult
      && selectedResult.actions.filter(a => !a.primary).length > 0
    ) {
      get().setActionsMenuOpen(true)
      get().setActionsMenuSelectedIndex(0)
    }
  },

  closeActionsMenu: () => {
    get().setActionsMenuOpen(false)
    set({ actionsMenuSelectedIndex: 0 }, false) // Force reset to 0
  },

  // Async Actions (Side Effects)
  loadCommands: async () => {
    try {
      const state = get()
      const broker
        = state.viewMode === 'popup' ? getPopupBroker() : getContentBroker()
      const response = await broker.sendActionRequest(
        CORE_EXTENSION_ID,
        CoreCommandId.GET_COMMANDS,
        'list',
      )

      if (response.success && response.data) {
        const { commands } = response.data as { commands: Command[] }

        get().setAvailableCommands(commands)
      }
    }
    catch (_error) {
      // Failed to load commands - could set error state here
    }
  },

  performSearch: debounce(async (query: string) => {
    const { availableCommands, viewMode } = get()

    try {
      get().setLoading(true)

      const broker
        = viewMode === 'popup' ? getPopupBroker() : getContentBroker()
      const searchResult = await performSearchService({
        query,
        availableCommands,
        broker,
      })

      get().setResults(searchResult.results)
      get().setLoading(false)
      get().setError(searchResult.error)

      if (searchResult.activeExtension && searchResult.activeCommand) {
        get().setActiveExtension(
          searchResult.activeExtension,
          searchResult.activeCommand,
        )
      }
      else {
        get().setActiveExtension(undefined, undefined)
      }
    }
    catch (_error) {
      get().setError(
        _error instanceof Error ? _error.message : 'Search failed',
      )
      get().setLoading(false)
    }
  }, 300),

  executeAction: async (resultId: string, actionId: string) => {
    const { results, viewMode } = get()
    const result = results.find(r => r.id === resultId)
    if (!result)
      return

    const broker = viewMode === 'popup' ? getPopupBroker() : getContentBroker()

    // Handle command selection
    if (result.type === 'command' && result.metadata?.command) {
      const command = result.metadata.command as Command
      const [extensionId, commandId] = command.id.split('.')

      if (command.type === 'search') {
        let queryAlias = ''
        if (command.alias && command.alias.length > 0) {
          const [firstAlias] = command.alias
          queryAlias = firstAlias
          if (!command.immediateAlias) {
            queryAlias += ' '
          }
        }

        get().setActiveExtension(extensionId, commandId)
        get().setQuery(queryAlias)
        get().setResults([])
      }
      else {
        try {
          const response = await broker.sendActionRequest(
            extensionId,
            commandId,
            'execute',
          )

          if (response.success) {
            // Check if response contains a frontend action
            const notCloseOverlay = await get().handleFrontendAction(response)
            if (!notCloseOverlay) {
              // Default behavior: close the overlay
              get().close()
            }
          }
          else {
            get().setError(response.error)
          }
        }
        catch (_error) {
          get().setError(
            _error instanceof Error ? _error.message : 'Action failed',
          )
        }
      }
      return
    }

    // Handle URL results from core extension
    if (
      result.type === 'command'
      && result.metadata?.commandId
      && result.metadata.url
    ) {
      try {
        const response = await broker.sendActionRequest(
          'core',
          result.metadata.commandId as string,
          actionId,
          resultId,
          result.metadata,
        )

        if (response.success) {
          // Check if response contains a frontend action
          const notCloseOverlay = await get().handleFrontendAction(response)
          if (!notCloseOverlay) {
            // Default behavior: close the overlay
            get().close()
          }
        }
        else {
          get().setError(response.error)
        }
      }
      catch (_error) {
        get().setError(
          _error instanceof Error ? _error.message : 'Action failed',
        )
      }
      return
    }

    // Handle regular result actions
    const extensionId = result.id.split('-')[0]

    try {
      const response = await broker.sendActionRequest(
        extensionId,
        'search',
        actionId,
        resultId,
        result.metadata,
      )

      if (response.success) {
        // Check if response contains a frontend action
        const notCloseOverlay = await get().handleFrontendAction(response)
        if (!notCloseOverlay) {
          // Default behavior: close the overlay
          get().close()
        }
      }
      else {
        get().setError(response.error)
      }
    }
    catch (_error) {
      get().setError(
        _error instanceof Error ? _error.message : 'Action failed',
      )
    }
  },

  completeFirstRun: async () => {
    try {
      await chrome.storage.local.set({ firstRunCompleted: true })
      get().setIsFirstRun(false)
    }
    catch (_error) {
      // Fail silently - not critical
    }
  },

  handleFrontendAction: async (response: {
    success: boolean
    data?: unknown
    error?: string
  }) => {
    if (
      !response.success
      || !response.data
      || typeof response.data !== 'object'
      || !('action' in response.data)
    ) {
      return false
    }

    const frontendAction = response.data as FrontendAction

    if (frontendAction.action === 'UPDATE_QUERY') {
      get().setQuery(frontendAction.query)
      return true // Keep overlay open for query updates
    }

    if (frontendAction.action === 'COPY_TO_CLIPBOARD') {
      try {
        await copyToClipboard(frontendAction.text)
        return false
      }
      catch (_error) {
        get().setError('Failed to copy to clipboard')
        return false
      }
    }

    return false
  },
}))

// Reactive Subscriptions
useOmniTabStore.subscribe((state, prev) => {
  // When isOpen becomes false, reset state
  if (prev.isOpen && !state.isOpen) {
    useOmniTabStore.getState().setQuery('')
    useOmniTabStore.getState().setSelectedIndex(0)
    useOmniTabStore.getState().setError(undefined)
    useOmniTabStore.getState().setActiveExtension(undefined, undefined)
    useOmniTabStore.getState().closeActionsMenu()
  }

  // When isOpen becomes true, results should already be preloaded
  // No need to load here to avoid flicker

  // When query changes, trigger search and reset related state
  if (prev.query !== state.query) {
    useOmniTabStore.getState().setSelectedIndex(0)
    useOmniTabStore.getState().closeActionsMenu()
    useOmniTabStore.getState().performSearch(state.query)
  }

  // When selectedIndex changes, close actions menu
  if (prev.selectedIndex !== state.selectedIndex) {
    useOmniTabStore.getState().closeActionsMenu()
  }

  // When results change, clamp selectedIndex
  if (prev.results !== state.results) {
    const maxIndex = Math.max(0, state.results.length - 1)
    if (state.selectedIndex > maxIndex) {
      useOmniTabStore.getState().setSelectedIndex(maxIndex)
    }
  }
})

// Initialize store
useOmniTabStore.getState().loadCommands()

// Preload initial results in background
setTimeout(() => {
  const { performSearch } = useOmniTabStore.getState()
  performSearch('')
}, 50) // Small delay to let initialization complete

// Load theme from settings
settingsBroker
  .getSettings()
  .then((settings) => {
    useOmniTabStore.getState().setTheme(settings.appearance.theme)
  })
  .catch(() => {
    // Keep default theme if settings load fails
  })

// Check if this is the first run
chrome.storage.local.get(['firstRunCompleted'], (result) => {
  if (!result.firstRunCompleted) {
    useOmniTabStore.getState().setIsFirstRun(true)
  }
})

// Expose store to window in development for debugging
if (isDevMode && typeof window !== 'undefined') {
  // @ts-expect-error - Adding store to window for debugging
  window.omniTabStore = useOmniTabStore

  // Subscribe to store changes for logging
  const logger = createStoreLogger('OmniTab')
  useOmniTabStore.subscribe(logger)
}
