# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OmniTab is a keyboard-first Chrome extension that provides a Spotlight-like interface for searching and managing browser tabs, history, bookmarks, and top sites. Built with Nx monorepo, TypeScript, React, Vite, and Tailwind CSS.

### Tech Stack

- **Monorepo**: Nx for build caching and task orchestration
- **Extension Build**: Vite with CRXJS plugin
- **Website Build**: Astro with React integration
- **Frontend**: React 19.1 + TypeScript (strict mode)
- **State**: Zustand for global state management
- **Styling**: Tailwind CSS + DaisyUI (`darkMode: ['class', '[data-theme="dark"]']`)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint with @antfu/eslint-config
- **Utilities**: es-toolkit (prefer over lodash)
- **Icons**: FontAwesome for website icons

### Project Structure

```
omnitab/
├── apps/
│   ├── chrome-extension/  # Chrome extension
│   │   ├── src/
│   │   │   ├── background/    # Service worker
│   │   │   ├── content/       # Content scripts
│   │   │   ├── popup/         # Extension popup
│   │   │   ├── options/       # Settings page
│   │   │   ├── onboarding/    # Welcome flow
│   │   │   ├── services/      # Core services
│   │   │   ├── stores/        # Zustand stores
│   │   │   ├── components/    # React components
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── utils/         # Utilities
│   │   │   └── types/         # TypeScript types
│   │   └── dist/              # Build output
│   └── website/           # Marketing website
│       ├── src/
│       │   ├── components/    # React + Astro components
│       │   ├── pages/         # Astro pages
│       │   ├── config/        # Site configuration
│       │   └── utils/         # Utilities
│       └── public/            # Static assets
├── libs/
│   └── extensions/        # Modular extensions library
│       ├── src/
│       │   ├── core/      # System commands
│       │   ├── tab/       # Tab management
│       │   ├── history/   # Browser history
│       │   ├── bookmark/  # Bookmarks
│       │   └── topsites/  # Most visited sites
│       └── package.json   # @omnitab/extensions
├── scripts/
│   └── release.ts         # Automated release script
├── .github/
│   └── workflows/
│       └── release.yml    # GitHub Actions release workflow
├── CHANGELOG.md           # Auto-generated changelog
├── CONTRIBUTING.md        # Contribution guidelines
└── nx.json                # Nx configuration
```

## Core Architecture Principles

### 1. Service Worker Handles Business Logic

All business logic, data processing, and Chrome API interactions happen in the service worker. The frontend is purely presentational.

### 2. Message-Based Communication

Frontend and backend communicate through a message broker system:

- Frontend sends requests via `MessageBroker`
- Backend processes and returns responses
- Settings use `settingsBroker` for frontend, `settingsService` for backend

### 3. Extension-Based Architecture

Features are organized as pluggable extensions in the extensions library:

```
libs/extensions/src/
├── core/      # System commands (help, reload)
├── tab/       # Tab management
├── history/   # Browser history
├── bookmark/  # Bookmarks
└── topsites/  # Most visited sites
```

Import from: `@omnitab/extensions`

Each extension follows this structure:

- `extension.ts` - Main class extending BaseExtension
- `constants.ts` - Enums and constants
- `actions.ts` - Action functions
- `index.ts` - Module exports

### 4. Frontend Action Pattern

Backend can instruct frontend to perform UI actions:

```typescript
// Backend returns action
return {
  success: true,
  data: {
    action: 'COPY_TO_CLIPBOARD',
    text: markdownText,
  },
};

// Frontend executes action
handleFrontendAction(action); // Returns whether to keep overlay open
```

## Development Commands

