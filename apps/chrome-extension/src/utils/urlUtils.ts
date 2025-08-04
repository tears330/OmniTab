/**
 * Utility functions for URL manipulation
 */

/**
 * Extracts the domain (hostname) from a URL string
 * @param url - The URL string to extract domain from
 * @returns The domain/hostname, or the original URL if parsing fails
 */
export function getDomain(url: string): string {
  if (!url)
    return ''

  try {
    const parsedUrl = new URL(url)
    return parsedUrl.hostname
  }
  catch {
    // If URL parsing fails, return the original URL
    return url
  }
}

/**
 * Gets a favicon URL using Chrome's _favicon API for optimal performance and reliability
 * @param pageUrl - The URL of the page to get favicon for
 * @param size - Favicon size (default: 32)
 * @returns Chrome extension favicon URL
 */
export function getFaviconUrl(pageUrl: string, size: number = 32): string {
  if (!pageUrl)
    return chrome.runtime.getURL('icon16.png')

  const url = new URL(chrome.runtime.getURL('/_favicon/'))
  url.searchParams.set('pageUrl', pageUrl)
  url.searchParams.set('size', size.toString())
  return url.toString()
}

/**
 * Resolves the correct URL for extension icons in public folder
 * @param iconPath - Path to the icon file (e.g., 'public/tab_icon.png')
 * @returns Chrome extension runtime URL
 */
export function getExtensionIconUrl(iconPath: string): string {
  if (!iconPath)
    return chrome.runtime.getURL('icon16.png')

  // Remove 'public/' prefix if present since chrome.runtime.getURL uses the public folder as root
  const cleanPath = iconPath.replace(/^public\//, '')
  return chrome.runtime.getURL(cleanPath)
}

/**
 * Truncates a URL for display, keeping the domain and important parts
 * @param url - The full URL to truncate
 * @param maxLength - Maximum length of the result (default: 60)
 * @returns Truncated URL with ellipsis in the middle if needed
 */
export function truncateUrl(url: string, maxLength: number = 60): string {
  if (!url)
    return url

  // Check if it's a Chrome internal URL (chrome://, chrome-extension://, etc.)
  const isChromeInternal
    = /^(chrome|chrome-extension|chrome-devtools|chrome-search):\/\//.test(url)

  // If it's a Chrome internal URL, keep the original URL for processing
  let displayUrl = url
  if (!isChromeInternal) {
    // For regular URLs, try to parse and remove protocol
    try {
      new URL(url)
      // Remove common protocols
      displayUrl = url.replace(/^(https?:\/\/|file:\/\/\/|ftp:\/\/)/, '')
    }
    catch {
      // If URL parsing fails, just use the original
      displayUrl = url
    }
  }

  // If the URL fits, return it
  if (displayUrl.length <= maxLength)
    return displayUrl

  try {
    const parsedUrl = new URL(url)
    const { protocol, hostname, pathname, search, hash } = parsedUrl

    // For Chrome internal URLs, keep the protocol
    const prefix = isChromeInternal ? `${protocol}//` : ''
    const pathPart = pathname + search + hash

    // Get the domain with port if present
    const domainWithPort = parsedUrl.port
      ? `${hostname}:${parsedUrl.port}`
      : hostname

    const fullPrefix = prefix + domainWithPort

    // If just the prefix doesn't fit, truncate it
    if (fullPrefix.length >= maxLength) {
      if (url.length <= maxLength)
        return url
      const keepAtEnd = Math.floor((maxLength - 3) * 0.4)
      const keepAtStart = maxLength - 3 - keepAtEnd
      return `${url.substring(0, keepAtStart)}...${url.substring(url.length - keepAtEnd)}`
    }

    // Calculate how much of the path we can show
    const ellipsis = '...'
    const availableForPath = maxLength - fullPrefix.length

    if (availableForPath <= ellipsis.length) {
      return fullPrefix
    }

    // If the full URL fits, return it
    const fullUrl = fullPrefix + pathPart
    if (fullUrl.length <= maxLength) {
      return fullUrl
    }

    // Otherwise, truncate the path part
    const pathLengthAvailable = availableForPath - ellipsis.length
    const keepAtEnd = Math.floor(pathLengthAvailable * 0.4) // Keep 40% at the end
    const keepAtStart = pathLengthAvailable - keepAtEnd

    const truncatedPath = `${pathPart.substring(0, keepAtStart)}${ellipsis}${pathPart.substring(pathPart.length - keepAtEnd)}`

    return fullPrefix + truncatedPath
  }
  catch {
    // If URL parsing fails, do simple truncation
    if (url.length <= maxLength)
      return url
    const keepAtEnd = Math.floor((maxLength - 3) * 0.4)
    const keepAtStart = maxLength - 3 - keepAtEnd
    return `${url.substring(0, keepAtStart)}...${url.substring(url.length - keepAtEnd)}`
  }
}
