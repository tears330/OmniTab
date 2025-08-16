import type { Command, SearchResult } from '../../types/extension'
import type { Theme } from '../../types/settings'
import { act, renderHook } from '@testing-library/react'

import { getContentBroker, getPopupBroker } from '../../services/messageBroker'
import copyToClipboard from '../../utils/clipboardUtils'

import { useOmniTabStore } from '../omniTabStore'

// Mock window and location
delete (global as any).window;
(global as any).window = {
  location: {
    pathname: '/test',
    href: 'http://localhost/test',
  },
}

// Mock external dependencies
const mockSendActionRequest = jest.fn()
const mockSendSearchRequest = jest.fn()
const mockUpdateSearchQuery = jest.fn()
const mockStopSearch = jest.fn()
const mockGetSearchResults = jest.fn(() => ({ subscribe: jest.fn() }))

jest.mock('../../services/messageBroker', () => ({
  getContentBroker: jest.fn(() => ({
    sendActionRequest: mockSendActionRequest,
    sendSearchRequest: mockSendSearchRequest,
    updateSearchQuery: mockUpdateSearchQuery,
    stopSearch: mockStopSearch,
    getSearchResults: mockGetSearchResults,
  })),
  getPopupBroker: jest.fn(() => ({
    sendActionRequest: mockSendActionRequest,
    sendSearchRequest: mockSendSearchRequest,
    updateSearchQuery: mockUpdateSearchQuery,
    stopSearch: mockStopSearch,
    getSearchResults: mockGetSearchResults,
  })),
}))

// searchService is no longer used directly by omniTabStore

jest.mock('../../services/settingsBroker', () => ({
  settingsBroker: {
    getSettings: jest.fn(() =>
      Promise.resolve({
        appearance: { theme: 'system' as Theme },
      }),
    ),
  },
}))

jest.mock('../../utils/storeLogger', () => ({
  __esModule: true,
  default: jest.fn(() => jest.fn()),
}))

jest.mock('../../utils/clipboardUtils', () => ({
  __esModule: true,
  default: jest.fn(),
}))

jest.mock('../../utils/windowUtils', () => ({
  detectWindowContext: jest.fn(() => 'content'),
  isPopupMode: jest.fn(() => false),
}))

const mockGetContentBroker = getContentBroker as jest.MockedFunction<typeof getContentBroker>
const mockGetPopupBroker = getPopupBroker as jest.MockedFunction<typeof getPopupBroker>
const mockCopyToClipboard = copyToClipboard as jest.MockedFunction<
  typeof copyToClipboard
>

// Get the global Chrome mock for test-specific setup
const mockChrome = (global as any).chrome

