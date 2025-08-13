import { ExtensionRegistry } from '../../../../../apps/chrome-extension/src/services/extensionRegistry'
import {
  getCommands,
  handleSearchCommands,
  openSettings,
  openUrl,
  performSearch,
  reloadExtensions,
  showHelp,
} from '../actions'
import { CORE_MESSAGES } from '../constants'

// Mock chrome APIs
const mockChrome = {
  tabs: {
    create: jest.fn(),
  },
  runtime: {
    getURL: jest.fn(),
    lastError: null,
  },
}

// Mock ExtensionRegistry
jest.mock(
  '../../../../../apps/chrome-extension/src/services/extensionRegistry',
  () => ({
    ExtensionRegistry: {
      getInstance: jest.fn(),
    },
  }),
)

global.chrome = mockChrome as any

describe('core Extension Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockChrome.runtime.lastError = null
    mockChrome.runtime.getURL.mockReturnValue(
      'chrome-extension://id/help.html',
    )
  })

  describe('showHelp', () => {
    it('should create a new tab with help URL', async () => {
      const result = await showHelp()

      expect(mockChrome.tabs.create).toHaveBeenCalledWith({
        url: 'chrome-extension://id/help.html',
      })
      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.HELP_OPENING },
      })
    })

    it('should handle chrome API errors', async () => {
      (mockChrome.runtime as any).lastError = {
        message: 'Tab creation failed',
      }

      const result = await showHelp()

      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.HELP_OPENING },
      })
    })
  })

  describe('reloadExtensions', () => {
    it('should return success message', async () => {
      const result = await reloadExtensions()

      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.EXTENSIONS_RELOADED },
      })
    })
  })

  describe('getCommands', () => {
    it('should return enabled commands from registry', async () => {
      const mockCommands = [
        { id: 'cmd1', name: 'Command 1', description: 'Test command' },
        { id: 'cmd2', name: 'Command 2', description: 'Another command' },
      ]

      const mockRegistry = {
        getEnabledCommands: jest.fn().mockResolvedValue(mockCommands),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(
        mockRegistry,
      )

      const result = await getCommands()

      expect(mockRegistry.getEnabledCommands).toHaveBeenCalled()
      expect(result).toEqual({
        success: true,
        data: { commands: mockCommands },
      })
    })

    it('should handle empty enabled commands list', async () => {
      const mockRegistry = {
        getEnabledCommands: jest.fn().mockResolvedValue([]),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(
        mockRegistry,
      )

      const result = await getCommands()

      expect(mockRegistry.getEnabledCommands).toHaveBeenCalled()
      expect(result).toEqual({
        success: true,
        data: { commands: [] },
      })
    })
  })

  describe('handleSearchCommands', () => {
    it('should return search commands usage message', async () => {
      const result = await handleSearchCommands()

      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.SEARCH_COMMANDS_USAGE },
      })
    })
  })

  describe('openSettings', () => {
    it('should create a new tab with settings URL', async () => {
      mockChrome.runtime.getURL.mockReturnValue(
        'chrome-extension://id/src/options/index.html',
      )

      const result = await openSettings()

      expect(mockChrome.tabs.create).toHaveBeenCalledWith({
        url: 'chrome-extension://id/src/options/index.html',
      })
      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.SETTINGS_OPENING },
      })
    })

    it('should handle chrome API errors gracefully', async () => {
      mockChrome.runtime.getURL.mockReturnValue(
        'chrome-extension://id/src/options/index.html',
      );
      (mockChrome.runtime as any).lastError = {
        message: 'Tab creation failed',
      }

      const result = await openSettings()

      expect(result).toEqual({
        success: true,
        data: { message: CORE_MESSAGES.SETTINGS_OPENING },
      })
    })
  })

  describe('openUrl', () => {
    beforeEach(() => {
      mockChrome.tabs.create.mockClear()
    })

    it('should open URL in new tab', async () => {
      const url = 'https://example.com'
      mockChrome.tabs.create.mockResolvedValue({})

      const result = await openUrl(url)

      expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url })
      expect(result.success).toBe(true)
      expect((result.data as any)?.message).toBe(CORE_MESSAGES.URL_OPENED)
    })

    it('should handle chrome.tabs.create error', async () => {
      const url = 'https://example.com'
      const error = new Error('Chrome API error')
      mockChrome.tabs.create.mockRejectedValue(error)

      const result = await openUrl(url)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Chrome API error')
    })

    it('should handle non-Error rejection', async () => {
      const url = 'https://example.com'
      mockChrome.tabs.create.mockRejectedValue('Unknown error')

      const result = await openUrl(url)

      expect(result.success).toBe(false)
      expect(result.error).toBe(CORE_MESSAGES.ACTION_FAILED)
    })

    it('should work with different URL formats', async () => {
      const urls = [
        'https://google.com',
        'http://localhost:3000',
        'https://example.com/path?query=1',
        'https://subdomain.example.com',
      ]

      mockChrome.tabs.create.mockResolvedValue({})

      for (const url of urls) {
        const result = await openUrl(url)

        expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url })
        expect(result.success).toBe(true)
      }
    })
  })

  describe('performSearch', () => {
    it('should return search results for valid query', async () => {
      const mockSearchResults = [
        { id: 'tab-1', title: 'Test Tab', description: 'test.com', type: 'tab', actions: [] },
        { id: 'history-1', title: 'Test History', description: 'test.com', type: 'history', actions: [] },
      ]

      const mockRegistry = {
        performDirectSearch: jest.fn().mockResolvedValue(mockSearchResults),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(mockRegistry)

      const result = await performSearch('test query')

      expect(mockRegistry.performDirectSearch).toHaveBeenCalledWith('test query')
      expect(result).toEqual({
        success: true,
        data: mockSearchResults,
      })
    })

    it('should return search results for empty query', async () => {
      const mockSearchResults = [
        { id: 'tab-1', title: 'Tab 1', description: 'example.com', type: 'tab', actions: [] },
      ]

      const mockRegistry = {
        performDirectSearch: jest.fn().mockResolvedValue(mockSearchResults),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(mockRegistry)

      const result = await performSearch('')

      expect(mockRegistry.performDirectSearch).toHaveBeenCalledWith('')
      expect(result).toEqual({
        success: true,
        data: mockSearchResults,
      })
    })

    it('should handle undefined query', async () => {
      const mockSearchResults = []

      const mockRegistry = {
        performDirectSearch: jest.fn().mockResolvedValue(mockSearchResults),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(mockRegistry)

      const result = await performSearch()

      expect(mockRegistry.performDirectSearch).toHaveBeenCalledWith('')
      expect(result).toEqual({
        success: true,
        data: mockSearchResults,
      })
    })

    it('should handle registry search errors', async () => {
      const error = new Error('Search failed')

      const mockRegistry = {
        performDirectSearch: jest.fn().mockRejectedValue(error),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(mockRegistry)

      const result = await performSearch('test query')

      expect(mockRegistry.performDirectSearch).toHaveBeenCalledWith('test query')
      expect(result).toEqual({
        success: false,
        error: 'Search failed',
      })
    })

    it('should handle non-Error rejection', async () => {
      const mockRegistry = {
        performDirectSearch: jest.fn().mockRejectedValue('Unknown search error'),
      };

      (ExtensionRegistry.getInstance as jest.Mock).mockReturnValue(mockRegistry)

      const result = await performSearch('test query')

      expect(result).toEqual({
        success: false,
        error: 'Search failed',
      })
    })
  })
})
