import type { ExtensionResponse } from '../../types/extension'

import { ContentMessageBroker } from '../messageBroker/ContentMessageBroker'

// Mock chrome APIs
const mockChrome = {
  runtime: {
    onMessage: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
    sendMessage: jest.fn(),
    lastError: null as any,
  },
  tabs: {
    sendMessage: jest.fn(),
  },
};

// Replace global chrome object
(global as any).chrome = mockChrome

describe('contentMessageBroker', () => {
  let broker: ContentMessageBroker
  let messageListener: any

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()

    // Capture the message listener
    mockChrome.runtime.onMessage.addListener.mockImplementation((listener) => {
      messageListener = listener
    })

    broker = new ContentMessageBroker({ timeout: 1000, source: 'content' }) // 1 second timeout for tests
  })

  afterEach(() => {
    // Only destroy if it hasn't been destroyed already in the test
    try {
      if (broker && typeof broker.destroy === 'function') {
        broker.destroy()
      }
    }
    catch (_error) {
      // Ignore errors - broker might already be destroyed
    }
    jest.useRealTimers()
  })

  describe('constructor', () => {
    it('should set up message listener and register with background', () => {
      expect(mockChrome.runtime.onMessage.addListener).toHaveBeenCalledWith(
        expect.any(Function),
      )

      // Should register with background for streaming
      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'register-frontend',
          }),
        }),
      )
    })
  })

  describe('streaming search functionality', () => {
    it('should register with background on initialization', () => {
      // Should register for streaming search on construction
      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'register-frontend',
          }),
        }),
      )
    })

    it('should update search query via streaming', () => {
      broker.updateSearchQuery('streaming query')

      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'update-query',
            payload: { query: 'streaming query' },
          }),
        }),
      )
    })

    it('should stop search via streaming', () => {
      broker.stopSearch()

      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'stop-search',
          }),
        }),
      )
    })

    it('should provide search results observable', () => {
      const observable = broker.getSearchResults()
      expect(observable).toBeDefined()
      expect(typeof observable.subscribe).toBe('function')
    })
  })

  describe('sendActionRequest', () => {
    it('should send action message with all parameters', async () => {
      const expectedResponse: ExtensionResponse = { success: true }
      const metadata = { key: 'value' }

      mockChrome.runtime.sendMessage.mockImplementation((message) => {
        setTimeout(() => {
          messageListener({
            type: 'broker-response',
            id: message.id,
            response: expectedResponse,
          })
        }, 10)
        return Promise.resolve()
      })

      const responsePromise = broker.sendActionRequest(
        'test-ext',
        'action',
        'close',
        'result-123',
        metadata,
      )

      jest.advanceTimersByTime(20)

      const response = await responsePromise
      expect(response).toEqual(expectedResponse)
      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith({
        id: expect.any(String),
        timestamp: expect.any(Number),
        source: 'content',
        message: {
          extensionId: 'test-ext',
          commandId: 'action',
          type: 'execute',
          payload: {
            actionId: 'close',
            resultId: 'result-123',
            metadata,
          },
        },
      })
    })

    it('should send action message without optional parameters', async () => {
      const expectedResponse: ExtensionResponse = { success: true }

      mockChrome.runtime.sendMessage.mockImplementation((message) => {
        setTimeout(() => {
          messageListener({
            type: 'broker-response',
            id: message.id,
            response: expectedResponse,
          })
        }, 10)
        return Promise.resolve()
      })

      const responsePromise = broker.sendActionRequest(
        'test-ext',
        'action',
        'execute',
      )

      jest.advanceTimersByTime(20)

      await responsePromise

      const sentMessage = mockChrome.runtime.sendMessage.mock.calls[1][0] // Skip the registration call
      expect(sentMessage.message.payload.actionId).toBe('execute')
      expect(sentMessage.message.payload.resultId).toBeUndefined()
      expect(sentMessage.message.payload.metadata).toBeUndefined()
    })
  })

  describe('handleResponse', () => {
    it('should ignore responses for unknown request IDs', () => {
      // Send a response without a pending request
      messageListener({
        type: 'broker-response',
        id: 'unknown-id',
        response: { success: true },
      })

      // Should not throw any errors
      expect(true).toBe(true)
    })

    it('should handle non-broker-response messages', () => {
      const result = messageListener({ type: 'other-message' })
      expect(result).toBe(false)
    })
  })

  describe('destroy', () => {
    it('should reject all pending requests', async () => {
      mockChrome.runtime.sendMessage.mockResolvedValue(undefined)

      const promise1 = broker.sendActionRequest('ext1', 'cmd1', 'action1')
      const promise2 = broker.sendActionRequest('ext2', 'cmd2', 'action2')

      broker.destroy()

      await expect(promise1).rejects.toThrow('Message broker destroyed')
      await expect(promise2).rejects.toThrow('Message broker destroyed')
    })

    it('should clear all timeouts', async () => {
      mockChrome.runtime.sendMessage.mockResolvedValue(undefined)

      const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout')

      const promise1 = broker.sendActionRequest('ext1', 'cmd1', 'action1')
      const promise2 = broker.sendActionRequest('ext2', 'cmd2', 'action2')

      broker.destroy()

      // These promises should be rejected with "Message broker destroyed"
      await expect(promise1).rejects.toThrow('Message broker destroyed')
      await expect(promise2).rejects.toThrow('Message broker destroyed')

      // Should clear at least 2 timeouts (for the 2 action requests)
      expect(clearTimeoutSpy).toHaveBeenCalledWith(expect.any(Number))
      expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('streaming search', () => {
    it('should handle streaming search results', () => {
      const mockResults = [
        { id: 'result-1', title: 'Test Result', actions: [], type: 'test' },
      ]
      const mockActiveCommand = {
        id: 'tab.search',
        name: 'Search Tabs',
        type: 'search' as const,
      }

      const observable = broker.getSearchResults()
      const subscribeCallback = jest.fn()
      observable.subscribe(subscribeCallback)

      // Simulate receiving streaming results message
      messageListener({
        type: 'search-results',
        query: 'test query',
        results: mockResults,
        activeCommand: mockActiveCommand,
      })

      expect(subscribeCallback).toHaveBeenCalledWith({
        results: mockResults,
        activeCommand: mockActiveCommand,
      })
    })

    it('should update search query via streaming', () => {
      broker.updateSearchQuery('streaming query')

      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'update-query',
            payload: { query: 'streaming query' },
          }),
        }),
      )
    })

    it('should stop search via streaming', () => {
      broker.stopSearch()

      expect(mockChrome.runtime.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.objectContaining({
            extensionId: 'core',
            commandId: 'streaming-search',
            type: 'stop-search',
          }),
        }),
      )
    })

    it('should provide search results observable', () => {
      const observable = broker.getSearchResults()
      expect(observable).toBeDefined()
      expect(typeof observable.subscribe).toBe('function')
    })

    it('should complete search results subject on destroy', () => {
      const observable = broker.getSearchResults()
      const mockComplete = jest.fn()

      observable.subscribe({
        next: jest.fn(),
        complete: mockComplete,
      })

      broker.destroy()

      expect(mockComplete).toHaveBeenCalled()
    })
  })
})
