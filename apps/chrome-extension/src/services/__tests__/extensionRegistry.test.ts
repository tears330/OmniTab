import type {
  ActionPayload,
  Command,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
} from '../../types/extension'

import { BaseExtension, ExtensionRegistry } from '../extensionRegistry'
import { getBackgroundBroker } from '../messageBroker'
import { settingsService } from '../settingsService'

// Mock the extensions to avoid circular dependency
jest.mock('@omnitab/extensions', () => ({
  BookmarkResultType: {
    BOOKMARK: 'bookmark',
  },
  commandToSearchResult: jest.fn(),
  HistoryResultType: {
    HISTORY: 'history',
  },
  SearchResultType: {
    SEARCH: 'search',
  },
  TabResultType: {
    TAB: 'tab',
  },
  TopSitesResultType: {
    TOP_SITES: 'topSites',
  },
}))

// Mock the message broker
jest.mock('../messageBroker', () => ({
  getBackgroundBroker: jest.fn(() => ({
    registerExtension: jest.fn(),
    unregisterExtension: jest.fn(),
  })),
}))

// Mock the settings service
jest.mock('../settingsService', () => ({
  settingsService: {
    isCommandEnabled: jest.fn(() => Promise.resolve(true)),
    refreshCache: jest.fn(() => Promise.resolve()),
  },
}))

// Mock StreamingSearchService
jest.mock('../search/StreamingSearchService', () => ({
  StreamingSearchService: jest.fn().mockImplementation(() => ({
    initializeExtensions: jest.fn(),
    updateAvailableCommands: jest.fn(),
    getSearchResults: jest.fn(() => ({ subscribe: jest.fn() })),
    updateSearchQuery: jest.fn(),
    stopSearch: jest.fn(),
    destroy: jest.fn(),
  })),
}))

// Mock SearchResultProcessor
jest.mock('../search/SearchResultProcessor', () => ({
  SearchResultProcessor: {
    processAndSort: jest.fn(results => results),
  },
}))

// Create a concrete test extension
class TestExtension extends BaseExtension {
  id = 'test'

  name = 'Test Extension'

  description = 'A test extension'

  icon = 'test-icon.png'

  commands: Command[] = [
    {
      id: 'search',
      name: 'Test Search',
      type: 'search',
      alias: ['t', 'test'],
    },
    {
      id: 'action',
      name: 'Test Action',
      type: 'action',
    },
  ]

  handleSearch = jest.fn(
    async (): Promise<SearchResponse> => ({
      success: true,
      data: [],
    }),
  )

  handleAction = jest.fn(
    async (): Promise<ExtensionResponse> => ({
      success: true,
    }),
  )

  initialize = jest.fn()

  destroy = jest.fn()
}

