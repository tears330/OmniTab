import {
  getDomain,
  getExtensionIconUrl,
  getFaviconUrl,
  truncateUrl,
} from '../urlUtils'

// Mock chrome runtime
const mockChrome = {
  runtime: {
    getURL: jest.fn(),
  },
}

global.chrome = mockChrome as any

describe('urlUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockChrome.runtime.getURL.mockImplementation(
      (path: string) => `chrome-extension://test-id/${path}`,
    )
  })

  describe('getDomain', () => {
    it('should extract domain from valid URLs', () => {
      expect(getDomain('https://example.com')).toBe('example.com')
      expect(getDomain('http://google.com/search')).toBe('google.com')
      expect(getDomain('https://subdomain.github.com/user/repo')).toBe(
        'subdomain.github.com',
      )
      expect(getDomain('https://localhost:3000/app')).toBe('localhost')
    })

    it('should handle URLs with different protocols', () => {
      expect(getDomain('ftp://files.example.com')).toBe('files.example.com')
      expect(getDomain('file:///path')).toBe('')
      expect(getDomain('chrome-extension://id/page.html')).toBe('id')
    })

    it('should handle URLs with ports', () => {
      expect(getDomain('https://example.com:8080')).toBe('example.com')
      expect(getDomain('http://localhost:3000')).toBe('localhost')
    })

    it('should handle URLs with paths and query parameters', () => {
      expect(getDomain('https://example.com/path/to/page?param=value')).toBe(
        'example.com',
      )
      expect(getDomain('https://api.github.com/repos/user/repo#section')).toBe(
        'api.github.com',
      )
    })

    it('should return empty string for empty input', () => {
      expect(getDomain('')).toBe('')
    })

    it('should return original URL for invalid URLs', () => {
      expect(getDomain('not-a-url')).toBe('not-a-url')
      expect(getDomain('just text')).toBe('just text')
      expect(getDomain('http://')).toBe('http://')
    })

    it('should return empty string for URLs with empty hostnames', () => {
      expect(getDomain('invalid:///')).toBe('')
      expect(getDomain('file:///path')).toBe('')
    })

    it('should handle null and undefined gracefully', () => {
      expect(getDomain(null as any)).toBe('')
      expect(getDomain(undefined as any)).toBe('')
    })

    it('should handle URLs without protocol', () => {
      expect(getDomain('example.com')).toBe('example.com')
      expect(getDomain('//example.com')).toBe('//example.com') // Invalid, returns original
    })
  })

  describe('getFaviconUrl', () => {
    it('should generate favicon URL with default size', () => {
      const result = getFaviconUrl('https://example.com')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('/_favicon/')
      expect(result).toBe(
        'chrome-extension://test-id//_favicon/?pageUrl=https%3A%2F%2Fexample.com&size=32',
      )
    })

    it('should generate favicon URL with custom size', () => {
      const result = getFaviconUrl('https://example.com', 64)

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('/_favicon/')
      expect(result).toBe(
        'chrome-extension://test-id//_favicon/?pageUrl=https%3A%2F%2Fexample.com&size=64',
      )
    })

    it('should handle URLs with special characters', () => {
      const result = getFaviconUrl(
        'https://example.com/path?query=value&other=test',
        16,
      )

      expect(result).toContain(
        'pageUrl=https%3A%2F%2Fexample.com%2Fpath%3Fquery%3Dvalue%26other%3Dtest',
      )
      expect(result).toContain('size=16')
    })

    it('should return fallback icon for empty pageUrl', () => {
      const result = getFaviconUrl('')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('icon16.png')
      expect(result).toBe('chrome-extension://test-id/icon16.png')
    })

    it('should return fallback icon for null/undefined pageUrl', () => {
      const nullResult = getFaviconUrl(null as any)
      const undefinedResult = getFaviconUrl(undefined as any)

      expect(nullResult).toBe('chrome-extension://test-id/icon16.png')
      expect(undefinedResult).toBe('chrome-extension://test-id/icon16.png')
    })

    it('should handle different page URL formats', () => {
      const httpResult = getFaviconUrl('http://example.com')
      const httpsResult = getFaviconUrl('https://example.com')
      const extensionResult = getFaviconUrl('chrome-extension://id/page.html')

      expect(httpResult).toContain('pageUrl=http%3A%2F%2Fexample.com')
      expect(httpsResult).toContain('pageUrl=https%3A%2F%2Fexample.com')
      expect(extensionResult).toContain(
        'pageUrl=chrome-extension%3A%2F%2Fid%2Fpage.html',
      )
    })

    it('should handle size parameter correctly', () => {
      expect(getFaviconUrl('https://example.com', 0)).toContain('size=0')
      expect(getFaviconUrl('https://example.com', 128)).toContain('size=128')
      expect(getFaviconUrl('https://example.com', -1)).toContain('size=-1')
    })
  })

  describe('getExtensionIconUrl', () => {
    it('should generate extension icon URL for basic path', () => {
      const result = getExtensionIconUrl('tab_icon.png')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('tab_icon.png')
      expect(result).toBe('chrome-extension://test-id/tab_icon.png')
    })

    it('should remove public/ prefix from path', () => {
      const result = getExtensionIconUrl('public/tab_icon.png')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('tab_icon.png')
      expect(result).toBe('chrome-extension://test-id/tab_icon.png')
    })

    it('should handle nested paths with public prefix', () => {
      const result = getExtensionIconUrl('public/icons/tab.svg')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('icons/tab.svg')
      expect(result).toBe('chrome-extension://test-id/icons/tab.svg')
    })

    it('should handle paths without public prefix', () => {
      const result = getExtensionIconUrl('icons/bookmark.png')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith(
        'icons/bookmark.png',
      )
      expect(result).toBe('chrome-extension://test-id/icons/bookmark.png')
    })

    it('should return fallback icon for empty iconPath', () => {
      const result = getExtensionIconUrl('')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('icon16.png')
      expect(result).toBe('chrome-extension://test-id/icon16.png')
    })

    it('should return fallback icon for null/undefined iconPath', () => {
      const nullResult = getExtensionIconUrl(null as any)
      const undefinedResult = getExtensionIconUrl(undefined as any)

      expect(nullResult).toBe('chrome-extension://test-id/icon16.png')
      expect(undefinedResult).toBe('chrome-extension://test-id/icon16.png')
    })

    it('should handle different file extensions', () => {
      expect(getExtensionIconUrl('icon.svg')).toBe(
        'chrome-extension://test-id/icon.svg',
      )
      expect(getExtensionIconUrl('icon.jpg')).toBe(
        'chrome-extension://test-id/icon.jpg',
      )
      expect(getExtensionIconUrl('icon.gif')).toBe(
        'chrome-extension://test-id/icon.gif',
      )
    })

    it('should handle complex paths', () => {
      const result = getExtensionIconUrl(
        'public/assets/images/icons/tab-manager.png',
      )

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith(
        'assets/images/icons/tab-manager.png',
      )
      expect(result).toBe(
        'chrome-extension://test-id/assets/images/icons/tab-manager.png',
      )
    })

    it('should handle multiple public prefixes correctly', () => {
      const result = getExtensionIconUrl('public/public/icon.png')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith('public/icon.png')
      expect(result).toBe('chrome-extension://test-id/public/icon.png')
    })

    it('should handle public in middle of path', () => {
      const result = getExtensionIconUrl('assets/public/icon.png')

      expect(mockChrome.runtime.getURL).toHaveBeenCalledWith(
        'assets/public/icon.png',
      )
      expect(result).toBe('chrome-extension://test-id/assets/public/icon.png')
    })
  })

  describe('truncateUrl', () => {
    it('should return URL without protocol for regular URLs if shorter than maxLength', () => {
      expect(truncateUrl('https://example.com', 50)).toBe('example.com')
      expect(truncateUrl('https://short.url/path', 50)).toBe('short.url/path')
    })

    it('should remove protocol for regular URLs and show full URL if it fits', () => {
      const url = 'https://example.com/short/path'
      // Protocol should be removed automatically for regular URLs
      expect(truncateUrl(url, 50)).toBe('example.com/short/path')
      expect(truncateUrl(url, 22)).toBe('example.com/short/path')
    })

    it('should keep protocol for Chrome internal URLs', () => {
      expect(truncateUrl('chrome://settings', 50)).toBe('chrome://settings')
      expect(truncateUrl('chrome-extension://abc123/page.html', 50)).toBe(
        'chrome-extension://abc123/page.html',
      )
      expect(
        truncateUrl('chrome-devtools://devtools/bundled/inspector.html', 60),
      ).toBe('chrome-devtools://devtools/bundled/inspector.html')
      expect(truncateUrl('chrome-search://local-ntp/local-ntp.html', 50)).toBe(
        'chrome-search://local-ntp/local-ntp.html',
      )
    })

    it('should truncate long Chrome internal URLs while keeping protocol', () => {
      const longUrl
        = 'chrome-extension://aeblfdkhhhdcdjpifhhbdiojplfjncoa/app/app.html#/page/settings/advanced/privacy'
      const result = truncateUrl(longUrl, 60)

      expect(result).toContain('chrome-extension://')
      expect(result).toContain('...')
      expect(result.length).toBeLessThanOrEqual(60)
    })

    it('should truncate long regular URLs with ellipsis in the middle', () => {
      const longUrl
        = 'https://www.booking.com/searchresults.html?ss=Hong+Kong%2C+Hong+Kong&efdco=1&label=gen173nr-10CAEoggI46AdIM1gEaGKIAQGYATO4AQfIAQzYAQPoAQH4AQGIAgGoAgG4Au3OmMQGwAIB0gIkMjk2N2I0ZTQtMTI2MC00YThmLWE5ZTctMWU3NDg3N2QyZGJi2AIB4AIB&aid=304142&lang=en-us&sb=1&src_elem=sb&src=index&dest_id=-1353149&dest_type=city&group_adults=2&no_rooms=1&group_children=0'
      const result = truncateUrl(longUrl, 60)

      expect(result).toContain('www.booking.com')
      expect(result).toContain('...')
      expect(result).toContain('group_children=0')
      expect(result.length).toBeLessThanOrEqual(60)
    })

    it('should handle URLs without path', () => {
      // When domain itself is longer than maxLength, it should be truncated
      const result = truncateUrl('https://verylongdomainname.example.com', 20)
      expect(result).toContain('...')
      expect(result.length).toBeLessThanOrEqual(20)
    })

    it('should handle invalid URLs gracefully', () => {
      const invalidUrl
        = 'not-a-valid-url-but-very-long-text-that-needs-truncation'
      const result = truncateUrl(invalidUrl, 20)

      expect(result).toContain('...')
      expect(result.length).toBeLessThanOrEqual(20)
    })

    it('should handle empty URL', () => {
      expect(truncateUrl('', 50)).toBe('')
      expect(truncateUrl(null as any, 50)).toBe(null)
      expect(truncateUrl(undefined as any, 50)).toBe(undefined)
    })

    it('should use default maxLength of 60', () => {
      const longUrl
        = 'https://example.com/very/long/path/with/many/segments/that/exceed/sixty/characters/total'
      const result = truncateUrl(longUrl)

      expect(result.length).toBeLessThanOrEqual(60)
    })

    it('should preserve query parameters and hash at the end', () => {
      const url
        = 'https://example.com/path/to/resource?param1=value1&param2=value2&param3=value3#section'
      const result = truncateUrl(url, 50)

      expect(result).toContain('example.com')
      expect(result).toMatch(/value3|#section/)
    })

    it('should handle localhost URLs', () => {
      const url = 'http://localhost:3000/api/v1/users/123/profile/settings'
      const result = truncateUrl(url, 40)

      expect(result).toContain('localhost:3000')
      expect(result).toContain('...')
    })

    it('should handle file protocol URLs', () => {
      const url
        = 'file:///Users/username/Documents/Projects/example/index.html'
      const result = truncateUrl(url, 30)

      expect(result).not.toContain('file://')
      expect(result).toContain('...')
      expect(result.length).toBeLessThanOrEqual(30)
    })

    it('should handle various protocols correctly', () => {
      // Regular URLs - protocol removed
      expect(truncateUrl('https://example.com/path', 50)).toBe(
        'example.com/path',
      )
      expect(truncateUrl('http://example.com/path', 50)).toBe(
        'example.com/path',
      )
      expect(truncateUrl('file:///Users/test/file.html', 50)).toBe(
        'Users/test/file.html',
      )
      expect(truncateUrl('ftp://ftp.example.com/file', 50)).toBe(
        'ftp.example.com/file',
      )

      // Chrome internal URLs - protocol kept
      expect(truncateUrl('chrome://settings/passwords', 50)).toBe(
        'chrome://settings/passwords',
      )
      expect(truncateUrl('chrome-extension://abc123/page.html', 50)).toBe(
        'chrome-extension://abc123/page.html',
      )
    })
  })
})
