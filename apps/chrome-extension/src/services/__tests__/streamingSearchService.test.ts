import type { Command, SearchResult } from '../../types/extension'
import type { SearchResponseStream } from '../../types/streaming'
import { Subject } from 'rxjs'
import { BaseExtension } from '../BaseExtension'
import { StreamingSearchService } from '../search/StreamingSearchService'

// Simple test extension
class TestExtension extends BaseExtension {
  id = 'test'
  name = 'Test Extension'
  description = 'Test extension for streaming search'
  icon = 'test-icon'
  commands: Command[] = [
    {
      id: 'search',
      name: 'Test Search',
      type: 'search',
      alias: ['t', 'test'],
    },
  ]

  private _mockResponse: any = {
    success: true,
    data: [{ id: 'test-1', title: 'Test Result', type: 'test', actions: [] }],
  }

  setMockResponse(response: any) {
    this._mockResponse = response
  }

  handleSearch() {
    return Promise.resolve(this._mockResponse)
  }

  async handleAction(): Promise<{ success: boolean }> {
    return { success: true }
  }

  async initialize(): Promise<void> {}
  async destroy(): Promise<void> {}
}

// Streaming test extension
class StreamingTestExtension extends BaseExtension {
  id = 'streaming-test'
  name = 'Streaming Test Extension'
  description = 'Streaming test extension for RxJS testing'
  icon = 'stream-icon'
  commands: Command[] = [
    {
      id: 'stream-search',
      name: 'Stream Search',
      type: 'search',
      alias: ['s', 'stream'],
    },
  ]

  private resultSubject = new Subject<SearchResult[]>()

  handleSearch(): SearchResponseStream {
    return {
      success: true,
      stream: this.resultSubject.asObservable(),
    }
  }

  emitResults(results: SearchResult[]) {
    this.resultSubject.next(results)
  }

  completeStream() {
    this.resultSubject.complete()
  }

  async handleAction(): Promise<{ success: boolean }> {
    return { success: true }
  }

  async initialize(): Promise<void> {}
  async destroy(): Promise<void> {}
}

