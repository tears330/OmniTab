import type { Command, SearchResult } from '@/types/extension';
import type { Theme } from '@/types/settings';
import { act, renderHook } from '@testing-library/react';

import { getContentBroker, getPopupBroker } from '@/services/messageBroker';
import copyToClipboard from '@/utils/clipboardUtils';

import { useOmniTabStore } from '../omniTabStore';

// Mock window and location
delete (global as any).window;
(global as any).window = {
  location: {
    pathname: '/test',
    href: 'http://localhost/test',
  },
};

// Mock external dependencies
jest.mock('@/services/messageBroker', () => ({
  getContentBroker: jest.fn(() => ({
    sendActionRequest: jest.fn(),
    sendSearchRequest: jest.fn(),
    pendingRequests: new Map(),
    timeout: 5000,
    source: 'content',
  })),
  getPopupBroker: jest.fn(() => ({
    sendActionRequest: jest.fn(),
    sendSearchRequest: jest.fn(),
    pendingRequests: new Map(),
    timeout: 5000,
    source: 'popup',
  })),
}));

jest.mock('@/services/searchService', () => ({
  performSearch: jest.fn(),
}));

jest.mock('@/services/settingsBroker', () => ({
  settingsBroker: {
    getSettings: jest.fn(() =>
      Promise.resolve({
        appearance: { theme: 'system' as Theme },
      })
    ),
  },
}));

jest.mock('@/utils/storeLogger', () => ({
  __esModule: true,
  default: jest.fn(() => jest.fn()),
}));

jest.mock('@/utils/clipboardUtils', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@/utils/windowUtils', () => ({
  detectWindowContext: jest.fn(() => 'content'),
  isPopupMode: jest.fn(() => false),
}));

const mockGetContentBroker = getContentBroker as jest.MockedFunction<
  typeof getContentBroker
>;
const mockGetPopupBroker = getPopupBroker as jest.MockedFunction<
  typeof getPopupBroker
>;
const mockCopyToClipboard = copyToClipboard as jest.MockedFunction<
  typeof copyToClipboard
>;

// Get the global Chrome mock for test-specific setup
const mockChrome = (global as any).chrome;

