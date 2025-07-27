import {
  detectWindowContext,
  isContentScript,
  isOnboardingPage,
  isOptionsPage,
  isPopupMode,
} from '../windowUtils';

describe('windowUtils', () => {
  const originalWindow = global.window;

  afterEach(() => {
    global.window = originalWindow;
  });

  describe('detectWindowContext', () => {
    it('should return "unknown" when window is null', () => {
      expect(detectWindowContext(null)).toBe('unknown');
    });

    it('should detect popup context', () => {
      const mockWindow = {
        location: {
          pathname: '/popup/',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('popup');
    });

    it('should detect popup context by href', () => {
      const mockWindow = {
        location: {
          pathname: '/some/path',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('popup');
    });

    it('should detect onboarding context', () => {
      const mockWindow = {
        location: {
          pathname: '/onboarding/',
          href: 'chrome-extension://abc/onboarding/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('onboarding');
    });

    it('should detect onboarding context by href', () => {
      const mockWindow = {
        location: {
          pathname: '/some/path',
          href: 'chrome-extension://abc/onboarding/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('onboarding');
    });

    it('should detect options context', () => {
      const mockWindow = {
        location: {
          pathname: '/options/',
          href: 'chrome-extension://abc/options/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('options');
    });

    it('should detect options context by href', () => {
      const mockWindow = {
        location: {
          pathname: '/some/path',
          href: 'chrome-extension://abc/options/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('options');
    });

    it('should default to content context for regular web pages', () => {
      const mockWindow = {
        location: {
          pathname: '/some/page',
          href: 'https://example.com/some/page',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('content');
    });

    it('should default to content context for extension pages not matching specific patterns', () => {
      const mockWindow = {
        location: {
          pathname: '/background/',
          href: 'chrome-extension://abc/background/index.html',
        },
      };

      expect(detectWindowContext(mockWindow)).toBe('content');
    });
  });

  describe('isPopupMode', () => {
    it('should return true for popup context', () => {
      const mockWindow = {
        location: {
          pathname: '/popup/',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(isPopupMode(mockWindow)).toBe(true);
    });

    it('should return false for non-popup context', () => {
      const mockWindow = {
        location: {
          pathname: '/onboarding/',
          href: 'chrome-extension://abc/onboarding/index.html',
        },
      };

      expect(isPopupMode(mockWindow)).toBe(false);
    });

    it('should return false when window is null', () => {
      expect(isPopupMode(null)).toBe(false);
    });
  });

  describe('isOnboardingPage', () => {
    it('should return true for onboarding context', () => {
      const mockWindow = {
        location: {
          pathname: '/onboarding/',
          href: 'chrome-extension://abc/onboarding/index.html',
        },
      };

      expect(isOnboardingPage(mockWindow)).toBe(true);
    });

    it('should return false for non-onboarding context', () => {
      const mockWindow = {
        location: {
          pathname: '/popup/',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(isOnboardingPage(mockWindow)).toBe(false);
    });

    it('should return false when window is null', () => {
      expect(isOnboardingPage(null)).toBe(false);
    });
  });

  describe('isOptionsPage', () => {
    it('should return true for options context', () => {
      const mockWindow = {
        location: {
          pathname: '/options/',
          href: 'chrome-extension://abc/options/index.html',
        },
      };

      expect(isOptionsPage(mockWindow)).toBe(true);
    });

    it('should return false for non-options context', () => {
      const mockWindow = {
        location: {
          pathname: '/popup/',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(isOptionsPage(mockWindow)).toBe(false);
    });

    it('should return false when window is null', () => {
      expect(isOptionsPage(null)).toBe(false);
    });
  });

  describe('isContentScript', () => {
    it('should return true for content script context', () => {
      const mockWindow = {
        location: {
          pathname: '/some/page',
          href: 'https://example.com/some/page',
        },
      };

      expect(isContentScript(mockWindow)).toBe(true);
    });

    it('should return false for extension-specific contexts', () => {
      const mockWindow = {
        location: {
          pathname: '/popup/',
          href: 'chrome-extension://abc/popup/index.html',
        },
      };

      expect(isContentScript(mockWindow)).toBe(false);
    });

    it('should return false when window is null', () => {
      expect(isContentScript(null)).toBe(false);
    });
  });
});