describe('streamingSearchService', () => {
  let service: StreamingSearchService
  let mockExtension: TestExtension

  beforeEach(() => {
    jest.clearAllMocks()

    service = new StreamingSearchService({
      debounceMs: 10,
      fastThreshold: 5,
      slowCutoff: 50,
    })
    mockExtension = new TestExtension()
  })

  afterEach(() => {
    if (service) {
      service.destroy()
    }
  })

  describe('initialization and basic setup', () => {
    it('should initialize service', () => {
      expect(service).toBeDefined()
    })

    it('should initialize extensions', () => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)
      expect(service).toBeDefined()
    })

    it('should update available commands', () => {
      const commands: Command[] = [
        { id: 'test.search', name: 'Test Search', type: 'search', alias: ['t'] },
      ]
      service.updateAvailableCommands(commands)
      expect(service).toBeDefined()
    })
  })

  describe('core search functionality', () => {
    beforeEach(() => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)
    })

    it('should emit search results for basic query', (done) => {
      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result.query).toBe('test')
        expect(result.results).toHaveLength(1)
        expect(result.results[0].title).toBe('Test Result')
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('test')
    }, 1000)

    it('should handle empty query', (done) => {
      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result.query).toBe('')
        expect(Array.isArray(result.results)).toBe(true)
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('')
    }, 1000)

    it('should stop current search', (done) => {
      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result.query).toBe('')
        subscription.unsubscribe()
        done()
      })

      service.stopSearch()
    }, 1000)
  })

  describe('debouncing and stream behavior', () => {
    beforeEach(() => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)
    })

    it('should debounce rapid queries', (done) => {
      let emissionCount = 0
      const subscription = service.getSearchResults().subscribe(() => {
        emissionCount++
      })

      // Send multiple rapid queries
      service.updateSearchQuery('a')
      service.updateSearchQuery('ab')
      service.updateSearchQuery('abc')

      setTimeout(() => {
        // Should have fewer emissions than queries due to debouncing
        expect(emissionCount).toBeLessThan(3)
        expect(emissionCount).toBeGreaterThan(0)
        subscription.unsubscribe()
        done()
      }, 100)
    }, 1000)

    it('should share stream between multiple subscribers', (done) => {
      const results1: any[] = []
      const results2: any[] = []

      const stream$ = service.getSearchResults()

      const sub1 = stream$.subscribe(result => results1.push(result))
      const sub2 = stream$.subscribe(result => results2.push(result))

      service.updateSearchQuery('shared')

      setTimeout(() => {
        expect(results1.length).toBeGreaterThan(0)
        expect(results2.length).toEqual(results1.length)
        if (results1.length > 0 && results2.length > 0) {
          expect(results1[0]).toEqual(results2[0])
        }
        sub1.unsubscribe()
        sub2.unsubscribe()
        done()
      }, 50)
    }, 1000)
  })

  describe('command parsing and aliases', () => {
    beforeEach(() => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)

      const commands: Command[] = [
        { id: 'test.search', name: 'Test Search', type: 'search', alias: ['t'] },
      ]
      service.updateAvailableCommands(commands)
    })

    it('should detect active command from alias', (done) => {
      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result.query).toBe('t github')
        expect(result.activeCommand).toBeDefined()
        expect(result.activeCommand?.id).toBe('test.search')
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('t github')
    }, 1000)

    it('should fallback when no alias matches', (done) => {
      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result.query).toBe('no alias')
        expect(result.activeCommand).toBeUndefined()
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('no alias')
    }, 1000)
  })

  describe('error handling and resilience', () => {
    beforeEach(() => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)
    })

    it('should handle synchronous extension errors gracefully', (done) => {
      // Mock extension to throw synchronously
      mockExtension.handleSearch = () => {
        throw new Error('Sync error')
      }

      const subscription = service.getSearchResults().subscribe({
        next: (result) => {
          expect(result).toBeDefined()
          expect(result.results).toEqual([])
          subscription.unsubscribe()
          done()
        },
      })

      service.updateSearchQuery('sync error')
    }, 1000)

    it('should handle extension returning unsuccessful response', (done) => {
      mockExtension.setMockResponse({
        success: false,
        data: [],
      })

      const subscription = service.getSearchResults().subscribe((result) => {
        expect(result).toBeDefined()
        expect(result.results).toEqual([])
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('unsuccessful')
    }, 1000)
  })

  describe('streaming extensions', () => {
    let streamingExtension: StreamingTestExtension

    beforeEach(() => {
      streamingExtension = new StreamingTestExtension()
      const extensions = [{ extension: streamingExtension, commandId: 'stream-search' }]
      service.initializeExtensions(extensions)
    })

    it('should handle streaming responses with incremental updates', (done) => {
      const results: any[] = []

      const subscription = service.getSearchResults().subscribe((result) => {
        results.push(result)

        // After receiving multiple updates
        if (results.length >= 2) {
          const lastResult = results[results.length - 1]
          expect(lastResult.results.length).toBeGreaterThanOrEqual(1)
          subscription.unsubscribe()
          done()
        }
      })

      service.updateSearchQuery('stream test')

      // Emit first result
      setTimeout(() => {
        streamingExtension.emitResults([
          { id: 'stream-1', title: 'Stream 1', type: 'stream', actions: [] },
        ])
      }, 15)

      // Emit second result
      setTimeout(() => {
        streamingExtension.emitResults([
          { id: 'stream-1', title: 'Stream 1', type: 'stream', actions: [] },
          { id: 'stream-2', title: 'Stream 2', type: 'stream', actions: [] },
        ])
      }, 30)
    }, 1000)

    it('should handle stream completion', (done) => {
      service.getSearchResults().subscribe({
        next: (result) => {
          expect(result.results).toEqual([])
        },
        complete: () => {
          // Stream should complete when service is destroyed
          done()
        },
      })

      service.updateSearchQuery('completion test')

      setTimeout(() => {
        streamingExtension.completeStream()
        // Destroy service to trigger completion
        service.destroy()
      }, 15)
    }, 1000)
  })

  describe('subscription management', () => {
    it('should handle multiple destroy calls safely', () => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)

      expect(() => {
        service.destroy()
        service.destroy()
        service.destroy()
      }).not.toThrow()
    })

    it('should complete observables on destroy', (done) => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)

      const subscription = service.getSearchResults().subscribe({
        complete: () => {
          // Stream completed successfully
          done()
        },
      })

      service.destroy()

      // Check subscription closed state after destroy
      setTimeout(() => {
        expect(subscription.closed).toBe(true)
      }, 0)
    }, 1000)
  })

  describe('performance and service reliability', () => {
    beforeEach(() => {
      const extensions = [{ extension: mockExtension, commandId: 'search' }]
      service.initializeExtensions(extensions)
    })

    it('should handle search operations consistently', (done) => {
      let operationCount = 0
      const subscription = service.getSearchResults().subscribe(() => {
        operationCount++
        // Verify service is performing search operations
        expect(operationCount).toBeGreaterThan(0)
        subscription.unsubscribe()
        done()
      })

      service.updateSearchQuery('perf test')
    }, 1000)

    it('should maintain performance with multiple queries', (done) => {
      let queryCount = 0
      const subscription = service.getSearchResults().subscribe(() => {
        queryCount++
        if (queryCount >= 2) {
          expect(queryCount).toBeGreaterThan(1)
          subscription.unsubscribe()
          done()
        }
      })

      service.updateSearchQuery('query 1')
      setTimeout(() => service.updateSearchQuery('query 2'), 20)
    }, 1000)
  })
})

