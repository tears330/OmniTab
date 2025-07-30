/**
 * Window utility functions for detecting context and environment
 */

export type WindowContext
  = | 'popup'
    | 'onboarding'
    | 'content'
    | 'options'
    | 'unknown'

interface WindowLike {
  location: {
    pathname: string
    href: string
  }
}

/**
 * Detect the current window context based on URL and location
 */
export function detectWindowContext(
  windowObj?: WindowLike | null,
): WindowContext {
  // If windowObj is explicitly null, return unknown
  if (windowObj === null)
    return 'unknown'

  const targetWindow
    = windowObj || (typeof window !== 'undefined' ? window : null)

  if (!targetWindow || !targetWindow.location)
    return 'unknown'

  const { pathname, href } = targetWindow.location

  // Check for popup context
  if (pathname.includes('/popup/') || href.includes('popup/index.html')) {
    return 'popup'
  }

  // Check for onboarding context
  if (
    pathname.includes('/onboarding/')
    || href.includes('onboarding/index.html')
  ) {
    return 'onboarding'
  }

  // Check for options context
  if (pathname.includes('/options/') || href.includes('options/index.html')) {
    return 'options'
  }

  // Default to content script context
  return 'content'
}

/**
 * Check if we're in popup mode
 */
export function isPopupMode(windowObj?: WindowLike | null): boolean {
  return detectWindowContext(windowObj) === 'popup'
}

/**
 * Check if we're on the onboarding page
 */
export function isOnboardingPage(windowObj?: WindowLike | null): boolean {
  return detectWindowContext(windowObj) === 'onboarding'
}

/**
 * Check if we're on the options page
 */
export function isOptionsPage(windowObj?: WindowLike | null): boolean {
  return detectWindowContext(windowObj) === 'options'
}

/**
 * Check if we're in content script context
 */
export function isContentScript(windowObj?: WindowLike | null): boolean {
  return detectWindowContext(windowObj) === 'content'
}
