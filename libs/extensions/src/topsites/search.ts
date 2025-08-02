/**
 * TopSites Extension Search Utilities
 * Handles searching and filtering top sites using Fuse.js
 */

import type { IFuseOptions } from 'fuse.js'
import type { SearchResult } from '../../../../apps/chrome-extension/src/types/extension'
import Fuse from 'fuse.js'

import {
  getDomain,
  getFaviconUrl,
} from '../../../../apps/chrome-extension/src/utils/urlUtils'
import {
  TOPSITES_CONFIG,
  TopSitesActionId,
  TopSitesActionLabel,
  TopSitesActionShortcut,
  TopSitesResultType,
} from './constants'

/**
 * Get top sites from Chrome API
 */
export async function getTopSites(): Promise<chrome.topSites.MostVisitedURL[]> {
  return new Promise((resolve, reject) => {
    if (!chrome.topSites) {
      reject(new Error('Chrome topSites API not available'))
      return
    }

    chrome.topSites.get((topSites) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message))
        return
      }
      resolve(topSites || [])
    })
  })
}

/**
 * Convert Chrome top site to SearchResult
 */
export function topSiteToSearchResult(
  topSite: chrome.topSites.MostVisitedURL,
  index: number,
): SearchResult {
  const domain = getDomain(topSite.url)
  const title = topSite.title || domain || topSite.url
  const faviconUrl = getFaviconUrl(topSite.url)

  return {
    id: `topsites-${index}`,
    title,
    description: `${domain}`,
    icon: faviconUrl || chrome.runtime.getURL(TOPSITES_CONFIG.DEFAULT_ICON),
    type: TopSitesResultType.TOP_SITE,
    actions: [
      {
        id: TopSitesActionId.OPEN,
        label: TopSitesActionLabel.OPEN_SITE,
        shortcut: TopSitesActionShortcut.ENTER,
        primary: true,
      },
    ],
    metadata: {
      url: topSite.url,
      score: 100 - index, // Higher score for top sites
      source: 'topsites',
    },
  }
}

/**
 * Filter top sites based on query using Fuse.js for improved fuzzy matching
 */
export function filterTopSites(
  topSites: chrome.topSites.MostVisitedURL[],
  query: string,
): chrome.topSites.MostVisitedURL[] {
  if (!query.trim()) {
    return topSites.slice(0, TOPSITES_CONFIG.MAX_RESULTS)
  }

  // Configure Fuse.js for top sites search
  const fuseOptions: IFuseOptions<chrome.topSites.MostVisitedURL> = {
    keys: [
      { name: 'title', weight: 2 }, // Title is most important
      { name: 'url', weight: 1 }, // URL is secondary
    ],
    isCaseSensitive: false,
    threshold: 0.5, // More lenient matching for top sites
    distance: 100,
    minMatchCharLength: 1,
    includeScore: true,
    shouldSort: true,
    // Add custom getter for domain matching
    getFn: (obj, path) => {
      if (path === 'url') {
        // Include both full URL and domain for better matching
        const { url } = obj
        const domain = getDomain(url)
        return `${url} ${domain}`
      }
      return obj[path as keyof chrome.topSites.MostVisitedURL] as string
    },
  }

  // Create Fuse instance and search
  const fuse = new Fuse(topSites, fuseOptions)
  const fuseResults = fuse.search(query)

  // Extract top sites from Fuse results (they're already sorted by relevance)
  const searchResults = fuseResults.map(result => result.item)

  return searchResults.slice(0, TOPSITES_CONFIG.MAX_RESULTS)
}

/**
 * Search top sites with query
 */
export async function searchTopSites(query: string): Promise<SearchResult[]> {
  const topSites = await getTopSites()
  const filteredSites = filterTopSites(topSites, query)

  return filteredSites.map((site, index) => topSiteToSearchResult(site, index))
}