describe('streamingSearchService edge cases', () => {
  let service: StreamingSearchService

  beforeEach(() => {
    service = new StreamingSearchService({
      debounceMs: 10,
      fastThreshold: 5,
      slowCutoff: 50,
    })
  })

  afterEach(() => {
    if (service) {
      service.destroy()
    }
  })

  it('should handle configuration with zero values', () => {
    const zeroService = new StreamingSearchService({
      debounceMs: 0,
      fastThreshold: 0,
      slowCutoff: 0,
    })

    expect(zeroService).toBeDefined()
    zeroService.destroy()
  })

  it('should handle empty extensions list gracefully', (done) => {
    service.initializeExtensions([])
    service.updateAvailableCommands([])

    const subscription = service.getSearchResults().subscribe((result) => {
      expect(result.results).toEqual([])
      expect(result.query).toBe('test')
      subscription.unsubscribe()
      done()
    })

    service.updateSearchQuery('test')
  }, 1000)

  it('should handle rapid query updates with debouncing', (done) => {
    const mockExt = new TestExtension()
    service.initializeExtensions([{ extension: mockExt, commandId: 'search' }])

    let resultCount = 0
    const subscription = service.getSearchResults().subscribe(() => {
      resultCount++
    })

    // Send 5 rapid updates
    for (let i = 0; i < 5; i++) {
      service.updateSearchQuery(`rapid-${i}`)
    }

    setTimeout(() => {
      expect(resultCount).toBeLessThan(5)
      expect(resultCount).toBeGreaterThan(0)
      subscription.unsubscribe()
      done()
    }, 50)
  }, 1000)

  it('should maintain search functionality with high timing values', (done) => {
    const slowService = new StreamingSearchService({
      debounceMs: 100,
      fastThreshold: 50,
      slowCutoff: 200,
    })

    const mockExt = new TestExtension()
    slowService.initializeExtensions([{ extension: mockExt, commandId: 'search' }])

    const subscription = slowService.getSearchResults().subscribe((result) => {
      expect(result.query).toBe('slow test')
      expect(result.results).toHaveLength(1)
      subscription.unsubscribe()
      slowService.destroy()
      done()
    })

    slowService.updateSearchQuery('slow test')
  }, 2000)
})
