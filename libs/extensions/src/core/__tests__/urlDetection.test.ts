import { normalizeUrl } from '../../../../../apps/chrome-extension/src/utils/urlUtils'
import { createUrlSearchResult } from '../search'

// Mock chrome APIs
const mockChrome = {
  runtime: {
    getURL: jest.fn((path: string) => `chrome-extension://test/${path}`),
  },
}

// Mock the urlUtils functions
jest.mock('../../../../../apps/chrome-extension/src/utils/urlUtils', () => ({
  isUrlLike: jest.fn(),
  normalizeUrl: jest.fn(),
  getFaviconUrl: jest.fn(() => 'https://example.com/favicon.ico'),
}))

global.chrome = mockChrome as any

describe('uRL Detection Feature', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createUrlSearchResult', () => {
    it('should create a valid URL search result', () => {
      const url = 'https://example.com';
      (normalizeUrl as jest.Mock).mockReturnValue(url)

      const result = createUrlSearchResult(url)

      expect(result.title).toBe('Open in New Tab')
      expect(result.description).toBe(url)
      expect(result.type).toBe('command')
      expect(result.metadata).toEqual({
        commandId: 'open-url',
        url,
      })
      expect(result.actions).toHaveLength(1)
      expect(result.actions[0].primary).toBe(true)
    })

    it('should normalize the URL', () => {
      const inputUrl = 'example.com'
      const normalizedUrl = 'https://example.com';
      (normalizeUrl as jest.Mock).mockReturnValue(normalizedUrl)

      const result = createUrlSearchResult(inputUrl)

      expect(normalizeUrl).toHaveBeenCalledWith(inputUrl)
      expect(result.description).toBe(normalizedUrl)
      expect(result.metadata?.['url']).toBe(normalizedUrl)
    })

    it('should have unique ID for each result', async () => {
      const url = 'https://example.com';
      (normalizeUrl as jest.Mock).mockReturnValue(url)

      const result1 = createUrlSearchResult(url)
      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 1))
      const result2 = createUrlSearchResult(url)

      expect(result1.id).not.toBe(result2.id)
      expect(result1.id).toMatch(/^url-\d+$/)
      expect(result2.id).toMatch(/^url-\d+$/)
    })
  })

  describe('uRL Detection Integration', () => {
    beforeEach(() => {
      // Reset mocks to their default implementations for integration tests
      jest.unmock('../../../../../apps/chrome-extension/src/utils/urlUtils')
    })

    it('should detect common URLs', () => {
      const urls = [
        'https://example.com',
        'http://example.com',
        'www.example.com',
        'example.com',
        'google.com',
        'localhost:3000',
        '192.168.1.1',
      ]

      // Import the actual functions for testing
      const { isUrlLike: actualIsUrlLike } = jest.requireActual(
        '../../../../../apps/chrome-extension/src/utils/urlUtils',
      )

      urls.forEach((url) => {
        expect(actualIsUrlLike(url)).toBe(true)
      })
    })

    it('should not detect non-URLs', () => {
      const nonUrls = [
        'search query',
        'hello world',
        'just text',
        'test',
        '123',
        '',
        '   ',
      ]

      // Import the actual functions for testing
      const { isUrlLike: actualIsUrlLike } = jest.requireActual(
        '../../../../../apps/chrome-extension/src/utils/urlUtils',
      )

      nonUrls.forEach((text) => {
        expect(actualIsUrlLike(text)).toBe(false)
      })
    })

    it('should normalize URLs correctly', () => {
      // Import the actual functions for testing
      const { normalizeUrl: actualNormalizeUrl } = jest.requireActual(
        '../../../../../apps/chrome-extension/src/utils/urlUtils',
      )

      const testCases = [
        ['example.com', 'https://example.com'],
        ['www.example.com', 'https://www.example.com'],
        ['https://example.com', 'https://example.com'],
        ['http://example.com', 'http://example.com'],
        ['localhost:3000', 'https://localhost:3000'],
      ]

      testCases.forEach(([input, expected]) => {
        expect(actualNormalizeUrl(input)).toBe(expected)
      })
    })
  })
})
