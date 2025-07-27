/**
 * Utility functions for URL manipulation
 */

/**
 * Extracts the domain (hostname) from a URL string
 * @param url - The URL string to extract domain from
 * @returns The domain/hostname, or the original URL if parsing fails
 */
export function getDomain(url: string): string {
  if (!url) return '';

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname;
  } catch {
    // If URL parsing fails, return the original URL
    return url;
  }
}

/**
 * Gets a favicon URL using Chrome's _favicon API for optimal performance and reliability
 * @param pageUrl - The URL of the page to get favicon for
 * @param size - Favicon size (default: 32)
 * @returns Chrome extension favicon URL
 */
export function getFaviconUrl(pageUrl: string, size: number = 32): string {
  if (!pageUrl) return chrome.runtime.getURL('icon16.png');

  const url = new URL(chrome.runtime.getURL('/_favicon/'));
  url.searchParams.set('pageUrl', pageUrl);
  url.searchParams.set('size', size.toString());
  return url.toString();
}

/**
 * Resolves the correct URL for extension icons in public folder
 * @param iconPath - Path to the icon file (e.g., 'public/tab_icon.png')
 * @returns Chrome extension runtime URL
 */
export function getExtensionIconUrl(iconPath: string): string {
  if (!iconPath) return chrome.runtime.getURL('icon16.png');

  // Remove 'public/' prefix if present since chrome.runtime.getURL uses the public folder as root
  const cleanPath = iconPath.replace(/^public\//, '');
  return chrome.runtime.getURL(cleanPath);
}

/**
 * Truncates a URL for display, keeping the domain and important parts
 * @param url - The full URL to truncate
 * @param maxLength - Maximum length of the result (default: 60)
 * @returns Truncated URL with ellipsis in the middle if needed
 */
export function truncateUrl(url: string, maxLength: number = 60): string {
  if (!url) return url;

  // First, try to parse as URL and remove protocol
  let displayUrl = url;
  try {
    // eslint-disable-next-line no-new
    new URL(url);
    // Remove common protocols
    displayUrl = url.replace(
      /^(https?:\/\/|file:\/\/\/|ftp:\/\/|chrome-extension:\/\/[^/]+\/)/,
      ''
    );
  } catch {
    // If URL parsing fails, just use the original
    displayUrl = url;
  }

  // If the URL without protocol fits, return it
  if (displayUrl.length <= maxLength) return displayUrl;

  try {
    const parsedUrl = new URL(url);
    const { hostname, pathname, search, hash } = parsedUrl;

    // Get the display URL without protocol
    const pathPart = pathname + search + hash;

    // If just the domain (with port if present) doesn't fit, return it truncated
    const domainWithPort = parsedUrl.port
      ? `${hostname}:${parsedUrl.port}`
      : hostname;
    if (domainWithPort.length >= maxLength) {
      return domainWithPort;
    }

    // Calculate how much of the path we can show
    const ellipsis = '...';
    const availableForPath = maxLength - domainWithPort.length - 1; // -1 for the '/'

    if (availableForPath <= ellipsis.length) {
      return domainWithPort;
    }

    // If the full URL without protocol fits, return it
    const fullWithoutProtocol = domainWithPort + pathPart;
    if (fullWithoutProtocol.length <= maxLength) {
      return fullWithoutProtocol;
    }

    // Otherwise, truncate the path part
    const pathLengthAvailable = availableForPath - ellipsis.length;
    const keepAtEnd = Math.floor(pathLengthAvailable * 0.4); // Keep 40% at the end
    const keepAtStart = pathLengthAvailable - keepAtEnd;

    const truncatedPath = `${pathPart.substring(0, keepAtStart)}${ellipsis}${pathPart.substring(pathPart.length - keepAtEnd)}`;

    return domainWithPort + truncatedPath;
  } catch {
    // If URL parsing fails, do simple truncation
    if (url.length <= maxLength) return url;
    const keepAtEnd = Math.floor((maxLength - 3) * 0.4);
    const keepAtStart = maxLength - 3 - keepAtEnd;
    return `${url.substring(0, keepAtStart)}...${url.substring(url.length - keepAtEnd)}`;
  }
}
