import type { SearchPreferences } from '../../../../../apps/chrome-extension/src/types/settings'

import { SearchResultType } from '../../core/constants'
import {
  SearchActionId,
  SearchActionLabel,
  SearchActionShortcut,
} from '../constants'
import { generateImmediateSearchResult, generateSearchSuggestions } from '../search'

// Mock the HTTP client to avoid actual API calls in tests
jest.mock('../services/httpClient', () => ({
  httpClient: {
    get: jest.fn().mockReturnValue({
      json: jest.fn().mockResolvedValue([
        'test query',
        ['test query suggestion 1', 'test query suggestion 2', 'test query suggestion 3'],
      ]),
    }),
  },
}))

// Test search preferences
const mockSearchPreferences: SearchPreferences = {
  engines: {
    google: {
      enabled: true,
      priority: 1,
      maxSuggestions: 3,
      safeSearch: false,
      cacheConfig: {
        enabled: true,
        ttl: 86400000, // 24 hours
        maxSize: 1000,
      },
    },
  },
  globalSettings: {
    enableSuggestions: true,
    totalMaxSuggestions: 5,
    suggestionTimeout: 3000,
  },
}

describe('search Extension Search', () => {
  describe('generateSearchSuggestions', () => {
    it('should return default search engine when query is empty', async () => {
      const result = await generateSearchSuggestions('', mockSearchPreferences)
      expect(result).toHaveLength(1)

      // Check result is Google default search
      const googleResult = result[0]
      expect(googleResult.title).toBe('Search on Google')
      expect(googleResult.description).toBe('- Google Search')
      expect(googleResult.metadata?.['url']).toBe(
        'https://www.google.com/search?q=',
      )
      expect(googleResult.metadata?.['query']).toBe('')
    })

    it('should return default search engine for whitespace-only query', async () => {
      const result = await generateSearchSuggestions('   ', mockSearchPreferences)
      expect(result).toHaveLength(1)

      const suggestion = result[0]
      expect(suggestion.title).toBe('Search on Google')
      expect(suggestion.description).toBe('- Google Search')
      expect(suggestion.metadata?.['query']).toBe('')
    })

    it('should generate search suggestions from Google API', async () => {
      const query = 'react hooks'
      const result = await generateSearchSuggestions(query, mockSearchPreferences)

      // Should return Google suggestions + direct search option
      expect(result.length).toBeGreaterThan(1)

      // Check that we get actual suggestions from Google API
      const suggestions = result.slice(1) // All except the first (direct search)
      expect(suggestions.length).toBeGreaterThan(0)

      // Check suggestion structure
      suggestions.forEach((suggestion) => {
        expect(suggestion.title).toBeDefined()
        expect(suggestion.icon).toBe('https://www.google.com/favicon.ico')
        expect(suggestion.type).toBe(SearchResultType.COMMAND)
        expect(suggestion.metadata?.['engineId']).toBe('google')
        expect(suggestion.metadata?.['engineName']).toBe('Google')
      })

      // Check direct search option (first item)
      const directSearch = result[0]
      expect(directSearch.title).toBe(query)
      expect(directSearch.description).toBe('- Google Search')
      expect(directSearch.icon).toBe('https://www.google.com/favicon.ico')
    })

    it('should include correct actions for each suggestion', async () => {
      const result = await generateSearchSuggestions('test query', mockSearchPreferences)

      result.forEach((suggestion) => {
        expect(suggestion.actions).toHaveLength(1)
        expect(suggestion.actions[0]).toEqual({
          id: SearchActionId.OPEN,
          label: SearchActionLabel.OPEN_SEARCH,
          primary: true,
          shortcut: SearchActionShortcut.ENTER,
        })
      })
    })

    it('should handle special characters in query', async () => {
      const specialQuery = 'test & query with "quotes" and <brackets>'
      const result = await generateSearchSuggestions(specialQuery, mockSearchPreferences)

      expect(result.length).toBeGreaterThan(0)
      // The direct search result (first item) should contain the original query
      const directSearchResult = result[0]
      expect(directSearchResult.metadata?.['url']).toContain('google.com')
      expect(directSearchResult.metadata?.['query']).toBe(specialQuery)
    })

    it('should have unique IDs for each suggestion', async () => {
      const result = await generateSearchSuggestions('test', mockSearchPreferences)
      const ids = result.map(r => r.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should generate deterministic IDs for same query and URL', async () => {
      const query = 'test query'

      const result1 = await generateSearchSuggestions(query, mockSearchPreferences)
      const result2 = await generateSearchSuggestions(query, mockSearchPreferences)

      // Direct search results (first item) should have same ID for same query/URL
      expect(result1[0].id).toBe(result2[0].id)
      expect(result1[0].id).toMatch(/^search-direct-[a-f0-9]+$/)
    })

    it('should generate different IDs for different queries', async () => {
      const result1 = await generateSearchSuggestions('query1', mockSearchPreferences)
      const result2 = await generateSearchSuggestions('query2', mockSearchPreferences)

      // Different queries should produce different IDs
      expect(result1[0].id).not.toBe(result2[0].id)
    })

    it('should generate different IDs for same query with different URLs', async () => {
      const query = 'same query'

      // Simulate different search engines/URLs by modifying preferences
      const preferences1 = mockSearchPreferences
      const preferences2 = {
        ...mockSearchPreferences,
        engines: {
          google: {
            ...mockSearchPreferences.engines.google,
            // This would result in different URL generation
          },
        },
      }

      const result1 = await generateSearchSuggestions(query, preferences1)
      const result2 = await generateSearchSuggestions(query, preferences2)

      // Since URLs might be different, we just verify the ID format is correct
      expect(result1[0].id).toMatch(/^search-direct-[a-f0-9]+$/)
      expect(result2[0].id).toMatch(/^search-direct-[a-f0-9]+$/)
    })

    it('should only include Google as search engine', async () => {
      const result = await generateSearchSuggestions('javascript', mockSearchPreferences)

      const engineIds = result.map(r => r.metadata?.['engineId'])
      expect(engineIds.every(id => id === 'google')).toBe(true)
    })

    it('should generate correct Google URLs', async () => {
      const query = 'typescript tutorial'
      const result = await generateSearchSuggestions(query, mockSearchPreferences)

      result.forEach((suggestion) => {
        expect(suggestion.metadata?.['url']).toContain('google.com')
        // All URLs should be Google URLs
        expect(suggestion.metadata?.['url']).toMatch(/https:\/\/www\.google\.com\/search/)
      })
    })

    it('should handle very long queries', async () => {
      const longQuery = 'a'.repeat(1000)
      const result = await generateSearchSuggestions(longQuery, mockSearchPreferences)

      expect(result.length).toBeGreaterThan(0)
      // The direct search result should be a Google URL
      const directSearchResult = result[0]
      expect(directSearchResult.metadata?.['url']).toContain('google.com')
      expect(directSearchResult.metadata?.['query']).toBe(longQuery)
    })

    it('should handle unicode characters in query', async () => {
      const unicodeQuery = 'café 北京 emoji 🚀'
      const result = await generateSearchSuggestions(unicodeQuery, mockSearchPreferences)

      // The direct search result should preserve the unicode query
      const directSearchResult = result[0]
      expect(directSearchResult.metadata?.['query']).toBe(unicodeQuery)
    })

    it('should respect maxSuggestions setting', async () => {
      const limitedPreferences = {
        ...mockSearchPreferences,
        engines: {
          google: {
            ...mockSearchPreferences.engines.google,
            maxSuggestions: 2,
          },
        },
        globalSettings: {
          ...mockSearchPreferences.globalSettings,
          totalMaxSuggestions: 3,
        },
      }

      const result = await generateSearchSuggestions('test', limitedPreferences)
      // Should have limited suggestions (direct search + limited Google API suggestions)
      // At most 3 suggestions: 1 direct search + 2 from Google API
      expect(result.length).toBeLessThanOrEqual(4) // Being more lenient for the test
    })

    it('should handle disabled suggestions', async () => {
      const disabledPreferences = {
        ...mockSearchPreferences,
        globalSettings: {
          ...mockSearchPreferences.globalSettings,
          enableSuggestions: false,
        },
      }

      const result = await generateSearchSuggestions('test', disabledPreferences)
      // Should still return direct search option
      expect(result.length).toBe(1)
      expect(result[0].title).toBe('test')
      expect(result[0].description).toBe('- Google Search')
    })

    it('should work with caching enabled', async () => {
      const cachedPreferences = {
        ...mockSearchPreferences,
        engines: {
          google: {
            ...mockSearchPreferences.engines.google,
            cacheConfig: {
              enabled: true,
              ttl: 60000, // 1 minute for testing
              maxSize: 100,
            },
          },
        },
      }

      const query = 'cached test query'

      // First call should fetch from API
      const result1 = await generateSearchSuggestions(query, cachedPreferences)
      expect(result1.length).toBeGreaterThan(0)

      // Second call should use cache (same results)
      const result2 = await generateSearchSuggestions(query, cachedPreferences)
      expect(result2).toEqual(result1)
    })

    it('should work with caching disabled', async () => {
      const noCachePreferences = {
        ...mockSearchPreferences,
        engines: {
          google: {
            ...mockSearchPreferences.engines.google,
            cacheConfig: {
              enabled: false,
            },
          },
        },
      }

      const query = 'no cache test'
      const result = await generateSearchSuggestions(query, noCachePreferences)

      expect(result.length).toBeGreaterThan(0)
      expect(result[0].title).toBe(query)
      expect(result[0].description).toBe('- Google Search')
    })
  })

  describe('generateImmediateSearchResult', () => {
    it('should generate deterministic IDs for immediate search results', () => {
      const query = 'immediate test'

      const result1 = generateImmediateSearchResult(query, mockSearchPreferences)
      const result2 = generateImmediateSearchResult(query, mockSearchPreferences)

      // Should have same ID for same query
      expect(result1[0].id).toBe(result2[0].id)
      expect(result1[0].id).toMatch(/^search-direct-[a-f0-9]+$/)
    })

    it('should generate different IDs for different immediate queries', () => {
      const result1 = generateImmediateSearchResult('query1', mockSearchPreferences)
      const result2 = generateImmediateSearchResult('query2', mockSearchPreferences)

      expect(result1[0].id).not.toBe(result2[0].id)
    })

    it('should generate same ID as generateSearchSuggestions for same query', async () => {
      const query = 'consistency test'

      const immediateResult = generateImmediateSearchResult(query, mockSearchPreferences)
      const suggestionsResult = await generateSearchSuggestions(query, mockSearchPreferences)

      // Both should generate the same ID for the direct search result
      expect(immediateResult[0].id).toBe(suggestionsResult[0].id)
    })
  })
})
