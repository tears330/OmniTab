import { SearchResultType } from '../../core/constants'
import {
  SEARCH_ENGINES,
  SearchActionId,
  SearchActionLabel,
  SearchActionShortcut,
} from '../constants'
import { generateSearchSuggestions } from '../search'

describe('search Extension Search', () => {
  describe('generateSearchSuggestions', () => {
    it('should return all search engines when query is empty', () => {
      const result = generateSearchSuggestions('')
      expect(result).toHaveLength(SEARCH_ENGINES.length)

      // Check first result (Google)
      const googleResult = result[0]
      expect(googleResult.title).toBe('Search on Google')
      expect(googleResult.description).toBeUndefined()
      expect(googleResult.metadata?.['url']).toBe(
        'https://www.google.com/search?q=',
      )
      expect(googleResult.metadata?.['query']).toBe('')
    })

    it('should return all search engines for whitespace-only query', () => {
      const result = generateSearchSuggestions('   ')
      expect(result).toHaveLength(SEARCH_ENGINES.length)

      result.forEach((suggestion, index) => {
        const engine = SEARCH_ENGINES[index]
        expect(suggestion.title).toBe(`Search on ${engine.name}`)
        expect(suggestion.description).toBeUndefined()
        expect(suggestion.metadata?.['query']).toBe('')
      })
    })

    it('should generate search suggestions for all search engines', () => {
      const query = 'react hooks'
      const result = generateSearchSuggestions(query)

      expect(result).toHaveLength(SEARCH_ENGINES.length)

      // Check first suggestion (Google)
      const googleSuggestion = result[0]
      expect(googleSuggestion.title).toBe('react hooks - Google Search')
      expect(googleSuggestion.description).toBeUndefined()
      expect(googleSuggestion.metadata?.['url']).toBe(
        `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      )
      expect(googleSuggestion.icon).toBe('https://www.google.com/favicon.ico')
      expect(googleSuggestion.type).toBe(SearchResultType.COMMAND)
      expect(googleSuggestion.metadata).toEqual({
        engineId: 'google',
        engineName: 'Google',
        query,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      })
    })

    it('should include correct actions for each suggestion', () => {
      const result = generateSearchSuggestions('test query')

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

    it('should handle special characters in query', () => {
      const specialQuery = 'test & query with "quotes" and <brackets>'
      const result = generateSearchSuggestions(specialQuery)

      const encodedQuery = encodeURIComponent(specialQuery)
      result.forEach((suggestion) => {
        expect(suggestion.metadata?.['url']).toContain(encodedQuery)
        expect(suggestion.metadata?.['query']).toBe(specialQuery)
      })
    })

    it('should have unique IDs for each suggestion', () => {
      const result = generateSearchSuggestions('test')
      const ids = result.map(r => r.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should include all expected search engines', () => {
      const result = generateSearchSuggestions('javascript')

      const engineIds = result.map(r => r.metadata?.['engineId'])
      expect(engineIds).toContain('google')
      expect(engineIds).toContain('bing')
      expect(engineIds).toContain('duckduckgo')
      expect(engineIds).toContain('youtube')
      expect(engineIds).toContain('github')
      expect(engineIds).toContain('stackoverflow')
      expect(engineIds).toContain('wikipedia')
      expect(engineIds).toContain('amazon')
    })

    it('should generate correct URLs for each search engine', () => {
      const query = 'typescript tutorial'
      const result = generateSearchSuggestions(query)

      const expectedUrls = {
        google: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        bing: `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
        duckduckgo: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        github: `https://github.com/search?q=${encodeURIComponent(query)}`,
        stackoverflow: `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`,
        wikipedia: `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(query)}`,
        amazon: `https://www.amazon.com/s?k=${encodeURIComponent(query)}`,
      }

      result.forEach((suggestion) => {
        const engineId = suggestion.metadata?.[
          'engineId'
        ] as keyof typeof expectedUrls
        expect(suggestion.metadata?.['url']).toBe(expectedUrls[engineId])
      })
    })

    it('should handle very long queries', () => {
      const longQuery = 'a'.repeat(1000)
      const result = generateSearchSuggestions(longQuery)

      expect(result).toHaveLength(SEARCH_ENGINES.length)
      result.forEach((suggestion) => {
        expect(suggestion.metadata?.['url']).toContain(
          encodeURIComponent(longQuery),
        )
      })
    })

    it('should handle unicode characters in query', () => {
      const unicodeQuery = 'café 北京 emoji 🚀'
      const result = generateSearchSuggestions(unicodeQuery)

      result.forEach((suggestion) => {
        expect(suggestion.title).toContain(unicodeQuery)
        expect(suggestion.description).toBeUndefined()
        expect(suggestion.metadata?.['query']).toBe(unicodeQuery)
      })
    })
  })
})