describe('extensionRegistry', () => {
  let mockBroker: any
  let registry: ExtensionRegistry

  beforeEach(() => {
    // Reset singleton instance
    (ExtensionRegistry as any).instance = undefined

    // Mock broker methods
    mockBroker = {
      registerExtension: jest.fn(),
      unregisterExtension: jest.fn(),
    };
    (getBackgroundBroker as jest.Mock).mockReturnValue(mockBroker)

    registry = ExtensionRegistry.getInstance()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getInstance', () => {
    it('should return the same instance', () => {
      const instance1 = ExtensionRegistry.getInstance()
      const instance2 = ExtensionRegistry.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe('registerExtension', () => {
    it('should register an extension successfully', async () => {
      const extension = new TestExtension()

      await registry.registerExtension(extension)

      expect(extension.initialize).toHaveBeenCalled()
      expect(mockBroker.registerExtension).toHaveBeenCalledWith('test', {
        handleSearch: expect.any(Function),
        handleAction: expect.any(Function),
      })
      expect(registry.getExtension('test')).toBe(extension)
    })

    it('should throw error when registering duplicate extension', async () => {
      const extension1 = new TestExtension()
      const extension2 = new TestExtension()

      await registry.registerExtension(extension1)

      await expect(registry.registerExtension(extension2)).rejects.toThrow(
        'Extension test is already registered',
      )
    })

    it('should register extension handlers with broker', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      // Get the registered handlers
      const registerCall = mockBroker.registerExtension.mock.calls[0]
      const handlers = registerCall[1]

      // Test search handler
      const searchPayload: SearchPayload = { query: 'test' }
      await handlers.handleSearch('search', searchPayload)
      expect(extension.handleSearch).toHaveBeenCalledWith(
        'search',
        searchPayload,
      )

      // Test action handler
      const actionPayload: ActionPayload = {
        actionId: 'action',
        resultId: 'result-1',
      }
      await handlers.handleAction('action', actionPayload)
      expect(extension.handleAction).toHaveBeenCalledWith(
        'action',
        actionPayload,
      )
    })
  })

  describe('unregisterExtension', () => {
    it('should unregister an extension successfully', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      await registry.unregisterExtension('test')

      expect(extension.destroy).toHaveBeenCalled()
      expect(mockBroker.unregisterExtension).toHaveBeenCalledWith('test')
      expect(registry.getExtension('test')).toBeUndefined()
    })

    it('should do nothing when unregistering non-existent extension', async () => {
      await registry.unregisterExtension('non-existent')

      expect(mockBroker.unregisterExtension).not.toHaveBeenCalled()
    })
  })

  describe('getExtension', () => {
    it('should return registered extension', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      expect(registry.getExtension('test')).toBe(extension)
    })

    it('should return undefined for non-existent extension', () => {
      expect(registry.getExtension('non-existent')).toBeUndefined()
    })
  })

  describe('getAllExtensions', () => {
    it('should return all registered extensions', async () => {
      const extension1 = new TestExtension()
      const extension2 = new TestExtension()
      extension2.id = 'test2'

      await registry.registerExtension(extension1)
      await registry.registerExtension(extension2)

      const extensions = registry.getAllExtensions()
      expect(extensions).toHaveLength(2)
      expect(extensions).toContain(extension1)
      expect(extensions).toContain(extension2)
    })

    it('should return empty array when no extensions registered', () => {
      expect(registry.getAllExtensions()).toEqual([])
    })
  })

  describe('getAllCommands', () => {
    it('should return commands from all extensions', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      const commands = registry.getAllCommands()

      expect(commands).toHaveLength(2)
      expect(commands[0]).toEqual({
        id: 'test.search',
        name: 'Test Search',
        type: 'search',
        alias: ['t', 'test'],
        icon: 'test-icon.png',
      })
      expect(commands[1]).toEqual({
        id: 'test.action',
        name: 'Test Action',
        type: 'action',
        icon: 'test-icon.png',
      })
    })

    it('should use command icon over extension icon when available', async () => {
      const extension = new TestExtension()
      // Add icon to command
      extension.commands[0] = {
        ...extension.commands[0],
        icon: 'command-icon.png',
      }
      await registry.registerExtension(extension)

      const commands = registry.getAllCommands()

      expect(commands[0].icon).toBe('command-icon.png')
      expect(commands[1].icon).toBe('test-icon.png')
    })

    it('should return empty array when no extensions registered', () => {
      expect(registry.getAllCommands()).toEqual([])
    })
  })

  describe('getEnabledCommands', () => {
    beforeEach(() => {
      jest.clearAllMocks()
    })

    it('should return only enabled commands', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension);

      // Mock settings service to return different values for different commands
      (settingsService.isCommandEnabled as jest.Mock)
        .mockResolvedValueOnce(true) // test.search enabled
        .mockResolvedValueOnce(false) // test.action disabled

      const commands = await registry.getEnabledCommands()

      expect(commands).toHaveLength(1)
      expect(commands[0].id).toBe('test.search')
      expect(settingsService.isCommandEnabled).toHaveBeenCalledWith(
        'test.search',
      )
      expect(settingsService.isCommandEnabled).toHaveBeenCalledWith(
        'test.action',
      )
    })

    it('should return all commands when all are enabled', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension);

      // Mock all commands as enabled
      (settingsService.isCommandEnabled as jest.Mock).mockResolvedValue(true)

      const commands = await registry.getEnabledCommands()

      expect(commands).toHaveLength(2)
      expect(commands[0].id).toBe('test.search')
      expect(commands[1].id).toBe('test.action')
    })

    it('should return empty array when all commands are disabled', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension);

      // Mock all commands as disabled
      (settingsService.isCommandEnabled as jest.Mock).mockResolvedValue(false)

      const commands = await registry.getEnabledCommands()

      expect(commands).toHaveLength(0)
    })

    it('should return empty array when no extensions registered', async () => {
      const commands = await registry.getEnabledCommands()
      expect(commands).toEqual([])
    })
  })

  describe('refreshEnabledCommands', () => {
    it('should refresh settings cache and update streaming service', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      // Mock all commands as enabled
      const mockSettingsService = settingsService as any
      mockSettingsService.isCommandEnabled.mockResolvedValue(true)

      await registry.refreshEnabledCommands()

      expect(mockSettingsService.refreshCache).toHaveBeenCalled()
      // StreamingService should have been updated with new commands
      const streamingService = (registry as any).streamingService
      expect(streamingService.updateAvailableCommands).toHaveBeenCalled()
    })

    it('should handle refresh when no extensions are registered', async () => {
      const mockSettingsService = settingsService as any

      await registry.refreshEnabledCommands()

      expect(mockSettingsService.refreshCache).toHaveBeenCalled()
      const streamingService = (registry as any).streamingService
      expect(streamingService.updateAvailableCommands).toHaveBeenCalledWith([])
    })
  })

  describe('streaming search', () => {
    it('should initialize streaming search with extensions and commands', async () => {
      const extension = new TestExtension()
      await registry.registerExtension(extension)

      // Mock all commands as enabled
      const mockSettingsService = settingsService as any
      mockSettingsService.isCommandEnabled.mockResolvedValue(true)

      await registry.initializeStreamingSearch()

      const streamingService = (registry as any).streamingService
      expect(streamingService.initializeExtensions).toHaveBeenCalledWith([
        { extension, commandId: 'search' },
      ])
      expect(streamingService.updateAvailableCommands).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ id: 'test.search' }),
          expect.objectContaining({ id: 'test.action' }),
        ]),
      )
    })

    it('should provide search results observable', () => {
      const observable = registry.getSearchResults()

      expect(observable).toBeDefined()
      expect(typeof observable.subscribe).toBe('function')
    })

    it('should update search query via streaming service', () => {
      registry.updateSearchQuery('test query')

      const streamingService = (registry as any).streamingService
      expect(streamingService.updateSearchQuery).toHaveBeenCalledWith('test query')
    })

    it('should stop search via streaming service', () => {
      registry.stopSearch()

      const streamingService = (registry as any).streamingService
      expect(streamingService.stopSearch).toHaveBeenCalled()
    })
  })

  describe('destroy', () => {
    it('should clean up streaming service and unregister all extensions', async () => {
      const extension1 = new TestExtension()
      const extension2 = new TestExtension()
      extension2.id = 'test2'

      await registry.registerExtension(extension1)
      await registry.registerExtension(extension2)

      await registry.destroy()

      // Should clean up streaming service first
      const streamingService = (registry as any).streamingService
      expect(streamingService.destroy).toHaveBeenCalled()

      // Then clean up extensions
      expect(extension1.destroy).toHaveBeenCalled()
      expect(extension2.destroy).toHaveBeenCalled()
      expect(mockBroker.unregisterExtension).toHaveBeenCalledWith('test')
      expect(mockBroker.unregisterExtension).toHaveBeenCalledWith('test2')
      expect(registry.getAllExtensions()).toEqual([])
    })

    it('should handle empty registry', async () => {
      await registry.destroy()

      // Should still clean up streaming service
      const streamingService = (registry as any).streamingService
      expect(streamingService.destroy).toHaveBeenCalled()

      expect(mockBroker.unregisterExtension).not.toHaveBeenCalled()
    })
  })
})