```bash
# Development (All Projects)
pnpm dev              # Run extension and website in parallel
pnpm build            # Build all projects
pnpm lint             # Lint all projects
pnpm test             # Test all projects
pnpm test:watch       # Watch mode for all tests
pnpm test:coverage    # Coverage report for all projects

# Chrome Extension
pnpm dev:extension    # Hot reload extension development
pnpm build:extension  # Build extension
pnpm lint:extension   # Lint extension
pnpm test:extension   # Test extension
pnpm preview:extension # Preview extension build

# Website
pnpm dev:website      # Start website dev server
pnpm build:website    # Build website
pnpm lint:website     # Lint website
pnpm preview:website  # Preview website build

# Libraries
pnpm build:libs       # Build extensions library
pnpm lint:libs        # Lint extensions library
pnpm test:libs        # Test extensions library

# Nx Commands
pnpm graph            # View dependency graph
pnpm affected:build   # Build affected projects
pnpm affected:test    # Test affected projects
pnpm affected:lint    # Lint affected projects
```

## Code Style Guide

### ESLint Configuration

Using @antfu/eslint-config with flat config:

- **No semicolons** - Enforced by ESLint
- **Single quotes** - For strings
- **Trailing commas** - In multi-line structures
- **Auto imports** - Sorted and unused removed
- **Underscore prefix** - For unused vars (`_error`)

### TypeScript Conventions

- Path aliases: `@/*` → `apps/chrome-extension/src/*`
- Strict mode enabled
- No `any` types in production code
- Individual function exports (not classes)

### React Best Practices

- Functional components only
- Custom hooks for logic extraction
- Zustand for state management
- Direct store usage (`useOmniTabStore`)

## Key Features Implementation

### Keyboard Navigation

- **Open**: `Ctrl/Cmd+Shift+K`
- **Navigate**: Arrow keys or `Ctrl+N/P` (Emacs)
- **Execute**: `Enter` (primary), `Ctrl/Cmd+K` (menu)
- **Close**: `Escape`

### Search System

- **Command Parsing**: `parseCommand()` extracts command and search term
- **Fuzzy Matching**: Fuse.js with intelligent scoring
  - Case-insensitive search (`isCaseSensitive: false`)
  - Threshold: 0.5 for lenient matching
  - Minimum match character length: 1
- **Category Filters**: Prefixes like "tab", "history", "bookmark"
- **Priority**: Tabs > History > Bookmarks > Top Sites

### Settings Management

Backend (service worker):

```typescript
import { settingsService } from '@/services/settingsService';

const settings = await settingsService.getSettings();
```

Frontend (content/options):

```typescript
import { useSettings } from '@/hooks/useSettings';

const { settings, updateTheme } = useSettings();
```

### Popup Mode

- Dynamic selection based on page compatibility
- User preference: "in-page" or "always-popup"
- Same functionality in both modes
- ESC properly closes popup window

## Testing Guidelines

- **Coverage**: All major components have tests
- **Chrome APIs**: Mock with Jest
- **React Components**: Use React Testing Library
- **Settings**: Test both service and broker
- **Edge Cases**: Service worker contexts, storage failures

## Release Process

### Automated Release Flow

We use semantic versioning with automated changelog generation from conventional commits:

```bash
# Release Commands
pnpm release:dry      # Preview changes without committing
pnpm release:patch    # Bug fixes (0.0.X)
pnpm release:minor    # New features (0.X.0)
pnpm release:major    # Breaking changes (X.0.0)
```

### What Happens During Release

1. **Version Update**: Bumps version in all package.json files
2. **Changelog Generation**: Creates changelog from conventional commits
3. **Website Update**: Updates `apps/website/public/changelog.json`
4. **Git Operations**: Creates release commit and tag
5. **GitHub Actions**: Tag triggers workflow to build and publish

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/) for automatic changelog generation:

```
<type>(<scope>): <subject>
```

**Types → Changelog Sections:**

- `feat` → ✨ New
- `fix` → 🐞 Fixes
- `perf`, `enhance`, `refactor` → 💎 Improvements
- `docs` → 📚 Documentation (included in changelog)
- `style`, `test`, `build`, `ci`, `chore` → Not in user changelog

**Scopes:** extension, tab, history, bookmark, website, settings, search, etc.

**Example:**

```bash
feat(tab): add multi-tab selection with shift+click
fix(search): improve fuzzy matching for non-latin characters
```