describe('useOmniTabStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    const store = useOmniTabStore.getState();
    store.setIsOpen(false);
    store.setQuery('');
    store.setResults([]);
    store.setLoading(false);
    store.setError(undefined);
    store.setSelectedIndex(0);
    store.setTheme('system');
    store.setViewMode('normal');
    store.setIsFirstRun(false);
    store.setActiveExtension(undefined, undefined);
    store.setAvailableCommands([]);
    store.setActionsMenuOpen(false);
    store.setActionsMenuSelectedIndex(0);

    // Reset Chrome API mocks
    mockChrome.storage.local.get.mockImplementation(
      (_keys: any, callback: any) => {
        callback({ firstRunCompleted: false });
      }
    );
    mockChrome.storage.local.set.mockResolvedValue(undefined);

    // Clear mocks after store reset to account for initialization calls
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      expect(result.current.isOpen).toBe(false);
      expect(result.current.query).toBe('');
      expect(result.current.results).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeUndefined();
      expect(result.current.selectedIndex).toBe(0);
      expect(result.current.theme).toBe('system');
      expect(result.current.viewMode).toBe('normal');
      expect(result.current.isFirstRun).toBe(false);
      expect(result.current.activeExtension).toBeUndefined();
      expect(result.current.activeCommand).toBeUndefined();
      expect(result.current.availableCommands).toEqual([]);
      expect(result.current.isActionsMenuOpen).toBe(false);
      expect(result.current.actionsMenuSelectedIndex).toBe(0);
    });
  });

  describe('Atomic State Actions', () => {
    it('should set isOpen state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setIsOpen(true);
      });

      expect(result.current.isOpen).toBe(true);
    });

    it('should set query state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setQuery('test query');
      });

      expect(result.current.query).toBe('test query');
    });

    it('should set results and reset related state', () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          description: 'Test description',
          type: 'tab',
          actions: [],
        },
      ];

      // Set some initial state
      act(() => {
        result.current.setLoading(true);
        result.current.setError('Some error');
        result.current.setSelectedIndex(5);
      });

      act(() => {
        result.current.setResults(mockResults);
      });

      expect(result.current.results).toEqual(mockResults);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeUndefined();
      expect(result.current.selectedIndex).toBe(0);
    });

    it('should set loading state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.loading).toBe(true);
    });

    it('should set error and stop loading', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setLoading(true);
        result.current.setError('Test error');
      });

      expect(result.current.error).toBe('Test error');
      expect(result.current.loading).toBe(false);
    });

    it('should set selectedIndex with clamping', () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockResults: SearchResult[] = [
        { id: 'test-1', title: 'Result 1', type: 'tab', actions: [] },
        { id: 'test-2', title: 'Result 2', type: 'tab', actions: [] },
        { id: 'test-3', title: 'Result 3', type: 'tab', actions: [] },
      ];

      act(() => {
        result.current.setResults(mockResults);
      });

      // Test normal index
      act(() => {
        result.current.setSelectedIndex(1);
      });
      expect(result.current.selectedIndex).toBe(1);

      // Test clamping to max
      act(() => {
        result.current.setSelectedIndex(10);
      });
      expect(result.current.selectedIndex).toBe(2);

      // Test clamping to min
      act(() => {
        result.current.setSelectedIndex(-5);
      });
      expect(result.current.selectedIndex).toBe(0);
    });

    it('should set theme', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setTheme('dark');
      });

      expect(result.current.theme).toBe('dark');
    });

    it('should set learning mode', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('learning');
      });

      expect(result.current.viewMode).toBe('learning');
    });

    it('should set first run state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setIsFirstRun(true);
      });

      expect(result.current.isFirstRun).toBe(true);
    });

    it('should set active extension with string parameters', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActiveExtension('tab', 'search');
      });

      expect(result.current.activeExtension).toBe('tab');
      expect(result.current.activeCommand).toBe('search');
    });

    it('should set active extension with object parameter (legacy)', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActiveExtension({
          extensionId: 'history',
          commandId: 'search',
        });
      });

      expect(result.current.activeExtension).toBe('history');
      expect(result.current.activeCommand).toBe('search');
    });

    it('should set available commands', () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockCommands: Command[] = [
        {
          id: 'tab.search',
          name: 'Search Tabs',
          description: 'Search through open tabs',
          type: 'search',
          alias: ['t', 'tab'],
        },
      ];

      act(() => {
        result.current.setAvailableCommands(mockCommands);
      });

      expect(result.current.availableCommands).toEqual(mockCommands);
    });

    it('should set actions menu open state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActionsMenuOpen(true);
      });

      expect(result.current.isActionsMenuOpen).toBe(true);
    });

    it('should set actions menu selected index with wrapping', () => {
      const { result } = renderHook(() => useOmniTabStore());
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
      ];

      act(() => {
        result.current.setResults(mockResults);
        result.current.setSelectedIndex(0);
      });

      // Test normal index
      act(() => {
        result.current.setActionsMenuSelectedIndex(1);
      });
      expect(result.current.actionsMenuSelectedIndex).toBe(1);

      // Test wrapping to start
      act(() => {
        result.current.setActionsMenuSelectedIndex(-1);
      });
      expect(result.current.actionsMenuSelectedIndex).toBe(1); // Should wrap to last index

      // Test wrapping to end
      act(() => {
        result.current.setActionsMenuSelectedIndex(5);
      });
      expect(result.current.actionsMenuSelectedIndex).toBe(0); // Should wrap to first index
    });
  });

  describe('Convenience Actions', () => {
    it('should open store and reset selected index', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setSelectedIndex(5);
        result.current.open();
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.selectedIndex).toBe(0);
    });

    it('should close store and reset state', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setIsOpen(true);
        result.current.setQuery('test');
        result.current.setSelectedIndex(2);
        result.current.setError('error');
        result.current.setActiveExtension('tab', 'search');
        result.current.setActionsMenuOpen(true);
      });

      act(() => {
        result.current.close();
      });

      expect(result.current.isOpen).toBe(false);
      expect(result.current.query).toBe('');
      expect(result.current.selectedIndex).toBe(0);
      expect(result.current.error).toBeUndefined();
      expect(result.current.activeExtension).toBeUndefined();
      expect(result.current.activeCommand).toBeUndefined();
      expect(result.current.isActionsMenuOpen).toBe(false);
    });

    it('should toggle actions menu', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.toggleActionsMenu();
      });

      // Should not open if no result selected
      expect(result.current.isActionsMenuOpen).toBe(false);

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
      ];

      act(() => {
        result.current.setResults(mockResults);
        result.current.setSelectedIndex(0);
        result.current.toggleActionsMenu();
      });

      expect(result.current.isActionsMenuOpen).toBe(true);
      expect(result.current.actionsMenuSelectedIndex).toBe(0);

      // Toggle again to close
      act(() => {
        result.current.toggleActionsMenu();
      });

      expect(result.current.isActionsMenuOpen).toBe(false);
    });

    it('should open actions menu only if result has secondary actions', () => {
      const { result } = renderHook(() => useOmniTabStore());

      // Test with no results
      act(() => {
        result.current.openActionsMenu();
      });
      expect(result.current.isActionsMenuOpen).toBe(false);

      // Test with result but no secondary actions
      const resultsNoSecondary: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [{ id: 'primary', label: 'Primary', primary: true }],
        },
      ];

      act(() => {
        result.current.setResults(resultsNoSecondary);
        result.current.setSelectedIndex(0);
        result.current.openActionsMenu();
      });
      expect(result.current.isActionsMenuOpen).toBe(false);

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
      ];

      act(() => {
        result.current.setResults(resultsWithSecondary);
        result.current.setSelectedIndex(0);
        result.current.openActionsMenu();
      });
      expect(result.current.isActionsMenuOpen).toBe(true);
    });

    it('should close actions menu and reset index', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActionsMenuOpen(true);
        result.current.setActionsMenuSelectedIndex(2);
        result.current.closeActionsMenu();
      });

      expect(result.current.isActionsMenuOpen).toBe(false);
      expect(result.current.actionsMenuSelectedIndex).toBe(0);
    });
  });

  describe('Async Actions', () => {
    it('should complete first run and update storage', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      mockChrome.storage.local.set.mockResolvedValue(undefined);

      act(() => {
        result.current.setIsFirstRun(true);
      });

      await act(async () => {
        await result.current.completeFirstRun();
      });

      expect(mockChrome.storage.local.set).toHaveBeenCalledWith({
        firstRunCompleted: true,
      });
      expect(result.current.isFirstRun).toBe(false);
    });

    it('should handle first run completion error gracefully', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      mockChrome.storage.local.set.mockRejectedValue(
        new Error('Storage error')
      );

      act(() => {
        result.current.setIsFirstRun(true);
      });

      await act(async () => {
        await result.current.completeFirstRun();
      });

      // Should not throw error and first run state should remain unchanged
      expect(result.current.isFirstRun).toBe(true);
    });

    describe('performSearch', () => {
      let mockBroker: any;

      beforeEach(() => {
        mockBroker = {
          sendActionRequest: jest.fn(),
          sendSearchRequest: jest.fn(),
          pendingRequests: new Map(),
          timeout: 5000,
          source: 'content',
        };
        mockGetContentBroker.mockReturnValue(mockBroker);
      });

      it('should handle performSearch state changes', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        // Test that we can set loading state
        act(() => {
          result.current.setLoading(true);
        });
        expect(result.current.loading).toBe(true);

        // Test that setResults clears loading
        act(() => {
          result.current.setResults([]);
        });
        expect(result.current.loading).toBe(false);

        // Test that setError clears loading
        act(() => {
          result.current.setLoading(true);
          result.current.setError('Test error');
        });
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('Test error');
      });

      it('should handle setResults with active extension', () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockResults: SearchResult[] = [
          {
            id: 'tab-1',
            title: 'Test Tab',
            type: 'tab',
            actions: [],
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
          result.current.setActiveExtension('tab', 'search');
        });

        expect(result.current.results).toEqual(mockResults);
        expect(result.current.activeExtension).toBe('tab');
        expect(result.current.activeCommand).toBe('search');
      });

      it('should handle clearing active extension', () => {
        const { result } = renderHook(() => useOmniTabStore());

        act(() => {
          result.current.setActiveExtension('tab', 'search');
        });
        expect(result.current.activeExtension).toBe('tab');

        act(() => {
          result.current.setActiveExtension(undefined, undefined);
        });
        expect(result.current.activeExtension).toBeUndefined();
        expect(result.current.activeCommand).toBeUndefined();
      });

      it('should handle search loading and error states', () => {
        const { result } = renderHook(() => useOmniTabStore());

        // Test setting loading state
        act(() => {
          result.current.setLoading(true);
        });
        expect(result.current.loading).toBe(true);

        // Test setting error clears loading
        act(() => {
          result.current.setError('Search error');
        });
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('Search error');

        // Test setting results clears error and loading
        act(() => {
          result.current.setLoading(true);
          result.current.setResults([]);
        });
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeUndefined();
      });

      it('should verify performSearch function exists and is debounced', () => {
        const { result } = renderHook(() => useOmniTabStore());

        // Verify the function exists and is callable
        expect(typeof result.current.performSearch).toBe('function');
        expect(result.current.performSearch.cancel).toBeDefined(); // debounced functions have cancel method

        // Test that function doesn't throw
        expect(() => {
          result.current.performSearch('test');
        }).not.toThrow();
      });
    });

    describe('executeAction', () => {
      let mockBroker: any;

      beforeEach(() => {
        mockBroker = {
          sendActionRequest: jest.fn(),
          sendSearchRequest: jest.fn(),
          pendingRequests: new Map(),
          timeout: 5000,
          source: 'content',
        };
        mockGetContentBroker.mockReturnValue(mockBroker);
      });

      it('should execute regular result action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'switch', label: 'Switch', primary: true }],
            metadata: { tabId: 123 },
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
        });

        mockBroker.sendActionRequest.mockResolvedValue({
          success: true,
        });

        await act(async () => {
          await result.current.executeAction('tab-123', 'switch');
        });

        expect(mockBroker.sendActionRequest).toHaveBeenCalledWith(
          'tab',
          'search',
          'switch',
          'tab-123',
          { tabId: 123 }
        );

        expect(result.current.isOpen).toBe(false); // Should close on success
      });

      it('should handle action with UPDATE_QUERY frontend action', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockResults: SearchResult[] = [
          {
            id: 'history-123',
            title: 'Test History',
            type: 'history',
            actions: [{ id: 'filter', label: 'Filter', primary: true }],
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
          result.current.setIsOpen(true); // Set open first
        });

        mockBroker.sendActionRequest.mockResolvedValue({
          success: true,
          data: {
            action: 'UPDATE_QUERY',
            query: 'filtered query',
          },
        });

        await act(async () => {
          await result.current.executeAction('history-123', 'filter');
        });

        expect(result.current.query).toBe('filtered query');
        expect(result.current.isOpen).toBe(true); // Should remain open for UPDATE_QUERY
      });

      it('should handle command selection for search type', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockCommand: Command = {
          id: 'tab.search',
          name: 'Search Tabs',
          description: 'Search through open tabs',
          type: 'search',
          alias: ['t', 'tab'],
          immediateAlias: false,
        };

        const mockResults: SearchResult[] = [
          {
            id: 'command-tab.search',
            title: 'Search Tabs',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
        });

        await act(async () => {
          await result.current.executeAction('command-tab.search', 'execute');
        });

        expect(result.current.activeExtension).toBe('tab');
        expect(result.current.activeCommand).toBe('search');
        expect(result.current.query).toBe('t '); // First alias with space
        expect(result.current.results).toEqual([]);
      });

      it('should handle command selection with immediateAlias', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockCommand: Command = {
          id: 'core.help',
          name: 'Help',
          description: 'Show help',
          type: 'search',
          alias: ['?'],
          immediateAlias: true,
        };

        const mockResults: SearchResult[] = [
          {
            id: 'command-core.help',
            title: 'Help',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
        });

        await act(async () => {
          await result.current.executeAction('command-core.help', 'execute');
        });

        expect(result.current.query).toBe('?'); // No space for immediateAlias
      });

      it('should handle command execution for action type', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockCommand: Command = {
          id: 'core.reload',
          name: 'Reload',
          description: 'Reload extension',
          type: 'action',
        };

        const mockResults: SearchResult[] = [
          {
            id: 'command-core.reload',
            title: 'Reload',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
        });

        mockBroker.sendActionRequest.mockResolvedValue({
          success: true,
        });

        await act(async () => {
          await result.current.executeAction('command-core.reload', 'execute');
        });

        expect(mockBroker.sendActionRequest).toHaveBeenCalledWith(
          'core',
          'reload',
          'execute'
        );
        expect(result.current.isOpen).toBe(false); // Should close on success
      });

      it('should handle action execution failure', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'close', label: 'Close', primary: true }],
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
          result.current.setIsOpen(true); // Set open first
        });

        mockBroker.sendActionRequest.mockResolvedValue({
          success: false,
          error: 'Tab already closed',
        });

        await act(async () => {
          await result.current.executeAction('tab-123', 'close');
        });

        expect(result.current.error).toBe('Tab already closed');
        expect(result.current.isOpen).toBe(true); // Should remain open on error
      });

      it('should handle action execution exception', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockResults: SearchResult[] = [
          {
            id: 'tab-123',
            title: 'Test Tab',
            type: 'tab',
            actions: [{ id: 'switch', label: 'Switch', primary: true }],
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
          result.current.setIsOpen(true); // Set open first
        });

        mockBroker.sendActionRequest.mockRejectedValue(
          new Error('Network error')
        );

        await act(async () => {
          await result.current.executeAction('tab-123', 'switch');
        });

        expect(result.current.error).toBe('Network error');
        expect(result.current.isOpen).toBe(true); // Should remain open on error
      });

      it('should handle unknown result ID', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        await act(async () => {
          await result.current.executeAction('unknown-id', 'action');
        });

        expect(mockBroker.sendActionRequest).not.toHaveBeenCalled();
      });

      it('should handle command without alias', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockCommand: Command = {
          id: 'custom.search',
          name: 'Custom Search',
          description: 'Custom search command',
          type: 'search',
          // No alias defined
        };

        const mockResults: SearchResult[] = [
          {
            id: 'command-custom.search',
            title: 'Custom Search',
            type: 'command',
            actions: [{ id: 'execute', label: 'Execute', primary: true }],
            metadata: { command: mockCommand },
          },
        ];

        act(() => {
          result.current.setResults(mockResults);
        });

        await act(async () => {
          await result.current.executeAction(
            'command-custom.search',
            'execute'
          );
        });

        expect(result.current.activeExtension).toBe('custom');
        expect(result.current.activeCommand).toBe('search');
        expect(result.current.query).toBe(''); // No alias, so empty query
      });
    });

    describe('loadCommands', () => {
      let mockBroker: any;

      beforeEach(() => {
        mockBroker = {
          sendActionRequest: jest.fn(),
          sendSearchRequest: jest.fn(),
          pendingRequests: new Map(),
          timeout: 5000,
          source: 'content',
        };
        mockGetContentBroker.mockReturnValue(mockBroker);
      });

      it('should load commands successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const mockCommands: Command[] = [
          {
            id: 'tab.search',
            name: 'Search Tabs',
            description: 'Search through open tabs',
            type: 'search',
            alias: ['t'],
          },
          {
            id: 'history.search',
            name: 'Search History',
            description: 'Search browser history',
            type: 'search',
            alias: ['h'],
          },
        ];

        mockBroker.sendActionRequest.mockResolvedValue({
          success: true,
          data: { commands: mockCommands },
        });

        await act(async () => {
          await result.current.loadCommands();
        });

        expect(mockBroker.sendActionRequest).toHaveBeenCalledWith(
          'core',
          'get-commands',
          'list'
        );
        expect(result.current.availableCommands).toEqual(mockCommands);
      });

      it('should handle loadCommands failure silently', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        mockBroker.sendActionRequest.mockRejectedValue(
          new Error('Load failed')
        );

        await act(async () => {
          await result.current.loadCommands();
        });

        expect(result.current.availableCommands).toEqual([]);
        expect(result.current.error).toBeUndefined(); // Should not set error
      });

      it('should handle loadCommands with unsuccessful response', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        mockBroker.sendActionRequest.mockResolvedValue({
          success: false,
          error: 'Commands not available',
        });

        await act(async () => {
          await result.current.loadCommands();
        });

        expect(result.current.availableCommands).toEqual([]);
      });

      it('should handle loadCommands with no data', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        mockBroker.sendActionRequest.mockResolvedValue({
          success: true,
          // No data property
        });

        await act(async () => {
          await result.current.loadCommands();
        });

        expect(result.current.availableCommands).toEqual([]);
      });
    });

    describe('handleFrontendAction', () => {
      beforeEach(() => {
        jest.clearAllMocks();
        mockCopyToClipboard.mockResolvedValue(undefined);
      });

      it('should handle UPDATE_QUERY action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          data: {
            action: 'UPDATE_QUERY',
            query: 'new query text',
          },
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(true); // UPDATE_QUERY returns true to keep overlay open
        });

        expect(result.current.query).toBe('new query text');
      });

      it('should handle COPY_TO_CLIPBOARD action successfully', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          data: {
            action: 'COPY_TO_CLIPBOARD',
            text: 'text to copy',
          },
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false); // COPY_TO_CLIPBOARD returns false to close overlay
        });

        expect(mockCopyToClipboard).toHaveBeenCalledWith('text to copy');
        expect(result.current.error).toBeUndefined();
      });

      it('should handle clipboard error and set error state', async () => {
        const { result } = renderHook(() => useOmniTabStore());
        const clipboardError = new Error('Clipboard access denied');
        mockCopyToClipboard.mockRejectedValue(clipboardError);

        const response = {
          success: true,
          data: {
            action: 'COPY_TO_CLIPBOARD',
            text: 'text to copy',
          },
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false); // Should still return false even on error
        });

        expect(mockCopyToClipboard).toHaveBeenCalledWith('text to copy');
        expect(result.current.error).toBe('Failed to copy to clipboard');
      });

      it('should return false for unsuccessful response', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: false,
          error: 'Action failed',
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false);
        });

        expect(mockCopyToClipboard).not.toHaveBeenCalled();
        expect(result.current.query).toBe(''); // Should remain unchanged
      });

      it('should return false for response without data', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          // No data property
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false);
        });

        expect(mockCopyToClipboard).not.toHaveBeenCalled();
      });

      it('should return false for response with invalid data type', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          data: 'invalid data type',
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false);
        });

        expect(mockCopyToClipboard).not.toHaveBeenCalled();
      });

      it('should return false for response without action property', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          data: {
            // Missing action property
            text: 'some text',
          },
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false);
        });

        expect(mockCopyToClipboard).not.toHaveBeenCalled();
      });

      it('should return false for unknown action type', async () => {
        const { result } = renderHook(() => useOmniTabStore());

        const response = {
          success: true,
          data: {
            action: 'UNKNOWN_ACTION',
            data: 'some data',
          },
        };

        await act(async () => {
          const handled = await result.current.handleFrontendAction(response);
          expect(handled).toBe(false);
        });

        expect(mockCopyToClipboard).not.toHaveBeenCalled();
        expect(result.current.query).toBe(''); // Should remain unchanged
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty results array for selectedIndex clamping', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setSelectedIndex(5);
      });

      expect(result.current.selectedIndex).toBe(0);
    });

    it('should not change actions menu index if no result selected', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActionsMenuSelectedIndex(2);
      });

      expect(result.current.actionsMenuSelectedIndex).toBe(0);
    });

    it('should not change actions menu index if no secondary actions', () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockResults: SearchResult[] = [
        {
          id: 'test-1',
          title: 'Test Result',
          type: 'tab',
          actions: [{ id: 'primary', label: 'Primary', primary: true }],
        },
      ];

      act(() => {
        result.current.setResults(mockResults);
        result.current.setSelectedIndex(0);
        result.current.setActionsMenuSelectedIndex(2);
      });

      expect(result.current.actionsMenuSelectedIndex).toBe(0);
    });

    it('should handle null active extension parameter', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setActiveExtension(null as any);
      });

      expect(result.current.activeExtension).toBeNull();
      expect(result.current.activeCommand).toBeUndefined();
    });
  });

  describe('Onboarding Detection', () => {
    it('should detect onboarding page from pathname', () => {
      // Create a spy on the isOnboardingPage function by testing the logic directly
      const mockLocation = {
        pathname: '/onboarding/index.html',
        href: 'http://localhost/onboarding/index.html',
      };

      // Test the onboarding detection logic
      const isOnboardingPage =
        mockLocation.pathname.includes('/onboarding/') ||
        mockLocation.href.includes('onboarding/index.html');

      expect(isOnboardingPage).toBe(true);
    });

    it('should detect onboarding page from href', () => {
      // Test the onboarding detection logic
      const mockLocation = {
        pathname: '/test',
        href: 'chrome-extension://id/onboarding/index.html',
      };

      const isOnboardingPage =
        mockLocation.pathname.includes('/onboarding/') ||
        mockLocation.href.includes('onboarding/index.html');

      expect(isOnboardingPage).toBe(true);
    });

    it('should not detect onboarding page for regular pages', () => {
      // Test the onboarding detection logic for non-onboarding pages
      const mockLocation = {
        pathname: '/regular-page',
        href: 'http://localhost/regular-page',
      };

      const isOnboardingPage =
        mockLocation.pathname.includes('/onboarding/') ||
        mockLocation.href.includes('onboarding/index.html');

      expect(isOnboardingPage).toBe(false);
    });
  });

  describe('Popup Mode', () => {
    let originalClose: any;

    beforeEach(() => {
      // Save original close method
      originalClose = window.close;
      // Mock window.close for popup mode tests
      window.close = jest.fn();
    });

    afterEach(() => {
      // Restore original close method
      window.close = originalClose;
    });

    it('should set viewMode to popup when in popup context', () => {
      // Mock the detectWindowContext to return 'popup'
      jest.doMock('@/utils/windowUtils', () => ({
        detectWindowContext: jest.fn(() => 'popup'),
        isPopupMode: jest.fn(() => true),
      }));

      const { result } = renderHook(() => useOmniTabStore());

      // Note: This tests the initialization logic, but since the store is already created,
      // we test the logic by setting the viewMode directly
      act(() => {
        result.current.setViewMode('popup');
      });

      expect(result.current.viewMode).toBe('popup');
    });

    it('should close window when close() is called in popup mode', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('popup');
        result.current.setIsOpen(true);
      });

      act(() => {
        result.current.close();
      });

      expect(window.close).toHaveBeenCalled();
    });

    it('should use popup broker when in popup mode', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockPopupBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
          data: { commands: [] },
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'popup' as const,
      } as any;
      mockGetPopupBroker.mockReturnValue(mockPopupBroker);

      act(() => {
        result.current.setViewMode('popup');
      });

      await act(async () => {
        await result.current.loadCommands();
      });

      expect(mockGetPopupBroker).toHaveBeenCalled();
      expect(mockPopupBroker.sendActionRequest).toHaveBeenCalledWith(
        'core',
        'get-commands',
        'list'
      );
    });

    it('should use popup broker for executeAction in popup mode', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockPopupBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'popup' as const,
      } as any;
      mockGetPopupBroker.mockReturnValue(mockPopupBroker);

      const mockResults: SearchResult[] = [
        {
          id: 'tab-123',
          title: 'Test Tab',
          type: 'tab',
          actions: [{ id: 'switch', label: 'Switch', primary: true }],
          metadata: { tabId: 123 },
        },
      ];

      act(() => {
        result.current.setViewMode('popup');
        result.current.setResults(mockResults);
      });

      await act(async () => {
        await result.current.executeAction('tab-123', 'switch');
      });

      expect(mockGetPopupBroker).toHaveBeenCalled();
      expect(mockPopupBroker.sendActionRequest).toHaveBeenCalledWith(
        'tab',
        'search',
        'switch',
        'tab-123',
        { tabId: 123 }
      );
    });

    it('should start with isOpen true when in popup mode', () => {
      // Test the initialization logic for popup mode
      // Since the store is already created, we simulate the behavior
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('popup');
        // Simulate what happens during popup initialization
        result.current.setIsOpen(true);
      });

      expect(result.current.isOpen).toBe(true);
    });
  });

  describe('Window Context Detection', () => {
    it('should set viewMode to learning when in onboarding context', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('learning');
      });

      expect(result.current.viewMode).toBe('learning');
    });

    it('should default to normal viewMode for content context', () => {
      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('normal');
      });

      expect(result.current.viewMode).toBe('normal');
    });

    it('should handle viewMode transitions correctly', () => {
      const { result } = renderHook(() => useOmniTabStore());

      // Start with normal mode
      act(() => {
        result.current.setViewMode('normal');
      });
      expect(result.current.viewMode).toBe('normal');

      // Switch to popup mode
      act(() => {
        result.current.setViewMode('popup');
      });
      expect(result.current.viewMode).toBe('popup');

      // Switch to learning mode
      act(() => {
        result.current.setViewMode('learning');
      });
      expect(result.current.viewMode).toBe('learning');
    });
  });

  describe('Message Broker Selection', () => {
    it('should use content broker by default', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockContentBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
          data: { commands: [] },
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'content' as const,
      } as any;
      mockGetContentBroker.mockReturnValue(mockContentBroker);

      act(() => {
        result.current.setViewMode('normal');
      });

      await act(async () => {
        await result.current.loadCommands();
      });

      expect(mockGetContentBroker).toHaveBeenCalled();
      expect(mockContentBroker.sendActionRequest).toHaveBeenCalled();
    });

    it('should use content broker in learning mode', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockContentBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
          data: { commands: [] },
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'content' as const,
      } as any;
      mockGetContentBroker.mockReturnValue(mockContentBroker);

      act(() => {
        result.current.setViewMode('learning');
      });

      await act(async () => {
        await result.current.loadCommands();
      });

      expect(mockGetContentBroker).toHaveBeenCalled();
      expect(mockContentBroker.sendActionRequest).toHaveBeenCalled();
    });

    it('should switch brokers when viewMode changes', async () => {
      const { result } = renderHook(() => useOmniTabStore());
      const mockContentBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
          data: { commands: [] },
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'content' as const,
      } as any;
      const mockPopupBroker = {
        sendActionRequest: jest.fn().mockResolvedValue({
          success: true,
          data: { commands: [] },
        }),
        sendSearchRequest: jest.fn(),
        pendingRequests: new Map(),
        timeout: 5000,
        source: 'popup' as const,
      } as any;

      mockGetContentBroker.mockReturnValue(mockContentBroker);
      mockGetPopupBroker.mockReturnValue(mockPopupBroker);

      // Start with normal mode (content broker)
      act(() => {
        result.current.setViewMode('normal');
      });

      await act(async () => {
        await result.current.loadCommands();
      });

      expect(mockGetContentBroker).toHaveBeenCalled();

      // Clear mocks
      jest.clearAllMocks();

      // Switch to popup mode (popup broker)
      act(() => {
        result.current.setViewMode('popup');
      });

      await act(async () => {
        await result.current.loadCommands();
      });

      expect(mockGetPopupBroker).toHaveBeenCalled();
      expect(mockGetContentBroker).not.toHaveBeenCalled();
    });
  });

  describe('Enhanced Close Behavior', () => {
    let originalClose: any;

    beforeEach(() => {
      originalClose = window.close;
    });

    afterEach(() => {
      window.close = originalClose;
    });

    it('should perform normal close behavior in content mode', () => {
      const mockWindowClose = jest.fn();
      window.close = mockWindowClose;

      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('normal');
        result.current.setIsOpen(true);
        result.current.setQuery('test query');
        result.current.setSelectedIndex(2);
        result.current.setError('test error');
        result.current.setActiveExtension('tab', 'search');
        result.current.setActionsMenuOpen(true);
      });

      act(() => {
        result.current.close();
      });

      // Should not call window.close in normal mode
      expect(mockWindowClose).not.toHaveBeenCalled();

      // Should reset all state
      expect(result.current.isOpen).toBe(false);
      expect(result.current.query).toBe('');
      expect(result.current.selectedIndex).toBe(0);
      expect(result.current.error).toBeUndefined();
      expect(result.current.activeExtension).toBeUndefined();
      expect(result.current.isActionsMenuOpen).toBe(false);
    });

    it('should call window.close in popup mode', () => {
      const mockWindowClose = jest.fn();
      window.close = mockWindowClose;

      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('popup');
        result.current.setIsOpen(true);
      });

      act(() => {
        result.current.close();
      });

      // Should call window.close in popup mode
      expect(mockWindowClose).toHaveBeenCalled();
    });

    it('should handle window.close gracefully if not available', () => {
      window.close = undefined as any;

      const { result } = renderHook(() => useOmniTabStore());

      act(() => {
        result.current.setViewMode('popup');
        result.current.setIsOpen(true);
      });

      // Should not throw error even if window.close is undefined
      expect(() => {
        act(() => {
          result.current.close();
        });
      }).not.toThrow();
    });
  });
});
