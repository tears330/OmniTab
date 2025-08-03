export const siteConfig = {
  name: 'OmniTab',
  title: 'OmniTab - Your intelligent command center for Chrome',
  description: 'Find, manage, and automate your browser with the speed of thought. A workflow designed for focus.',
  url: 'https://omnitab.app',
  ogImage: '/icon128.png',
  keywords: ['Chrome extension', 'tab management', 'browser automation', 'productivity', 'workflow'],
  author: 'OmniTab Team',
  version: '1.0.0',
} as const

export const chromeStoreUrl = 'https://chromewebstore.google.com/detail/omnitab-ultimate-launcher/pmacoccfllmbipbafagehnjgccegaaag'

export const externalUrls = {
  chromeStore: chromeStoreUrl,
  cloudinary: 'https://res.cloudinary.com',
} as const

export const ctaConfig = {
  defaultText: 'Add to Chrome',
  defaultUrl: chromeStoreUrl,
  target: '_blank' as const,
  rel: 'noopener noreferrer',
} as const

export const faviconSizes = [16, 32, 48, 128, 192, 512] as const