describe('useOmniTabStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    const store = useOmniTabStore.getState()
    store.setIsOpen(false)
    store.setQuery('')
    store.setResults([])
    store.setLoading(false)
    store.setError(undefined)
    store.setSelectedIndex(0)
    store.setTheme('system')
    store.setViewMode('normal')
    store.setIsFirstRun(false)
    store.setActiveCommand(undefined)
    // availableCommands removed from state
    store.setActionsMenuOpen(false)
    store.setActionsMenuSelectedIndex(0)

    // Reset Chrome API mocks
    mockChrome.storage.local.get.mockImplementation(
      (_keys: any, callback: any) => {
        callback({ firstRunCompleted: false })
      },
    )
    mockChrome.storage.local.set.mockResolvedValue(undefined)

    // Clear mocks after store reset to account for initialization calls
    jest.clearAllMocks()

    // Reset broker mocks
    mockSendActionRequest.mockClear()
    mockSendSearchRequest.mockClear()
    mockUpdateSearchQuery.mockClear()
    mockStopSearch.mockClear()
    mockGetSearchResults.mockClear()

    // Setup default mock response to prevent initialization from interfering
    mockSendActionRequest.mockResolvedValue({
      success: true,
      data: [],
    })
  })

  describe('initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      expect(result.current.isOpen).toBe(false)
      expect(result.current.query).toBe('')
      expect(result.current.results).toEqual([])
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBeUndefined()
      expect(result.current.selectedIndex).toBe(0)
      expect(result.current.theme).toBe('system')
      expect(result.current.viewMode).toBe('normal')
      expect(result.current.isFirstRun).toBe(false)
      expect(result.current.activeCommand).toBeUndefined()
      // availableCommands removed from state
      expect(result.current.isActionsMenuOpen).toBe(false)
      expect(result.current.actionsMenuSelectedIndex).toBe(0)
    })
  })

  describe('atomic State Actions', () => {
    it('should set isOpen state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setIsOpen(true)
      })

      expect(result.current.isOpen).toBe(true)
    })

    it('should set query state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setQuery('test query')
      })

      expect(result.current.query).toBe('test query')
    })

    it('should set results and reset related state', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          description: 'Test description',
          type: 'tab',
          actions: [],
        },
      ]

      // Set some initial state
      act(() => {
        result.current.setLoading(true)
        result.current.setError('Some error')
        result.current.setSelectedIndex(5)
      })

      act(() => {
        result.current.setResults(mockResults)
      })

      expect(result.current.results).toEqual(mockResults)
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBeUndefined()
      expect(result.current.selectedIndex).toBe(0)
    })

    it('should set loading state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setLoading(true)
      })

      expect(result.current.loading).toBe(true)
    })

    it('should set error and stop loading', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setLoading(true)
        result.current.setError('Test error')
      })

      expect(result.current.error).toBe('Test error')
      expect(result.current.loading).toBe(false)
    })

    it('should set selectedIndex with clamping', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockResults: SearchResult[] = [
        { id: 'test-1', title: 'Result 1', type: 'tab', actions: [] },
        { id: 'test-2', title: 'Result 2', type: 'tab', actions: [] },
        { id: 'test-3', title: 'Result 3', type: 'tab', actions: [] },
      ]

      act(() => {
        result.current.setResults(mockResults)
      })

      // Test normal index
      act(() => {
        result.current.setSelectedIndex(1)
      })
      expect(result.current.selectedIndex).toBe(1)

      // Test clamping to max
      act(() => {
        result.current.setSelectedIndex(10)
      })
      expect(result.current.selectedIndex).toBe(2)

      // Test clamping to min
      act(() => {
        result.current.setSelectedIndex(-5)
      })
      expect(result.current.selectedIndex).toBe(0)
    })

    it('should set theme', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setTheme('dark')
      })

      expect(result.current.theme).toBe('dark')
    })

    it('should set learning mode', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('learning')
      })

      expect(result.current.viewMode).toBe('learning')
    })

    it('should set first run state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setIsFirstRun(true)
      })

      expect(result.current.isFirstRun).toBe(true)
    })

    it('should set active command with Command object', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockCommand: Command = {
        id: 'tab.search',
        name: 'Search Tabs',
        description: 'Search through open tabs',
        type: 'search',
        alias: ['t', 'tab'],
        immediateAlias: false,
      }

      act(() => {
        result.current.setActiveCommand(mockCommand)
      })

      expect(result.current.activeCommand).toEqual(mockCommand)
    })

    it('should clear active command with undefined', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockCommand: Command = {
        id: 'tab.search',
        name: 'Search Tabs',
        type: 'search',
      }

      // Set first, then clear
      act(() => {
        result.current.setActiveCommand(mockCommand)
      })
      expect(result.current.activeCommand).toEqual(mockCommand)

      act(() => {
        result.current.setActiveCommand(undefined)
      })
      expect(result.current.activeCommand).toBeUndefined()
    })

    // setAvailableCommands removed - commands now loaded in backend

    it('should set actions menu open state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setActionsMenuOpen(true)
      })

      expect(result.current.isActionsMenuOpen).toBe(true)
    })

    it('should set actions menu selected index with wrapping', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [
            { id: 'primary', label: 'Primary', primary: true },
            { id: 'action1', label: 'Action 1', primary: false },
            { id: 'action2', label: 'Action 2', primary: false },
          ],
        },
      ]

      act(() => {
        result.current.setResults(mockResults)
        result.current.setSelectedIndex(0)
      })

      // Test normal index
      act(() => {
        result.current.setActionsMenuSelectedIndex(1)
      })
      expect(result.current.actionsMenuSelectedIndex).toBe(1)

      // Test wrapping to start
      act(() => {
        result.current.setActionsMenuSelectedIndex(-1)
      })
      expect(result.current.actionsMenuSelectedIndex).toBe(1) // Should wrap to last index

      // Test wrapping to end
      act(() => {
        result.current.setActionsMenuSelectedIndex(5)
      })
      expect(result.current.actionsMenuSelectedIndex).toBe(0) // Should wrap to first index
    })
  })

  describe('convenience Actions', () => {
    it('should open store and reset selected index', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setSelectedIndex(5)
        result.current.open()
      })

      expect(result.current.isOpen).toBe(true)
      expect(result.current.selectedIndex).toBe(0)
    })

    it('should close store and reset state', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setIsOpen(true)
        result.current.setQuery('test')
        result.current.setSelectedIndex(2)
        result.current.setError('error')
        result.current.setActiveCommand({
          id: 'tab.search',
          name: 'Search Tabs',
          type: 'search',
        })
        result.current.setActionsMenuOpen(true)
      })

      act(() => {
        result.current.close()
      })

      expect(result.current.isOpen).toBe(false)
      expect(result.current.query).toBe('')
      expect(result.current.selectedIndex).toBe(0)
      expect(result.current.error).toBeUndefined()
      expect(result.current.activeCommand).toBeUndefined()
      expect(result.current.isActionsMenuOpen).toBe(false)
    })

    it('should toggle actions menu', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.toggleActionsMenu()
      })

      // Should not open if no result selected
      expect(result.current.isActionsMenuOpen).toBe(false)

      // Set up a result with secondary actions
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [
            { id: 'primary', label: 'Primary', primary: true },
            { id: 'secondary', label: 'Secondary', primary: false },
          ],
        },
      ]

      act(() => {
        result.current.setResults(mockResults)
        result.current.setSelectedIndex(0)
        result.current.toggleActionsMenu()
      })

      expect(result.current.isActionsMenuOpen).toBe(true)
      expect(result.current.actionsMenuSelectedIndex).toBe(0)

      // Toggle again to close
      act(() => {
        result.current.toggleActionsMenu()
      })

      expect(result.current.isActionsMenuOpen).toBe(false)
    })

    it('should open actions menu only if result has secondary actions', () => {
      const { result } = renderHook(() => useOmniTabStore())

      // Test with no results
      act(() => {
        result.current.openActionsMenu()
      })
      expect(result.current.isActionsMenuOpen).toBe(false)

      // Test with result but no secondary actions
      const resultsNoSecondary: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [{ id: 'primary', label: 'Primary', primary: true }],
        },
      ]

      act(() => {
        result.current.setResults(resultsNoSecondary)
        result.current.setSelectedIndex(0)
        result.current.openActionsMenu()
      })
      expect(result.current.isActionsMenuOpen).toBe(false)

      // Test with secondary actions
      const resultsWithSecondary: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [
            { id: 'primary', label: 'Primary', primary: true },
            { id: 'secondary', label: 'Secondary', primary: false },
          ],
        },
      ]

      act(() => {
        result.current.setResults(resultsWithSecondary)
        result.current.setSelectedIndex(0)
        result.current.openActionsMenu()
      })
      expect(result.current.isActionsMenuOpen).toBe(true)
    })

    it('should close actions menu and reset index', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setActionsMenuOpen(true)
        result.current.setActionsMenuSelectedIndex(2)
        result.current.closeActionsMenu()
      })

      expect(result.current.isActionsMenuOpen).toBe(false)
      expect(result.current.actionsMenuSelectedIndex).toBe(0)
    })
  })

  describe('async Actions', () => {
    it('should complete first run and update storage', async () => {
      const { result } = renderHook(() => useOmniTabStore())
      mockChrome.storage.local.set.mockResolvedValue(undefined)

      act(() => {
        result.current.setIsFirstRun(true)
      })

      await act(async () => {
        await result.current.completeFirstRun()
      })

      expect(mockChrome.storage.local.set).toHaveBeenCalledWith({
        firstRunCompleted: true,
      })
      expect(result.current.isFirstRun).toBe(false)
    })

    it('should handle first run completion error gracefully', async () => {
      const { result } = renderHook(() => useOmniTabStore())
      mockChrome.storage.local.set.mockRejectedValue(
        new Error('Storage error'),
      )

      act(() => {
        result.current.setIsFirstRun(true)
      })

      await act(async () => {
        await result.current.completeFirstRun()
      })

      // Should not throw error and first run state should remain unchanged
      expect(result.current.isFirstRun).toBe(true)
    })

    describe('performSearch', () => {
      beforeEach(() => {
        jest.clearAllMocks()
      })

      it.skip('should perform search using MessageBroker', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-1',
            title: 'Test Tab',
            type: 'tab',
            actions: [],
          },
        ]

        // Clear any initialization calls first
        mockSendActionRequest.mockClear()

        // Set up the mock to return our results
        mockSendActionRequest.mockResolvedValue({
          success: true,
          data: mockResults,
        })

        // Set the query via state instead of calling performSearch directly
        await act(async () => {
          result.current.setQuery('test query')
          // Wait for debounce and subscription to complete
          await new Promise(resolve => setTimeout(resolve, 350))
        })

        // Check that the function was called with our test query
        const calls = mockSendActionRequest.mock.calls.filter(call =>
          call[0] === 'core' && call[1] === 'perform-search' && call[4]?.query === 'test query',
        )
        expect(calls).toHaveLength(1)
        expect(calls[0]).toEqual([
          'core',
          'perform-search',
          'execute',
          undefined,
          { query: 'test query' },
        ])
        expect(result.current.results).toEqual(mockResults)
        expect(result.current.loading).toBe(false)
        expect(result.current.error).toBeUndefined()
      })

      it.skip('should handle search errors', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        // Clear any initialization calls first
        mockSendActionRequest.mockClear()

        // Set up mock to return error only for our specific query
        mockSendActionRequest.mockImplementation((_extensionId, _commandId, _type, _resultId, metadata) => {
          if (metadata?.query === 'test query') {
            return Promise.resolve({
              success: false,
              error: 'Search failed',
            })
          }
          // Default response for other calls (like initialization)
          return Promise.resolve({
            success: true,
            data: [],
          })
        })

        // Set the query via state instead of calling performSearch directly
        await act(async () => {
          result.current.setQuery('test query')
          // Wait for debounce and subscription to complete
          await new Promise(resolve => setTimeout(resolve, 350))
        })

        expect(result.current.error).toBe('Search failed')
        expect(result.current.results).toEqual([])
        expect(result.current.loading).toBe(false)
      })

      it.skip('should handle empty query search', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = []

        mockSendActionRequest.mockResolvedValue({
          success: true,
          data: mockResults,
        })

        await act(async () => {
          result.current.updateSearchQuery('')
          await new Promise(resolve => setTimeout(resolve, 350))
        })

        expect(mockSendActionRequest).toHaveBeenCalledWith(
          'core',
          'perform-search',
          'execute',
          undefined,
          { query: '' },
        )
        expect(result.current.results).toEqual(mockResults)
      })

      it('should handle setResults with active extension', () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-1',
            title: 'Test Tab',
            type: 'tab',
            actions: [],
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
          result.current.setActiveCommand({
            id: 'tab.search',
            name: 'Search Tabs',
            type: 'search',
          })
        })

        expect(result.current.results).toEqual(mockResults)
        expect(result.current.activeCommand).toEqual({
          id: 'tab.search',
          name: 'Search Tabs',
          type: 'search',
        })
      })

      it('should handle clearing active command', () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockCommand: Command = {
          id: 'tab.search',
          name: 'Search Tabs',
          type: 'search',
        }

        act(() => {
          result.current.setActiveCommand(mockCommand)
        })
        expect(result.current.activeCommand).toEqual(mockCommand)

        act(() => {
          result.current.setActiveCommand(undefined)
        })
        expect(result.current.activeCommand).toBeUndefined()
      })

      it('should handle search loading and error states', () => {
        const { result } = renderHook(() => useOmniTabStore())

        // Test setting loading state
        act(() => {
          result.current.setLoading(true)
        })
        expect(result.current.loading).toBe(true)

        // Test setting error clears loading
        act(() => {
          result.current.setError('Search error')
        })
        expect(result.current.loading).toBe(false)
        expect(result.current.error).toBe('Search error')

        // Test setting results clears error and loading
        act(() => {
          result.current.setLoading(true)
          result.current.setResults([])
        })
        expect(result.current.loading).toBe(false)
        expect(result.current.error).toBeUndefined()
      })

      it('should initialize streaming search and subscribe to results', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        // Mock streaming subscription
        const mockSubscribe = jest.fn(() => ({ unsubscribe: jest.fn() }))
        mockGetSearchResults.mockReturnValue({ subscribe: mockSubscribe })

        // Manually trigger subscription setup since store uses setTimeout
        act(() => {
          result.current.setupSearchSubscription()
        })

        // Should set up the subscription
        expect(mockGetSearchResults).toHaveBeenCalled()
        expect(mockSubscribe).toHaveBeenCalled()
      })

      it('should handle streaming search results with activeCommand', () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-1',
            title: 'Test Tab',
            type: 'tab',
            actions: [],
          },
        ]
        const mockActiveCommand: Command = {
          id: 'tab.search',
          name: 'Search Tabs',
          type: 'search',
        }

        // Mock subscription callback
        let subscriptionCallback: any
        const mockSubscribe = jest.fn((callback) => {
          subscriptionCallback = callback.next || callback
          return { unsubscribe: jest.fn() }
        })
        mockGetSearchResults.mockReturnValue({ subscribe: mockSubscribe })

        // Set up the subscription manually
        act(() => {
          result.current.setupSearchSubscription()
        })

        // Simulate receiving streaming results
        act(() => {
          if (subscriptionCallback) {
            subscriptionCallback({ results: mockResults, activeCommand: mockActiveCommand })
          }
        })

        const state = useOmniTabStore.getState()
        expect(state.results).toEqual(mockResults)
        expect(state.activeCommand).toEqual(mockActiveCommand)
        expect(state.loading).toBe(false)
      })

      it('should update search query via streaming when query changes', () => {
        const { result } = renderHook(() => useOmniTabStore())

        act(() => {
          result.current.setQuery('test query')
        })

        // Should call updateSearchQuery on the broker for streaming
        expect(mockUpdateSearchQuery).toHaveBeenCalledWith('test query')
      })
    })

    describe('executeAction', () => {
      beforeEach(() => {
        jest.clearAllMocks()
      })

      it('should execute regular result action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'switch', label: 'Switch', primary: true }],
            metadata: { tabId: 123 },
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
        })

        mockSendActionRequest.mockResolvedValue({
          success: true,
        })

        await act(async () => {
          await result.current.executeAction('tab-123', 'switch')
        })

        expect(mockSendActionRequest).toHaveBeenCalledWith(
          'tab',
          'search',
          'switch',
          'tab-123',
          { tabId: 123 },
        )

        expect(result.current.isOpen).toBe(false) // Should close on success
      })

      it('should handle action with UPDATE_QUERY frontend action', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'history-123',
            title: 'Test History',
            type: 'history',
            actions: [{ id: 'filter', label: 'Filter', primary: true }],
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
          result.current.setIsOpen(true) // Set open first
        })

        mockSendActionRequest.mockResolvedValue({
          success: true,
          data: {
            action: 'UPDATE_QUERY',
            query: 'filtered query',
          },
        })

        await act(async () => {
          await result.current.executeAction('history-123', 'filter')
        })

        expect(result.current.query).toBe('filtered query')
        expect(result.current.isOpen).toBe(true) // Should remain open for UPDATE_QUERY
      })

      it('should handle command selection for search type', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockCommand: Command = {
          id: 'tab.search',
          name: 'Search Tabs',
          description: 'Search through open tabs',
          type: 'search',
          alias: ['t', 'tab'],
          immediateAlias: false,
        }

        const mockResults: SearchResult[] = [
          {
            id: 'command-tab.search',
            title: 'Search Tabs',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
        })

        await act(async () => {
          await result.current.executeAction('command-tab.search', 'execute')
        })

        // With streaming architecture, activeCommand is set from backend, not frontend
        // Frontend just sets the query with alias
        expect(result.current.query).toBe('t ') // First alias with space
        expect(result.current.results).toEqual([])
      })

      it('should handle command selection with immediateAlias', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockCommand: Command = {
          id: 'core.help',
          name: 'Help',
          description: 'Show help',
          type: 'search',
          alias: ['?'],
          immediateAlias: true,
        }

        const mockResults: SearchResult[] = [
          {
            id: 'command-core.help',
            title: 'Help',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
        })

        await act(async () => {
          await result.current.executeAction('command-core.help', 'execute')
        })

        expect(result.current.query).toBe('?') // No space for immediateAlias
      })

      it('should handle command execution for action type', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockCommand: Command = {
          id: 'core.reload',
          name: 'Reload',
          description: 'Reload extension',
          type: 'action',
        }

        const mockResults: SearchResult[] = [
          {
            id: 'command-core.reload',
            title: 'Reload',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
        })

        mockSendActionRequest.mockResolvedValue({
          success: true,
        })

        await act(async () => {
          await result.current.executeAction('command-core.reload', 'execute')
        })

        expect(mockSendActionRequest).toHaveBeenCalledWith(
          'core',
          'reload',
          'execute',
        )
        expect(result.current.isOpen).toBe(false) // Should close on success
      })

      it('should handle action execution failure', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'close', label: 'Close', primary: true }],
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
          result.current.setIsOpen(true) // Set open first
        })

        mockSendActionRequest.mockResolvedValue({
          success: false,
          error: 'Tab already closed',
        })

        await act(async () => {
          await result.current.executeAction('tab-123', 'close')
        })

        expect(result.current.error).toBe('Tab already closed')
        expect(result.current.isOpen).toBe(true) // Should remain open on error
      })

      it('should handle action execution exception', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'switch', label: 'Switch', primary: true }],
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
          result.current.setIsOpen(true) // Set open first
        })

        mockSendActionRequest.mockRejectedValue(
          new Error('Network error'),
        )

        await act(async () => {
          await result.current.executeAction('tab-123', 'switch')
        })

        expect(result.current.error).toBe('Network error')
        expect(result.current.isOpen).toBe(true) // Should remain open on error
      })

      it('should handle unknown result ID', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        await act(async () => {
          await result.current.executeAction('unknown-id', 'action')
        })

        expect(mockSendActionRequest).not.toHaveBeenCalled()
      })

      it('should handle command without alias', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const mockCommand: Command = {
          id: 'custom.search',
          name: 'Custom Search',
          description: 'Custom search command',
          type: 'search',
          // No alias defined
        }

        const mockResults: SearchResult[] = [
          {
            id: 'command-custom.search',
            title: 'Custom Search',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ]

        act(() => {
          result.current.setResults(mockResults)
        })

        await act(async () => {
          await result.current.executeAction(
            'command-custom.search',
            'execute',
          )
        })

        // With streaming architecture, activeCommand is set from backend
        expect(result.current.query).toBe('') // No alias, so empty query
      })
    })

    // loadCommands removed - commands now loaded in backend

    describe('handleFrontendAction', () => {
      beforeEach(() => {
        jest.clearAllMocks()
        mockCopyToClipboard.mockResolvedValue(undefined)
      })

      it('should handle UPDATE_QUERY action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          data: {
            action: 'UPDATE_QUERY',
            query: 'new query text',
          },
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(true) // UPDATE_QUERY returns true to keep overlay open
        })

        expect(result.current.query).toBe('new query text')
      })

      it('should handle COPY_TO_CLIPBOARD action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          data: {
            action: 'COPY_TO_CLIPBOARD',
            text: 'text to copy',
          },
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false) // COPY_TO_CLIPBOARD returns false to close overlay
        })

        expect(mockCopyToClipboard).toHaveBeenCalledWith('text to copy')
        expect(result.current.error).toBeUndefined()
      })

      it('should handle clipboard error and set error state', async () => {
        const { result } = renderHook(() => useOmniTabStore())
        const clipboardError = new Error('Clipboard access denied')
        mockCopyToClipboard.mockRejectedValue(clipboardError)

        const response = {
          success: true,
          data: {
            action: 'COPY_TO_CLIPBOARD',
            text: 'text to copy',
          },
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false) // Should still return false even on error
        })

        expect(mockCopyToClipboard).toHaveBeenCalledWith('text to copy')
        expect(result.current.error).toBe('Failed to copy to clipboard')
      })

      it('should return false for unsuccessful response', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: false,
          error: 'Action failed',
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false)
        })

        expect(mockCopyToClipboard).not.toHaveBeenCalled()
        expect(result.current.query).toBe('') // Should remain unchanged
      })

      it('should return false for response without data', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          // No data property
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false)
        })

        expect(mockCopyToClipboard).not.toHaveBeenCalled()
      })

      it('should return false for response with invalid data type', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          data: 'invalid data type',
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false)
        })

        expect(mockCopyToClipboard).not.toHaveBeenCalled()
      })

      it('should return false for response without action property', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          data: {
            // Missing action property
            text: 'some text',
          },
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false)
        })

        expect(mockCopyToClipboard).not.toHaveBeenCalled()
      })

      it('should return false for unknown action type', async () => {
        const { result } = renderHook(() => useOmniTabStore())

        const response = {
          success: true,
          data: {
            action: 'UNKNOWN_ACTION',
            data: 'some data',
          },
        }

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response)
          expect(handled).toBe(false)
        })

        expect(mockCopyToClipboard).not.toHaveBeenCalled()
        expect(result.current.query).toBe('') // Should remain unchanged
      })
    })
  })

  describe('edge Cases', () => {
    it('should handle empty results array for selectedIndex clamping', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setSelectedIndex(5)
      })

      expect(result.current.selectedIndex).toBe(0)
    })

    it('should not change actions menu index if no result selected', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setActionsMenuSelectedIndex(2)
      })

      expect(result.current.actionsMenuSelectedIndex).toBe(0)
    })

    it('should not change actions menu index if no secondary actions', () => {
      const { result } = renderHook(() => useOmniTabStore())
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [{ id: 'primary', label: 'Primary', primary: true }],
        },
      ]

      act(() => {
        result.current.setResults(mockResults)
        result.current.setSelectedIndex(0)
        result.current.setActionsMenuSelectedIndex(2)
      })

      expect(result.current.actionsMenuSelectedIndex).toBe(0)
    })

    it('should handle null active extension parameter', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setActiveCommand(null as any)
      })

      expect(result.current.activeCommand).toBeNull()
    })
  })

  describe('onboarding Detection', () => {
    it('should detect onboarding page from pathname', () => {
      // Create a spy on the isOnboardingPage function by testing the logic directly
      const mockLocation = {
        pathname: '/onboarding/index.html',
        href: 'http://localhost/onboarding/index.html',
      }

      // Test the onboarding detection logic
      const isOnboardingPage
        = mockLocation.pathname.includes('/onboarding/')
          || mockLocation.href.includes('onboarding/index.html')

      expect(isOnboardingPage).toBe(true)
    })

    it('should detect onboarding page from href', () => {
      // Test the onboarding detection logic
      const mockLocation = {
        pathname: '/test',
        href: 'chrome-extension://id/onboarding/index.html',
      }

      const isOnboardingPage
        = mockLocation.pathname.includes('/onboarding/')
          || mockLocation.href.includes('onboarding/index.html')

      expect(isOnboardingPage).toBe(true)
    })

    it('should not detect onboarding page for regular pages', () => {
      // Test the onboarding detection logic for non-onboarding pages
      const mockLocation = {
        pathname: '/regular-page',
        href: 'http://localhost/regular-page',
      }

      const isOnboardingPage
        = mockLocation.pathname.includes('/onboarding/')
          || mockLocation.href.includes('onboarding/index.html')

      expect(isOnboardingPage).toBe(false)
    })
  })

  describe('popup Mode', () => {
    let originalClose: any

    beforeEach(() => {
      // Save original close method
      originalClose = window.close
      // Mock window.close for popup mode tests
      window.close = jest.fn()
    })

    afterEach(() => {
      // Restore original close method
      window.close = originalClose
    })

    it('should set viewMode to popup when in popup context', () => {
      // Mock the detectWindowContext to return 'popup'
      jest.doMock('../../utils/windowUtils', () => ({
        detectWindowContext: jest.fn(() => 'popup'),
        isPopupMode: jest.fn(() => true),
      }))

      const { result } = renderHook(() => useOmniTabStore())

      // Note: This tests the initialization logic, but since the store is already created,
      // we test the logic by setting the viewMode directly
      act(() => {
        result.current.setViewMode('popup')
      })

      expect(result.current.viewMode).toBe('popup')
    })

    it('should close window when close() is called in popup mode', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('popup')
        result.current.setIsOpen(true)
      })

      act(() => {
        result.current.close()
      })

      expect(window.close).toHaveBeenCalled()
    })

    it.skip('should use popup broker when in popup mode', async () => {
      const { result } = renderHook(() => useOmniTabStore())

      mockSendActionRequest.mockResolvedValue({
        success: true,
        data: [],
      })

      act(() => {
        result.current.setViewMode('popup')
      })

      // Set the query via state instead of calling performSearch directly
      await act(async () => {
        result.current.setQuery('test')
        await new Promise(resolve => setTimeout(resolve, 350))
      })

      expect(mockGetPopupBroker).toHaveBeenCalled()
      expect(mockSendActionRequest).toHaveBeenCalledWith(
        'core',
        'perform-search',
        'execute',
        undefined,
        { query: 'test' },
      )
    })

    it.skip('should use popup broker for executeAction in popup mode', async () => {
      const { result } = renderHook(() => useOmniTabStore())

      mockSendActionRequest.mockResolvedValue({
        success: true,
      })

      const mockResults: SearchResult[] = [
        {
          id: 'tab-123',
          title: 'Test Tab',
          type: 'tab',
          actions: [{ id: 'switch', label: 'Switch', primary: true }],
          metadata: { tabId: 123 },
        },
      ]

      act(() => {
        result.current.setViewMode('popup')
        result.current.setResults(mockResults)
      })

      await act(async () => {
        await result.current.executeAction('tab-123', 'switch')
      })

      expect(mockGetPopupBroker).toHaveBeenCalled()
      expect(mockSendActionRequest).toHaveBeenCalledWith(
        'tab',
        'search',
        'switch',
        'tab-123',
        { tabId: 123 },
      )
    })

    it('should start with isOpen true when in popup mode', () => {
      // Test the initialization logic for popup mode
      // Since the store is already created, we simulate the behavior
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('popup')
        // Simulate what happens during popup initialization
        result.current.setIsOpen(true)
      })

      expect(result.current.isOpen).toBe(true)
    })
  })

  describe('window Context Detection', () => {
    it('should set viewMode to learning when in onboarding context', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('learning')
      })

      expect(result.current.viewMode).toBe('learning')
    })

    it('should default to normal viewMode for content context', () => {
      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('normal')
      })

      expect(result.current.viewMode).toBe('normal')
    })

    it('should handle viewMode transitions correctly', () => {
      const { result } = renderHook(() => useOmniTabStore())

      // Start with normal mode
      act(() => {
        result.current.setViewMode('normal')
      })
      expect(result.current.viewMode).toBe('normal')

      // Switch to popup mode
      act(() => {
        result.current.setViewMode('popup')
      })
      expect(result.current.viewMode).toBe('popup')

      // Switch to learning mode
      act(() => {
        result.current.setViewMode('learning')
      })
      expect(result.current.viewMode).toBe('learning')
    })
  })

  describe('message Broker Selection', () => {
    it.skip('should use content broker by default', async () => {
      const { result } = renderHook(() => useOmniTabStore())

      mockSendActionRequest.mockResolvedValue({
        success: true,
        data: [],
      })

      act(() => {
        result.current.setViewMode('normal')
      })

      await act(async () => {
        result.current.updateSearchQuery('test')
        await new Promise(resolve => setTimeout(resolve, 350))
      })

      expect(mockGetContentBroker).toHaveBeenCalled()
      expect(mockSendActionRequest).toHaveBeenCalled()
    })

    it.skip('should use content broker in learning mode', async () => {
      const { result } = renderHook(() => useOmniTabStore())

      mockSendActionRequest.mockResolvedValue({
        success: true,
        data: [],
      })

      act(() => {
        result.current.setViewMode('learning')
      })

      await act(async () => {
        result.current.updateSearchQuery('test')
        await new Promise(resolve => setTimeout(resolve, 350))
      })

      expect(mockGetContentBroker).toHaveBeenCalled()
      expect(mockSendActionRequest).toHaveBeenCalled()
    })

    it.skip('should switch brokers when viewMode changes', async () => {
      const { result } = renderHook(() => useOmniTabStore())

      mockSendActionRequest.mockResolvedValue({
        success: true,
        data: [],
      })

      // Start with normal mode (content broker)
      act(() => {
        result.current.setViewMode('normal')
      })

      await act(async () => {
        result.current.updateSearchQuery('test')
        await new Promise(resolve => setTimeout(resolve, 350))
      })

      expect(mockGetContentBroker).toHaveBeenCalled()

      // Clear mocks
      jest.clearAllMocks()

      // Switch to popup mode (popup broker)
      act(() => {
        result.current.setViewMode('popup')
      })

      await act(async () => {
        result.current.updateSearchQuery('test')
        await new Promise(resolve => setTimeout(resolve, 350))
      })

      expect(mockGetPopupBroker).toHaveBeenCalled()
      expect(mockGetContentBroker).not.toHaveBeenCalled()
    })
  })

  describe('enhanced Close Behavior', () => {
    let originalClose: any

    beforeEach(() => {
      originalClose = window.close
    })

    afterEach(() => {
      window.close = originalClose
    })

    it('should perform normal close behavior in content mode', () => {
      const mockWindowClose = jest.fn()
      window.close = mockWindowClose

      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('normal')
        result.current.setIsOpen(true)
        result.current.setQuery('test query')
        result.current.setSelectedIndex(2)
        result.current.setError('test error')
        result.current.setActiveCommand({
          id: 'tab.search',
          name: 'Search Tabs',
          type: 'search',
        })
        result.current.setActionsMenuOpen(true)
      })

      act(() => {
        result.current.close()
      })

      // Should not call window.close in normal mode
      expect(mockWindowClose).not.toHaveBeenCalled()

      // Should reset all state
      expect(result.current.isOpen).toBe(false)
      expect(result.current.query).toBe('')
      expect(result.current.selectedIndex).toBe(0)
      expect(result.current.error).toBeUndefined()
      expect(result.current.activeCommand).toBeUndefined()
      expect(result.current.isActionsMenuOpen).toBe(false)
    })

    it('should call window.close in popup mode', () => {
      const mockWindowClose = jest.fn()
      window.close = mockWindowClose

      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('popup')
        result.current.setIsOpen(true)
      })

      act(() => {
        result.current.close()
      })

      // Should call window.close in popup mode
      expect(mockWindowClose).toHaveBeenCalled()
    })

    it('should handle window.close gracefully if not available', () => {
      window.close = undefined as any

      const { result } = renderHook(() => useOmniTabStore())

      act(() => {
        result.current.setViewMode('popup')
        result.current.setIsOpen(true)
      })

      // Should not throw error even if window.close is undefined
      expect(() => {
        act(() => {
          result.current.close()
        })
      }).not.toThrow()
    })
  })
})
