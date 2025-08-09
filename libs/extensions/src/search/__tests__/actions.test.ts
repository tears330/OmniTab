import { openSearch } from '../actions'
import { SEARCH_MESSAGES } from '../constants'

// Mock chrome APIs
const mockChrome = {
  tabs: {
    create: jest.fn(),
  },
}

global.chrome = mockChrome as any

describe('search Extension Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('openSearch', () => {
    it('should open search URL in a new tab', async () => {
      const searchUrl = 'https://www.google.com/search?q=react'
      mockChrome.tabs.create.mockResolvedValue({})

      const result = await openSearch(searchUrl)

      expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url: searchUrl })
      expect(result).toEqual({
        success: true,
      })
    })

    it('should handle URL with special characters', async () => {
      const searchUrl = 'https://www.google.com/search?q=test%20%26%20query'
      mockChrome.tabs.create.mockResolvedValue({})

      const result = await openSearch(searchUrl)

      expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url: searchUrl })
      expect(result).toEqual({
        success: true,
      })
    })

    it('should handle chrome.tabs.create error', async () => {
      const searchUrl = 'https://www.google.com/search?q=test'
      const error = new Error('Chrome API error')
      mockChrome.tabs.create.mockRejectedValue(error)

      const result = await openSearch(searchUrl)

      expect(result).toEqual({
        success: false,
        error: 'Chrome API error',
      })
    })

    it('should handle non-Error rejection', async () => {
      const searchUrl = 'https://www.google.com/search?q=test'
      mockChrome.tabs.create.mockRejectedValue('Unknown error')

      const result = await openSearch(searchUrl)

      expect(result).toEqual({
        success: false,
        error: SEARCH_MESSAGES.ACTION_FAILED,
      })
    })

    it('should open different search engine URLs', async () => {
      const urls = [
        'https://www.bing.com/search?q=typescript',
        'https://duckduckgo.com/?q=javascript',
        'https://www.youtube.com/results?search_query=tutorial',
      ]

      for (const url of urls) {
        mockChrome.tabs.create.mockResolvedValue({})
        const result = await openSearch(url)

        expect(mockChrome.tabs.create).toHaveBeenCalledWith({ url })
        expect(result.success).toBe(true)
      }
    })
  })
})
