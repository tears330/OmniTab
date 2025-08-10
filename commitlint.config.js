export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Type enum - ensure commit types match our changelog sections
    'type-enum': [
      2,
      'always',
      [
        'feat', // ✨ New features
        'fix', // 🐞 Bug fixes
        'perf', // 💎 Performance improvements
        'enhance', // 💎 Enhancements
        'refactor', // 💎 Code refactoring
        'docs', // 📚 Documentation
        'style', // 🎨 Code style changes
        'test', // 🧪 Testing
        'build', // 🔧 Build system
        'ci', // ⚙️ CI/CD
        'chore', // 🔧 Maintenance
        'revert', // ⏪ Reverts
      ],
    ],

    // Scope enum - project-specific scopes
    'scope-enum': [
      2,
      'always',
      [
        // Core areas
        'extension', // Chrome extension core
        'website', // Marketing website

        // Extension features
        'tab', // Tab management
        'history', // Browser history
        'bookmark', // Bookmarks
        'topsites', // Top sites

        // Extension components
        'popup', // Extension popup
        'content', // Content scripts
        'background', // Service worker
        'options', // Options page
        'onboarding', // Onboarding flow

        // Functionality
        'search', // Search functionality
        'settings', // Settings management
        'keyboard', // Keyboard navigation
        'ui', // User interface
        'api', // API/message broker

        // Development
        'deps', // Dependencies
        'release', // Release process
        'docs', // Documentation

        // Allow no scope for general changes
        undefined,
      ],
    ],

    // Subject rules
    'subject-case': [
      2,
      'always',
      'lower-case', // Enforce lowercase subjects
    ],
    'subject-empty': [2, 'never'], // Subject is required
    'subject-full-stop': [2, 'never', '.'], // No period at end
    'subject-max-length': [2, 'always', 50], // Max 50 characters

    // Body rules
    'body-leading-blank': [2, 'always'], // Blank line before body
    'body-max-line-length': [2, 'always', 72], // Wrap at 72 chars

    // Footer rules
    'footer-leading-blank': [2, 'always'], // Blank line before footer
    'footer-max-line-length': [2, 'always', 72], // Wrap at 72 chars

    // Header rules
    'header-max-length': [2, 'always', 72], // Total header length

    // Type rules
    'type-case': [2, 'always', 'lower-case'], // Lowercase type
    'type-empty': [2, 'never'], // Type is required
  },

  // Custom prompt messages for interactive commit
  prompt: {
    messages: {
      type: 'Select the type of change you\'re committing:',
      scope: 'What is the scope of this change (e.g., extension, tab, search)?',
      subject: 'Write a short, imperative tense description of the change:',
      body: 'Provide a longer description of the change (optional):',
      breaking: 'List any BREAKING CHANGES (optional):',
      footer: 'List any issues closed by this change (e.g., Fixes #123):',
    },

    // Type descriptions for interactive mode
    types: [
      { value: 'feat', name: 'feat:     ✨ A new feature', emoji: '✨' },
      { value: 'fix', name: 'fix:      🐞 A bug fix', emoji: '🐞' },
      {
        value: 'perf',
        name: 'perf:     💎 Performance improvements',
        emoji: '💎',
      },
      {
        value: 'enhance',
        name: 'enhance:  💎 Enhancement to existing feature',
        emoji: '💎',
      },
      {
        value: 'refactor',
        name: 'refactor: 💎 Code change that neither fixes a bug nor adds a feature',
        emoji: '💎',
      },
      {
        value: 'docs',
        name: 'docs:     📚 Documentation only changes',
        emoji: '📚',
      },
      {
        value: 'style',
        name: 'style:    🎨 Code style changes (formatting, etc)',
        emoji: '🎨',
      },
      {
        value: 'test',
        name: 'test:     🧪 Adding or updating tests',
        emoji: '🧪',
      },
      {
        value: 'build',
        name: 'build:    🔧 Changes to build system or dependencies',
        emoji: '🔧',
      },
      {
        value: 'ci',
        name: 'ci:       ⚙️  CI/CD configuration changes',
        emoji: '⚙️',
      },
      {
        value: 'chore',
        name: 'chore:    🔧 Other changes that don\'t modify src or test files',
        emoji: '🔧',
      },
      {
        value: 'revert',
        name: 'revert:   ⏪ Reverts a previous commit',
        emoji: '⏪',
      },
    ],
  },

  // Ignore certain commits (e.g., auto-generated)
  ignores: [
    commit => commit.includes('WIP'),
    commit => commit.includes('[skip ci]'),
    commit => commit.includes('[ci skip]'),
  ],

  // Default values for missing fields
  defaultValues: {
    scope: '',
  },

  // Parser presets for reading commits
  parserPreset: {
    parserOpts: {
      headerPattern: /^(\w+)(?:\(([^)]+)\))?:\s(.+)$/,
      headerCorrespondence: ['type', 'scope', 'subject'],
      breakingHeaderPattern: /^(\w+)(?:\(([^)]+)\))?!:\s(.+)$/,
      revertPattern: /^revert:\s([^\n]+)\nThis reverts commit (\w+)\./,
      revertCorrespondence: ['header', 'hash'],
    },
  },
}