See `CONTRIBUTING.md` for detailed commit guidelines.

## Important Implementation Notes

### Chrome Extension Specifics

- Manifest V3 with service worker
- Permissions: tabs, history, bookmarks, favicon, topSites, storage
- Web accessible resources for fonts and icons
- Shadow DOM for style isolation in content scripts

### Website Specifics

- Astro framework with React components
- Static site generation for optimal performance
- Tailwind CSS v4 with custom animations
- FontAwesome icons for UI elements
- Responsive design with mobile-first approach

### Performance Optimizations

- Nx build caching
- Debounced search (300ms)
- es-toolkit for optimized utilities
- Tree-shakeable imports

### Development Tips

- Use `pnpm affected:*` for faster builds
- Check `windowUtils` for context detection
- Dev mode shows "➡️ Dev" indicator
- Run `pnpm lint` before committing

## Common Patterns

### Creating New Extensions

1. Create directory under `libs/extensions/src/`
2. Implement required files (extension.ts, constants.ts, etc.)
3. Register in `libs/extensions/src/index.ts`
4. Add to background script initialization
5. Import from `@omnitab/extensions`

### Adding Frontend Actions

1. Define action interface in types
2. Return action from extension method
3. Handle in `omniTabStore.handleFrontendAction()`
4. Specify overlay behavior (keep open/close)

### Working with Settings

1. Define schema in `types/settings.ts`
2. Use `settingsService` in backend
3. Use `useSettings` hook in frontend
4. Add tests for both contexts

---

**Remember**:

- Business logic in service worker
- Frontend is presentation only
- Use message broker for communication
- Follow eslint rules (no semicolons!)
- Test edge cases
- The project uses `pnpm` as package manager

## Commit Rules for AI Assistants

When making commits, YOU MUST follow the conventional commit format:

### Required Format

```
<type>(<scope>): <subject>
```

### Common Commit Types for Your Work

Refer to 'commitlint.config.js' to generate the appropriate commit messages.

**Feature Implementation:**

Only new feature implementations should use `feat`.

```bash
feat(extension): implement dark mode toggle
feat(tab): add keyboard shortcut for tab grouping
feat(search): integrate advanced fuzzy search algorithm
```

**Bug Fixes:**

```bash
fix(popup): resolve ESC key not closing popup window
fix(settings): correct theme persistence issue
fix(search): handle special characters in search query
```

**Improvements & Optimizations:**

```bash
perf(search): optimize search index building
enhance(ui): improve loading state animations
refactor(settings): simplify settings service architecture
```

**Documentation:**

```bash
docs: update README with new features
docs(api): add message broker documentation
docs: clarify commit convention in CONTRIBUTING.md
```

**Maintenance:**

```bash
chore: update dependencies
chore(deps): bump vite to latest version
test(tab): add unit tests for tab manager
style: format code with prettier
```

### Rules You MUST Follow

1. **Always use conventional commits** - Every commit must follow the format
2. **Use appropriate scope** - Match the area you're modifying (extension, tab, history, etc.)
3. **Write clear subjects** - Be specific about what changed
4. **Use present tense** - "add" not "added", "fix" not "fixed"
5. **No period at end** - Don't end the subject with a period
6. **Lowercase subject** - Start with lowercase letter
7. **Under 50 characters** - Keep subject line concise

### Breaking Changes

If making breaking changes, include in the commit body:

```bash
feat(api): redesign message broker interface

BREAKING CHANGE: The message broker now returns promises instead of callbacks
```

### Multi-line Commits

For complex changes:

```bash
fix(search): improve fuzzy matching for non-latin characters

The previous implementation didn't properly handle Unicode characters,
causing search to fail for users with non-English keyboards.

Fixes #89
```

**IMPORTANT**: These commit messages directly generate the user-facing changelog. Write them as if explaining to end users what changed and why it matters to them.

- We don't need to mention too many implementation details; let's focus on the key changes in the pull request.