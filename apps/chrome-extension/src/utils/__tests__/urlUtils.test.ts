import {
  getDomain,
  getExtensionIconUrl,
  getFaviconUrl,
  isUrlLike,
  normalizeUrl,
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

  describe('isUrlLike', () => {
    it('should detect Chrome internal URLs', () => {
      expect(isUrlLike('chrome://settings')).toBe(true)
      expect(isUrlLike('chrome://extensions')).toBe(true)
      expect(isUrlLike('chrome-extension://abcdefg/page.html')).toBe(true)
      expect(isUrlLike('chrome-devtools://devtools/inspector.html')).toBe(true)
      expect(isUrlLike('chrome-search://local-ntp/local-ntp.html')).toBe(true)
      expect(isUrlLike('about:blank')).toBe(true)
      expect(isUrlLike('about:config')).toBe(true)
      expect(isUrlLike('file:///Users/test/file.html')).toBe(true)
    })

    it('should detect other browser internal URLs', () => {
      expect(isUrlLike('edge://settings')).toBe(true)
      expect(isUrlLike('brave://rewards')).toBe(true)
      expect(isUrlLike('opera://settings')).toBe(true)
      expect(isUrlLike('vivaldi://settings')).toBe(true)
    })

    it('should detect URLs with standard protocols', () => {
      expect(isUrlLike('http://example.com')).toBe(true)
      expect(isUrlLike('https://example.com')).toBe(true)
      expect(isUrlLike('ftp://ftp.example.com')).toBe(true)
      expect(isUrlLike('ws://websocket.example.com')).toBe(true)
      expect(isUrlLike('wss://secure.websocket.example.com')).toBe(true)
    })

    it('should detect URLs starting with www', () => {
      expect(isUrlLike('www.example.com')).toBe(true)
      expect(isUrlLike('www.google.com/search')).toBe(true)
      expect(isUrlLike('www.github.com/user/repo')).toBe(true)
    })

    it('should detect domains with common TLDs', () => {
      expect(isUrlLike('example.com')).toBe(true)
      expect(isUrlLike('github.io')).toBe(true)
      expect(isUrlLike('university.edu')).toBe(true)
      expect(isUrlLike('government.gov')).toBe(true)
      expect(isUrlLike('nonprofit.org')).toBe(true)
      expect(isUrlLike('startup.tech')).toBe(true)
      expect(isUrlLike('company.co.uk')).toBe(true)
    })

    it('should detect URLs with paths but no protocol', () => {
      expect(isUrlLike('example.com/path')).toBe(true)
      expect(isUrlLike('github.com/user/repo')).toBe(true)
      expect(isUrlLike('docs.google.com/document/d/123')).toBe(true)
      expect(isUrlLike('stackoverflow.com/questions/123')).toBe(true)
    })

    it('should detect URLs with query parameters but no protocol', () => {
      expect(isUrlLike('example.com?query=value')).toBe(true)
      expect(isUrlLike('google.com?q=search+term')).toBe(true)
      expect(isUrlLike('youtube.com?v=videoId')).toBe(true)
      expect(isUrlLike('amazon.com?s=books&ref=nav')).toBe(true)
    })

    it('should detect URLs with hash fragments but no protocol', () => {
      expect(isUrlLike('example.com#section')).toBe(true)
      expect(isUrlLike('docs.com#introduction')).toBe(true)
      expect(isUrlLike('github.com#readme')).toBe(true)
    })

    it('should detect URLs with complex paths, queries, and hashes', () => {
      expect(isUrlLike('example.com/path/to/page?query=value#section')).toBe(true)
      expect(isUrlLike('api.service.com/v1/users?limit=10&offset=0')).toBe(true)
      expect(isUrlLike('docs.site.com/guide/intro.html#getting-started')).toBe(true)
    })

    it('should detect localhost URLs', () => {
      expect(isUrlLike('localhost')).toBe(true)
      expect(isUrlLike('localhost:3000')).toBe(true)
      expect(isUrlLike('localhost:8080/api')).toBe(true)
      expect(isUrlLike('localhost:5000?debug=true')).toBe(true)
      expect(isUrlLike('localhost:3000#/dashboard')).toBe(true)
    })

    it('should detect IP addresses', () => {
      expect(isUrlLike('192.168.1.1')).toBe(true)
      expect(isUrlLike('10.0.0.1')).toBe(true)
      expect(isUrlLike('127.0.0.1:8080')).toBe(true)
      expect(isUrlLike('192.168.1.1/admin')).toBe(true)
      expect(isUrlLike('10.0.0.1:3000/api')).toBe(true)
      expect(isUrlLike('127.0.0.1?debug=true')).toBe(true)
    })

    it('should detect subdomains', () => {
      expect(isUrlLike('api.example.com')).toBe(true)
      expect(isUrlLike('blog.site.org')).toBe(true)
      expect(isUrlLike('mail.google.com')).toBe(true)
      expect(isUrlLike('subdomain.example.co.uk')).toBe(true)
      expect(isUrlLike('api.v2.service.com/endpoint')).toBe(true)
    })

    it('should not detect non-URLs', () => {
      expect(isUrlLike('hello world')).toBe(false)
      expect(isUrlLike('not a url')).toBe(false)
      expect(isUrlLike('example')).toBe(false)
      expect(isUrlLike('test')).toBe(false)
      expect(isUrlLike('123')).toBe(false)
      expect(isUrlLike('hello.world')).toBe(true) // 'world' is a valid TLD in our list
      expect(isUrlLike('test.123')).toBe(false) // Not a valid TLD (all numeric)
    })

    it('should handle empty and invalid inputs', () => {
      expect(isUrlLike('')).toBe(false)
      expect(isUrlLike('   ')).toBe(false)
      expect(isUrlLike(null as any)).toBe(false)
      expect(isUrlLike(undefined as any)).toBe(false)
    })

    it('should handle edge cases', () => {
      expect(isUrlLike('http://')).toBe(true) // Protocol only
      expect(isUrlLike('https://')).toBe(true) // Protocol only
      expect(isUrlLike('example.com.')).toBe(false) // Trailing dot
      expect(isUrlLike('.com')).toBe(false) // Just TLD
      expect(isUrlLike('com')).toBe(false) // Just TLD
      expect(isUrlLike('example.c')).toBe(false) // Invalid TLD (single letter)
    })

    it('should trim input before checking', () => {
      expect(isUrlLike('  https://example.com  ')).toBe(true)
      expect(isUrlLike('  www.example.com  ')).toBe(true)
      expect(isUrlLike('  example.com  ')).toBe(true)
      expect(isUrlLike('  chrome://settings  ')).toBe(true)
    })

    it('should be case-insensitive', () => {
      expect(isUrlLike('HTTPS://EXAMPLE.COM')).toBe(true)
      expect(isUrlLike('WWW.EXAMPLE.COM')).toBe(true)
      expect(isUrlLike('EXAMPLE.COM')).toBe(true)
      expect(isUrlLike('CHROME://SETTINGS')).toBe(true)
      expect(isUrlLike('Example.Com/Path')).toBe(true)
    })
  })

  describe('normalizeUrl', () => {
    it('should add https:// to URLs without protocol', () => {
      expect(normalizeUrl('example.com')).toBe('https://example.com')
      expect(normalizeUrl('www.example.com')).toBe('https://www.example.com')
      expect(normalizeUrl('subdomain.example.com')).toBe('https://subdomain.example.com')
    })

    it('should preserve existing http:// protocol', () => {
      expect(normalizeUrl('http://example.com')).toBe('http://example.com')
      expect(normalizeUrl('http://www.example.com')).toBe('http://www.example.com')
    })

    it('should preserve existing https:// protocol', () => {
      expect(normalizeUrl('https://example.com')).toBe('https://example.com')
      expect(normalizeUrl('https://www.example.com')).toBe('https://www.example.com')
    })

    it('should trim whitespace', () => {
      expect(normalizeUrl('  example.com  ')).toBe('https://example.com')
      expect(normalizeUrl('  https://example.com  ')).toBe('https://example.com')
      expect(normalizeUrl('\texample.com\n')).toBe('https://example.com')
    })

    it('should handle URLs with paths and queries', () => {
      expect(normalizeUrl('example.com/path')).toBe('https://example.com/path')
      expect(normalizeUrl('example.com?query=value')).toBe('https://example.com?query=value')
      expect(normalizeUrl('example.com#section')).toBe('https://example.com#section')
      expect(normalizeUrl('example.com/path?query=value#section')).toBe('https://example.com/path?query=value#section')
    })

    it('should be case-insensitive for protocol detection', () => {
      expect(normalizeUrl('HTTP://example.com')).toBe('HTTP://example.com')
      expect(normalizeUrl('HTTPS://example.com')).toBe('HTTPS://example.com')
      expect(normalizeUrl('HtTpS://example.com')).toBe('HtTpS://example.com')
    })

    it('should handle localhost URLs', () => {
      expect(normalizeUrl('localhost')).toBe('https://localhost')
      expect(normalizeUrl('localhost:3000')).toBe('https://localhost:3000')
      expect(normalizeUrl('localhost:3000/api')).toBe('https://localhost:3000/api')
    })

    it('should handle IP addresses', () => {
      expect(normalizeUrl('192.168.1.1')).toBe('https://192.168.1.1')
      expect(normalizeUrl('127.0.0.1:8080')).toBe('https://127.0.0.1:8080')
      expect(normalizeUrl('10.0.0.1/admin')).toBe('https://10.0.0.1/admin')
    })
  })
})
