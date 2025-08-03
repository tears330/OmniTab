export interface Feature {
  title: string
  description: string
  image: string
  imageAlt: string
}

export interface Command {
  icon: string
  name: string
  description: string
}

export const features: Feature[] = [
  {
    title: 'Intelligent Search',
    description: 'Find anything across tabs, history, and bookmarks instantly. Typo-tolerant fuzzy search that just works.',
    image: 'https://res.cloudinary.com/ddvr13bod/image/upload/v1754112493/www.figma.com_community_file_1007839545438281461_design-system-foundation_1_qz3ptw.png',
    imageAlt: 'OmniTab Search Interface',
  },
  {
    title: 'Power Commands',
    description: 'Close duplicates, clear history, manage extensions. All without touching your mouse.',
    image: 'https://res.cloudinary.com/ddvr13bod/image/upload/v1754123673/www.figma.com_community_file_1007839545438281461_design-system-foundation_3_ksq37w.png',
    imageAlt: 'OmniTab Commands',
  },
  {
    title: 'Keyboard First',
    description: 'Blazing fast shortcuts and smart prefixes. Zero context switching, maximum flow.',
    image: '/icon128.png',
    imageAlt: 'Keyboard Shortcuts',
  },
] as const

export const commands: Command[] = [
  { icon: '📂', name: 'Group Tabs by Domain', description: 'Group tabs by their domain' },
  { icon: '❌', name: 'Close Tab Group', description: 'Close the current tab group' },
  { icon: '🗂️', name: 'Close Other Tab Groups', description: 'Close all tab groups except the current one' },
  { icon: '📋', name: 'Copy Markdown Link', description: 'Copies tab\'s title and URL in Markdown format' },
  { icon: '🕒', name: 'Search History', description: 'Search through browser history' },
  { icon: '🧹', name: 'Clear Today\'s History', description: 'Clear all history from today' },
] as const

export const animationConfig = {
  typingSpeed: 50,
  commandTypingSpeed: 120,
  commandRevealSpeed: 2500,
  commandStaggerDelay: 100,
} as const

export const searchTexts = [
  't github', '', 'top ', '', 'h react docs', '', 'b design', '', '>close duplicates', '', '?help'
] as const

export const commandTexts = [
  '>', '> group', '>group tabs', '>close', '>close duplicates', '>copy', '>copy markdown', '>clear', '>clear history'
] as const